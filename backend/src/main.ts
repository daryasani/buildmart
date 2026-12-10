import 'reflect-metadata';
import { Injectable, Module, OnApplicationShutdown, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { AdminGuard, AuthController, AuthGuard } from './auth';
import { CartController, CartService } from './cart';
import { connectDatabase } from './database';
import { CatalogCache, ProductsController } from './products';

const secret = process.env.JWT_SECRET;

@Injectable()
class DatabaseShutdown implements OnApplicationShutdown {
  constructor(private readonly db: DataSource) {}
  async onApplicationShutdown() {
    await this.db.destroy();
  }
}

@Module({
  imports: [JwtModule.register({ secret, signOptions: { expiresIn: '8h', algorithm: 'HS256' } })],
  controllers: [AuthController, ProductsController, CartController],
  providers: [
    { provide: DataSource, useFactory: connectDatabase },
    AuthGuard, AdminGuard, CatalogCache, CartService, DatabaseShutdown,
  ],
})
class AppModule {}

async function bootstrap() {
  if (!secret || Buffer.byteLength(secret) < 32) throw new Error('JWT_SECRET must be at least 32 bytes');
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }));
  const allowedOrigins = (process.env.CORS_ORIGINS ?? 'http://localhost:5173').split(',');
  if (process.env.STOREFRONT_ORIGIN) allowedOrigins.push(process.env.STOREFRONT_ORIGIN);
  app.enableCors({ origin: allowedOrigins.map((origin) => origin.trim()).filter(Boolean) });
  app.enableShutdownHooks();
  const options = new DocumentBuilder()
    .setTitle('BuildMart REST API').setVersion('1.0').addBearerAuth().build();
  SwaggerModule.setup('docs', app, () => SwaggerModule.createDocument(app, options));
  await app.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
}

void bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exit(1);
});
