import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    Body,
    UseGuards,
} from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { parseId } from '../common/parse-id.util';

// Any signed-in user can read; only admins can change the catalog.
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('categories')
export class CategoriesController {
    constructor(private readonly categoriesService: CategoriesService) {}

    @Get()
    async getAll() {
        return this.categoriesService.getAll();
    }

    @Get(':id')
    async getOne(@Param('id') id: string) {
        return this.categoriesService.findById(parseId(id));
    }

    @Roles('admin')
    @Post()
    async create(@Body() body: { name: string; description?: string }) {
        return this.categoriesService.createCategory(body.name, body.description ?? null);
    }

    @Roles('admin')
    @Put(':id')
    async update(
        @Param('id') id: string,
        @Body() body: { name?: string; description?: string },
    ) {
        return this.categoriesService.updateCategory(parseId(id), body);
    }

    @Roles('admin')
    @Delete(':id')
    async remove(@Param('id') id: string) {
        return this.categoriesService.deleteCategory(parseId(id));
    }
}
