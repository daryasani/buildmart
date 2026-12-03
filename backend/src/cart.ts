import { Body, ConflictException, Controller, Delete, Get, HttpCode, Injectable, NotFoundException, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { DataSource, EntityManager } from 'typeorm';
import { AuthGuard, type AuthRequest } from './auth';
import { Cart, CartItem, Product, PromoCode } from './database';
import { AddItem, ApplyPromo, Quantity } from './dto';

@Injectable()
export class CartService {
  constructor(private readonly db: DataSource) {}

  run(userId: number, mutate?: (manager: EntityManager, cart: Cart) => Promise<void>) {
    return this.db.transaction('READ COMMITTED', async (manager) => {
      await manager.createQueryBuilder().insert().into(Cart).values({ user_id: userId }).orIgnore().execute();
      const cart = await manager.findOneOrFail(Cart, {
        where: { user_id: userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (mutate) await mutate(manager, cart);

      const rows = await manager.createQueryBuilder(CartItem, 'i')
        .innerJoin(Product, 'p', 'p.id = i.product_id')
        .select('i.id', 'id').addSelect('i.product_id', 'product_id').addSelect('i.quantity', 'quantity')
        .addSelect('p.title', 'title').addSelect('p.price', 'price').addSelect('p.images[1]', 'image')
        .where('i.cart_id = :cart', { cart: cart.id }).orderBy('i.id')
        .getRawMany<{ id: number; product_id: number; quantity: number; title: string; price: string; image: string }>();
      const items = rows.map((row) => {
        const cents = Math.round(Number(row.price) * 100);
        return { ...row, price: cents / 100, line_total: cents * row.quantity / 100 };
      });
      const promo = cart.promo_id === null ? null : await manager.findOneBy(PromoCode, { id: cart.promo_id, is_active: true });
      const subtotal = items.reduce((sum, item) => sum + Math.round(item.line_total * 100), 0);
      const discount = Math.round(subtotal * (promo?.discount_percentage ?? 0) / 100);
      return {
        items,
        promo_code: promo?.code ?? null,
        discount_percentage: promo?.discount_percentage ?? 0,
        subtotal: subtotal / 100,
        discount: discount / 100,
        total: (subtotal - discount) / 100,
      };
    });
  }

  async checkStock(manager: EntityManager, productId: number, quantity: number) {
    const product = await manager.findOne(Product, { where: { id: productId }, lock: { mode: 'pessimistic_read' } });
    if (!product) throw new NotFoundException('Product not found');
    if (product.stock_quantity < quantity) throw new ConflictException('Requested quantity exceeds available stock');
  }

  async getItem(manager: EntityManager, cart: Cart, id: number) {
    if (id < 1 || id > 2147483647) throw new NotFoundException('Cart item not found');
    const item = await manager.findOneBy(CartItem, { id, cart_id: cart.id });
    if (!item) throw new NotFoundException('Cart item not found');
    return item;
  }
}

@ApiTags('cart')
@ApiBearerAuth()
@UseGuards(AuthGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly service: CartService) {}

  @Get()
  get(@Req() request: AuthRequest) {
    return this.service.run(request.user.id);
  }

  @Post('items')
  add(@Req() request: AuthRequest, @Body() input: AddItem) {
    return this.service.run(request.user.id, async (manager, cart) => {
      const match = { cart_id: cart.id, product_id: input.product_id };
      const item = await manager.findOneBy(CartItem, match);
      const quantity = (item?.quantity ?? 0) + input.quantity;
      await this.service.checkStock(manager, input.product_id, quantity);
      if (item) await manager.update(CartItem, item.id, { quantity });
      else await manager.insert(CartItem, { ...match, quantity });
    });
  }

  @Patch('items/:id')
  update(@Req() request: AuthRequest, @Param('id', ParseIntPipe) id: number, @Body() input: Quantity) {
    return this.service.run(request.user.id, async (manager, cart) => {
      const item = await this.service.getItem(manager, cart, id);
      await this.service.checkStock(manager, item.product_id, input.quantity);
      await manager.update(CartItem, item.id, { quantity: input.quantity });
    });
  }

  @Delete('items/:id')
  remove(@Req() request: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.service.run(request.user.id, async (manager, cart) => {
      const item = await this.service.getItem(manager, cart, id);
      await manager.delete(CartItem, item.id);
    });
  }

  @Post('apply-promo')
  @HttpCode(200)
  promo(@Req() request: AuthRequest, @Body() input: ApplyPromo) {
    return this.service.run(request.user.id, async (manager, cart) => {
      const promo = await manager.findOneBy(PromoCode, { code: input.code.trim().toUpperCase(), is_active: true });
      if (!promo) throw new NotFoundException('Invalid or inactive promo code');
      cart.promo_id = promo.id;
      await manager.update(Cart, cart.id, { promo_id: promo.id });
    });
  }
}
