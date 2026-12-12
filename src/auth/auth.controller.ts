import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { CurrentUser } from './current-user.decorator';
import type { AuthenticatedUser } from './roles';

@Controller('auth')
export class AuthController {
    constructor(
        private authService: AuthService,
        private usersService: UsersService,
    ) {}

    // Public sign-up always creates a regular user. Only an admin can grant
    // the admin role, through PUT /users/:id.
    @Post('register')
    async register(@Body() body: { username: string; password: string }) {
        return this.usersService.createUser(body?.username, body?.password, 'user');
    }

    @Post('login')
    async login(@Body() body: { username: string; password: string }) {
        const user = await this.authService.validateUser(body?.username, body?.password);
        return this.authService.login(user);
    }

    @Post('refresh')
    async refresh(@Body() body: { refreshToken: string }) {
        return this.authService.refreshTokens(body?.refreshToken);
    }

    @UseGuards(JwtAuthGuard)
    @Get('me')
    me(@CurrentUser() user: AuthenticatedUser) {
        return user;
    }

    // Signs out the caller only; the user id comes from the token, not the body.
    @UseGuards(JwtAuthGuard)
    @Post('logout')
    async logout(@CurrentUser() user: AuthenticatedUser) {
        return this.authService.logout(user.id);
    }
}
