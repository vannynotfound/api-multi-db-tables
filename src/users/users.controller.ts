import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    Body,
    UseGuards,
    BadRequestException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/roles';
import { parseId } from '../common/parse-id.util';

// User management is admin-only. Regular users read their own account at GET /auth/me.
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('users')
export class UsersController {
    constructor(private readonly usersService: UsersService) {}

    @Get()
    async getAll() {
        return this.usersService.getAll();
    }

    @Get(':id')
    async getOne(@Param('id') id: string) {
        return this.usersService.findById(parseId(id));
    }

    @Post()
    async create(@Body() body: { username: string; password: string; role?: string }) {
        return this.usersService.createUser(body?.username, body?.password, body?.role ?? 'user');
    }

    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() body: { username?: string; password?: string; role?: string },
        @CurrentUser() me: AuthenticatedUser,
    ) {
        const userId = parseId(id);
        if (userId === me.id && body?.role !== undefined && body.role !== 'admin') {
            throw new BadRequestException('You cannot remove your own admin role');
        }
        return this.usersService.updateUser(userId, body ?? {});
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @CurrentUser() me: AuthenticatedUser) {
        const userId = parseId(id);
        if (userId === me.id) {
            throw new BadRequestException('You cannot delete your own account');
        }
        return this.usersService.deleteUser(userId);
    }
}
