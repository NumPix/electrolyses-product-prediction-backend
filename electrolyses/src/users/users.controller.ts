import { Body, Controller, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { UserDto, UserMessageDto } from './dto/user-response.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { SessionGuard } from './current-user';
import { UsersService } from './users.service';

@ApiTags('Пользователи')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('registration')
  @ApiOperation({ summary: 'Регистрация пользователя' })
  @ApiCreatedResponse({ type: UserDto })
  register(@Body() dto: RegisterUserDto): Promise<UserDto> {
    return this.usersService.register(dto);
  }

  @Post('authentication')
  @HttpCode(200)
  @ApiOperation({ summary: 'Аутентификация пользователя' })
  @ApiOkResponse({ type: UserDto, description: 'Создана сессия; cookie передаётся в Set-Cookie' })
  @ApiUnauthorizedResponse({ description: 'Неверное имя или пароль' })
  async authenticate(@Body() dto: RegisterUserDto, @Req() request: Request): Promise<UserDto> {
    const user = await this.usersService.authenticate(dto);
    await new Promise<void>((resolve, reject) => {
      request.session.regenerate((error) => error ? reject(error) : resolve());
    });
    request.session.userId = user.id;
    await new Promise<void>((resolve, reject) => {
      request.session.save((error) => error ? reject(error) : resolve());
    });
    return user;
  }

  @Post('deauthorization')
  @HttpCode(200)
  @UseGuards(SessionGuard)
  @ApiCookieAuth('session')
  @ApiOperation({ summary: 'Деавторизация пользователя' })
  @ApiOkResponse({ type: UserMessageDto })
  @ApiUnauthorizedResponse({ description: 'Необходима аутентификация' })
  async deauthorize(@Req() request: Request, @Res({ passthrough: true }) response: Response): Promise<UserMessageDto> {
    await new Promise<void>((resolve, reject) => {
      request.session.destroy((error) => error ? reject(error) : resolve());
    });
    response.clearCookie('connect.sid', { path: '/' });
    return { message: 'Выход выполнен' };
  }
}
