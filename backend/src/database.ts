import 'reflect-metadata';
import { Column, CreateDateColumn, DataSource, Entity, MigrationInterface, PrimaryGeneratedColumn, QueryRunner } from 'typeorm';
import catalog from './catalog.json';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ unique: true }) email!: string;
  @Column() password_hash!: string;
  @Column() role!: 'customer' | 'admin';
  @CreateDateColumn({ type: 'timestamptz' }) created_at!: Date;
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn() id!: number;
  @Column() title!: string;
  @Column('text') description!: string;
  @Column('numeric', { precision: 12, scale: 2, transformer: { to: (value: number) => value, from: Number } })
  price!: number;
  @Column('double precision') rating!: number;
  @Column('text', { array: true }) images!: string[];
  @Column('jsonb') specs!: { name: string; value: string }[];
  @Column() stock_quantity!: number;
  @CreateDateColumn({ type: 'timestamptz' }) created_at!: Date;
}

@Entity('promo_codes')
export class PromoCode {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ unique: true }) code!: string;
  @Column() discount_percentage!: number;
  @Column() is_active!: boolean;
}

@Entity('carts')
export class Cart {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ unique: true }) user_id!: number;
  @Column('int', { nullable: true }) promo_id!: number | null;
}

@Entity('cart_items')
export class CartItem {
  @PrimaryGeneratedColumn() id!: number;
  @Column() cart_id!: number;
  @Column() product_id!: number;
  @Column() quantity!: number;
}

export class InitialSchema1760000000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner) {
    await queryRunner.query(`
      CREATE TABLE users (
        id serial PRIMARY KEY, email varchar(254) UNIQUE NOT NULL, password_hash varchar NOT NULL,
        role varchar NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE products (
        id serial PRIMARY KEY, title varchar NOT NULL, description text NOT NULL,
        price numeric(12,2) NOT NULL CHECK (price >= 0),
        rating double precision NOT NULL CHECK (rating BETWEEN 0 AND 5),
        images text[] NOT NULL CHECK (cardinality(images) >= 3),
        specs jsonb NOT NULL DEFAULT '[]', stock_quantity integer NOT NULL CHECK (stock_quantity >= 0),
        created_at timestamptz NOT NULL DEFAULT now()
      );
      CREATE TABLE promo_codes (
        id serial PRIMARY KEY, code varchar UNIQUE NOT NULL,
        discount_percentage integer NOT NULL CHECK (discount_percentage BETWEEN 0 AND 100),
        is_active boolean NOT NULL DEFAULT true
      );
      CREATE TABLE carts (
        id serial PRIMARY KEY, user_id integer UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        promo_id integer REFERENCES promo_codes(id) ON DELETE SET NULL
      );
      CREATE TABLE cart_items (
        id serial PRIMARY KEY, cart_id integer NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
        product_id integer NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        quantity integer NOT NULL CHECK (quantity > 0), UNIQUE (cart_id, product_id)
      );
      CREATE INDEX cart_items_product_id_idx ON cart_items (product_id);
      INSERT INTO promo_codes (code, discount_percentage) VALUES ('SAVE10', 10);
    `);
    await queryRunner.manager.insert(Product, catalog);
  }

  async down(queryRunner: QueryRunner) {
    await queryRunner.query('DROP TABLE cart_items, carts, promo_codes, products, users');
  }
}

export function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is required');
  return new DataSource({
    type: 'postgres',
    url,
    entities: [User, Product, PromoCode, Cart, CartItem],
    migrations: [InitialSchema1760000000000],
  });
}

export async function connectDatabase() {
  const source = await database().initialize();
  const lock = source.createQueryRunner();
  try {
    await lock.connect();
    await lock.query('SELECT pg_advisory_lock(816713)');
    try {
      await source.runMigrations();
    } finally {
      await lock.query('SELECT pg_advisory_unlock(816713)');
    }
  } finally {
    await lock.release();
  }
  return source;
}
