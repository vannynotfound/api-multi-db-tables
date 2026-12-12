import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from './roles.decorator';
import { AuthenticatedUser, Role } from './roles';

/**
 * Runs after JwtAuthGuard. Routes without @Roles() are open to any signed-in user;
 * routes with @Roles() need the user's current role (read from the database by
 * JwtStrategy, not trusted from the token) to be in the list.
 */
@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const required = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!required || required.length === 0) return true;

        const { user } = context.switchToHttp().getRequest<{ user?: AuthenticatedUser }>();
        if (user && required.includes(user.role)) return true;

        throw new ForbiddenException('You do not have permission to perform this action');
    }
}
