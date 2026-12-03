import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Injectable, NotFoundException, OnApplicationShutdown, Param, ParseIntPipe, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, PartialType } from '@nestjs/swagger';
import { createHash, randomUUID } from 'node:crypto';
import Redis from 'ioredis';
import { DataSource } from 'typeorm';
import { AdminGuard, AuthGuard } from './auth';
import { Product } from './database';
import { CatalogQuery, ProductInput } from './dto';

const namespace = 'buildmart:catalog';
const versionKey = namespace + ':version';

@Injectable()
export class CatalogCache implements OnApplicationShutdown {
  private readonly redis: Redis;
  private readonly ttl = Number(process.env.CACHE_TTL_SECONDS ?? 90);

  constructor() {
    if (!Number.isSafeInteger(this.ttl) || this.ttl < 1) throw new Error('Invalid CACHE_TTL_SECONDS');
    this.redis = new Redis(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379', {
      maxRetriesPerRequest: 0, enableOfflineQueue: false, connectTimeout: 2000, commandTimeout: 1500,
    });
    this.redis.on('ready', () => { void this.invalidate(); });
    this.redis.on('error', () => undefined);
  }

  async invalidate() {
    try {
      await this.redis.set(versionKey, randomUUID());
    } catch {
      // The catalog reads from PostgreSQL when Redis is unavailable.
    }
  }

  async getOrLoad<T>(query: CatalogQuery, load: () => Promise<T>): Promise<T> {
    let key: string | undefined;
    try {
      const digest = createHash('sha256').update(JSON.stringify(Object.entries(query).sort())).digest('hex');
      const version = await this.redis.get(versionKey);
      if (version) {
        key = namespace + ':' + version + ':' + digest;
        const cached = await this.redis.get(key);
        if (cached) return JSON.parse(cached) as T;
      }
    } catch {
      key = undefined;
    }
    const result = await load();
    if (key) await this.redis.set(key, JSON.stringify(result), 'EX', this.ttl).catch(() => undefined);
    return result;
  }

  onApplicationShutdown() {
    this.redis.disconnect();
  }
}

class ProductPatch extends PartialType(ProductInput, { skipNullProperties: false }) {}

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(private readonly db: DataSource, private readonly cache: CatalogCache) {}

  @Get()
  async list(@Query() query: CatalogQuery) {
    const { page, limit, search, min_price, max_price, min_rating, sort_by, order } = query;
    if (min_price !== undefined && max_price !== undefined && min_price > max_price) {
      throw new BadRequestException('min_price must not exceed max_price');
    }
    return this.cache.getOrLoad(query, async () => {
      const builder = this.db.getRepository(Product).createQueryBuilder('p');
      if (search) builder.andWhere('(p.title ILIKE :search OR p.description ILIKE :search)', {
        search: '%' + search.replace(/[\\%_]/g, '\\$&') + '%',
      });
      if (min_price !== undefined) builder.andWhere('p.price >= :min_price', { min_price });
      if (max_price !== undefined) builder.andWhere('p.price <= :max_price', { max_price });
      if (min_rating !== undefined) builder.andWhere('p.rating >= :min_rating', { min_rating });
      const [items, total_items] = await builder
        .orderBy('p.' + sort_by, order === 'asc' ? 'ASC' : 'DESC')
        .addOrderBy('p.id', 'ASC')
        .skip((page - 1) * limit).take(limit).getManyAndCount();
      return { items, meta: { total_items, total_pages: Math.ceil(total_items / limit), current_page: page, limit } };
    });
  }

  @Get(':id')
  async get(@Param('id', ParseIntPipe) id: number) {
    if (id < 1 || id > 2147483647) throw new NotFoundException('Product not found');
    const product = await this.db.getRepository(Product).findOneBy({ id });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard, AdminGuard)
  async create(@Body() input: ProductInput) {
    const products = this.db.getRepository(Product);
    const product = await products.save(products.create({ specs: [], ...input }));
    await this.cache.invalidate();
    return product;
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, AdminGuard)
  async update(@Param('id', ParseIntPipe) id: number, @Body() input: ProductPatch) {
    await this.get(id);
    if (!Object.keys(input).length) throw new BadRequestException('Provide at least one product field');
    const result = await this.db.getRepository(Product).update(id, input);
    if (!result.affected) throw new NotFoundException('Product not found');
    await this.cache.invalidate();
    return this.get(id);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiBearerAuth()
  @UseGuards(AuthGuard, AdminGuard)
  async delete(@Param('id', ParseIntPipe) id: number) {
    if (id < 1 || id > 2147483647) throw new NotFoundException('Product not found');
    const result = await this.db.getRepository(Product).delete(id);
    if (!result.affected) throw new NotFoundException('Product not found');
    await this.cache.invalidate();
  }
}
