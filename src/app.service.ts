import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
    getApiInfo() {
        return {
            name: 'api-multi-db-tables',
            description:
                'Backend system over a 4-table MySQL database with full CRUD operations.',
            tables: ['users', 'categories', 'products', 'orders'],
            roles: {
                admin: 'Full access to every route.',
                user: 'Reads products and categories; reads, places, edits and deletes only their own orders.',
            },
            endpoints: {
                public: ['POST /auth/register (always role user)', 'POST /auth/login', 'POST /auth/refresh'],
                signedIn: ['GET /auth/me', 'POST /auth/logout'],
                users: ['GET /users', 'GET /users/:id', 'POST /users', 'PUT /users/:id', 'DELETE /users/:id'].map((r) => `${r} (admin)`),
                categories: ['GET /categories', 'GET /categories/:id', 'POST /categories (admin)', 'PUT /categories/:id (admin)', 'DELETE /categories/:id (admin)'],
                products: ['GET /products', 'GET /products/:id', 'POST /products (admin)', 'PUT /products/:id (admin)', 'DELETE /products/:id (admin)'],
                orders: ['GET /orders', 'GET /orders/:id', 'POST /orders', 'PUT /orders/:id', 'DELETE /orders/:id'].map((r) => `${r} (admin: all, user: own)`),
            },
            note: 'Every route except register, login and refresh needs a Bearer access token.',
        };
    }
}
