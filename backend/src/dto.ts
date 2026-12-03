import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMinSize, IsArray, IsEmail, IsIn, IsInt, IsNumber, IsObject, IsString, IsUrl, Length, Max, Min, ValidateIf, ValidateNested } from 'class-validator';

const WhenPresent = () => ValidateIf((_object, value) => value !== undefined);

export class Credentials {
  @ApiProperty() @IsEmail() @Length(3, 254) email!: string;
  @ApiProperty({ minLength: 8, maxLength: 72, writeOnly: true }) @IsString() @Length(8, 72) password!: string;
}

export class CatalogQuery {
  @ApiPropertyOptional({ default: 1 }) @Type(() => Number) @IsInt() @Min(1) @Max(1_000_000) page = 1;
  @ApiPropertyOptional({ default: 12, maximum: 100 }) @Type(() => Number) @IsInt() @Min(1) @Max(100) limit = 12;
  @ApiPropertyOptional() @WhenPresent() @IsString() @Length(0, 200) search?: string;
  @ApiPropertyOptional() @WhenPresent() @Type(() => Number) @IsNumber() @Min(0) min_price?: number;
  @ApiPropertyOptional() @WhenPresent() @Type(() => Number) @IsNumber() @Min(0) max_price?: number;
  @ApiPropertyOptional() @WhenPresent() @Type(() => Number) @IsNumber() @Min(0) @Max(5) min_rating?: number;
  @ApiPropertyOptional({ enum: ['title', 'price'], default: 'title' }) @IsIn(['title', 'price']) sort_by: 'title' | 'price' = 'title';
  @ApiPropertyOptional({ enum: ['asc', 'desc'], default: 'asc' }) @IsIn(['asc', 'desc']) order: 'asc' | 'desc' = 'asc';
}

class Specification {
  @ApiProperty() @IsString() @Length(1, 120) name!: string;
  @ApiProperty() @IsString() @Length(1, 500) value!: string;
}

export class ProductInput {
  @ApiProperty() @IsString() @Length(1, 200) title!: string;
  @ApiProperty() @IsString() @Length(1, 10000) description!: string;
  @ApiProperty() @IsNumber({ maxDecimalPlaces: 2 }) @Min(0) @Max(9999999999.99) price!: number;
  @ApiProperty() @IsNumber() @Min(0) @Max(5) rating!: number;
  @ApiProperty({ type: [String], minItems: 3 }) @IsArray() @ArrayMinSize(3)
  @IsUrl({ protocols: ['https', 'http'], require_protocol: true }, { each: true }) images!: string[];
  @ApiProperty() @IsInt() @Min(0) @Max(2147483647) stock_quantity!: number;
  @ApiPropertyOptional({ type: [Specification] }) @WhenPresent() @IsArray() @IsObject({ each: true })
  @ValidateNested({ each: true }) @Type(() => Specification) specs?: Specification[];
}

export class Quantity {
  @ApiProperty() @IsInt() @Min(1) @Max(2147483647) quantity!: number;
}

export class AddItem extends Quantity {
  @ApiProperty() @IsInt() @Min(1) @Max(2147483647) product_id!: number;
}

export class ApplyPromo {
  @ApiProperty({ example: 'SAVE10' }) @IsString() @Length(1, 64) code!: string;
}
