import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities/user.entity';
import { UserDto } from './dto/user-response.dto';
import { RegisterUserDto } from './dto/register-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly users: Repository<User>,
  ) {}

  async register(dto: RegisterUserDto): Promise<UserDto> {
    const exists = await this.users.existsBy({ displayName: dto.displayName });

    if (exists) {
      throw new ConflictException('Пользователь с таким именем уже зарегистрирован');
    }

    const user = await this.users.save(
      this.users.create({
        displayName: dto.displayName,
        password: hashPassword(dto.password),
      }),
    );

    return { id: user.id, displayName: user.displayName };
  }

  async authenticate(dto: RegisterUserDto): Promise<UserDto> {
    const user = await this.users.findOneBy({ displayName: dto.displayName });
    if (!user || !verifyPassword(dto.password, user.password)) {
      throw new UnauthorizedException('Неверное имя или пароль');
    }
    return { id: user.id, displayName: user.displayName };
  }
}

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  return `scrypt:${salt}:${scryptSync(password, salt, 32).toString('hex')}`;
}

function verifyPassword(password: string, stored: string): boolean {
  if (!/^scrypt:[0-9a-f]{32}:[0-9a-f]{64}$/.test(stored)) {
    return stored === password;
  }
  const [, salt, hash] = stored.split(':');
  return timingSafeEqual(scryptSync(password, salt, 32), Buffer.from(hash, 'hex'));
}
