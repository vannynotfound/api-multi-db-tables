import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    Body,
    UseGuards,
    ForbiddenException,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import type { AuthenticatedUser } from '../auth/roles';
import { parseId } from '../common/parse-id.util';

type OrderBody = { userId?: number; productId?: number; quantity?: number };

// Admins manage every order. Regular users only see and manage their own,
// and can never place or move an order onto another user.
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
    constructor(private readonly ordersService: OrdersService) {}

    @Get()
    async getAll(@CurrentUser() user: AuthenticatedUser) {
        return this.ordersService.getAll(this.isAdmin(user) ? undefined : user.id);
    }

    @Get(':id')
    async getOne(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
        return this.findAccessible(parseId(id), user);
    }

    @Post()
    async create(@Body() body: OrderBody, @CurrentUser() user: AuthenticatedUser) {
        const userId = this.isAdmin(user) ? (body?.userId ?? user.id) : user.id;
        return this.ordersService.createOrder(userId, Number(body?.productId), Number(body?.quantity));
    }

    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() body: OrderBody,
        @CurrentUser() user: AuthenticatedUser,
    ) {
        const orderId = parseId(id);
        await this.findAccessible(orderId, user);
        const changes: OrderBody = this.isAdmin(user)
            ? { ...body }
            : { productId: body?.productId, quantity: body?.quantity };
        return this.ordersService.updateOrder(orderId, changes);
    }

    @Delete(':id')
    async remove(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
        const orderId = parseId(id);
        await this.findAccessible(orderId, user);
        return this.ordersService.deleteOrder(orderId);
    }

    private isAdmin(user: AuthenticatedUser) {
        return user.role === 'admin';
    }

    private async findAccessible(id: number, user: AuthenticatedUser) {
        const order = await this.ordersService.findById(id);
        if (!this.isAdmin(user) && Number(order.user_id) !== user.id) {
            throw new ForbiddenException('You can only access your own orders');
        }
        return order;
    }
}
