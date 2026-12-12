import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { UsersService } from '../users/users.service';
import { AuthenticatedUser } from './roles';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private readonly usersService: UsersService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: process.env.JWT_ACCESS_TOKEN_SECRET || 'default_secret',
        });
    }

    // The role comes from the database on every request, so a demoted or deleted
    // account loses access immediately instead of when its token expires.
    async validate(payload: { sub: number }): Promise<AuthenticatedUser> {
        const user = await this.usersService.findAuthUserById(payload.sub);
        if (!user) {
            throw new UnauthorizedException('This account no longer exists');
        }
        return { id: user.id, username: user.username, role: user.role === 'admin' ? 'admin' : 'user' };
    }
}
