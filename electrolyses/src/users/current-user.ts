import { CanActivate, ExecutionContext, Injectable, UnauthorizedException, createParamDecorator } from '@nestjs/common';
import type { Request } from 'express';
import 'express-session';

declare module 'express-session' {
  interface SessionData {
    userId?: number;
  }
}

export const CurrentUserId = createParamDecorator(
  (_data: unknown, context: ExecutionContext): number | null => {
    const request = context.switchToHttp().getRequest<Request>();
    return request.session?.userId ?? null;
  },
);

@Injectable()
export class SessionGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    if (request.session?.userId == null) {
      throw new UnauthorizedException('Необходима аутентификация');
    }
    return true;
  }
}
