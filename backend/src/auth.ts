import { BadRequestException, Body, CanActivate, ConflictException, Controller, ExecutionContext, ForbiddenException, HttpCode, Injectable, Post, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ApiTags } from '@nestjs/swagger';
import { compare, hash } from 'bcryptjs';
import { DataSource, QueryFailedError } from 'typeorm';
import { User } from './database';
import { Credentials } from './dto';

export interface AuthRequest {
  headers: { authorization?: string };
  user: User;
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly db: DataSource) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const token = request.headers.authorization?.match(/^Bearer (\S+)$/i)?.[1];
    if (!token) throw new UnauthorizedException('Bearer token required');
    let claims: { sub: number };
    try {
      claims = await this.jwt.verifyAsync(token, { algorithms: ['HS256'] });
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
    if (!Number.isInteger(claims.sub)) throw new UnauthorizedException();
    const user = await this.db.getRepository(User).findOneBy({ id: claims.sub });
    if (!user) throw new UnauthorizedException();
    request.user = user;
    return true;
  }
}

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const { user } = context.switchToHttp().getRequest<AuthRequest>();
    if (user.role !== 'admin') throw new ForbiddenException('Admin role required');
    return true;
  }
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly db: DataSource, private readonly jwt: JwtService) {}

  private async session(user: User) {
    return {
      access_token: await this.jwt.signAsync({ sub: user.id }),
      user: { id: user.id, email: user.email, role: user.role },
    };
  }

  @Post('register')
  async register(@Body() input: Credentials) {
    if (Buffer.byteLength(input.password) > 72) {
      throw new BadRequestException('Password exceeds 72 UTF-8 bytes');
    }
    const users = this.db.getRepository(User);
    const user = users.create({
      email: input.email.toLowerCase(), password_hash: await hash(input.password, 12), role: 'customer',
    });
    try {
      await users.save(user);
    } catch (error) {
      if (error instanceof QueryFailedError && (error.driverError as { code?: string }).code === '23505') {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
    return this.session(user);
  }

  @Post('login')
  @HttpCode(200)
  async login(@Body() input: Credentials) {
    const user = await this.db.getRepository(User).findOneBy({ email: input.email.toLowerCase() });
    if (!user || Buffer.byteLength(input.password) > 72 || !(await compare(input.password, user.password_hash))) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return this.session(user);
  }
}
