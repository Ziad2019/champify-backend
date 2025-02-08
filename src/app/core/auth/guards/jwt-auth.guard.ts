// jwt-auth.guard.ts

import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  // Override canActivate to add logging
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // Log the request headers
    console.log('JwtAuthGuard - canActivate');
    console.log('Headers:', request.headers);

    const result = (await super.canActivate(context)) as boolean;

    // Log the result of canActivate
    console.log('canActivate result:', result);

    return result;
  }

  // Override handleRequest to add logging
  handleRequest(err, user, info, context: ExecutionContext) {
    console.log('JwtAuthGuard - handleRequest');
    console.log('Error:', err);
    console.log('User:', user);
    console.log('Info:', info);

    if (err || !user) {
      console.log('Unauthorized exception thrown');
      throw err || new UnauthorizedException();
    }
    return user;
  }
}
