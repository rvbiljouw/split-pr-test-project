# ACME API

A REST API for ACME Corp e-commerce platform.

## Setup

```bash
npm install
npm run dev
```

## Environment Variables

```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=acme
DB_USER=postgres
DB_PASSWORD=postgres
JWT_SECRET=your-jwt-secret
REFRESH_SECRET=your-refresh-secret
LOG_LEVEL=info
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login and get tokens
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user (auth required)
- `POST /api/auth/logout` - Logout (auth required)

### Users
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `DELETE /api/users/:id` - Delete user

### Products
- `GET /api/products` - List products (supports `minPrice`, `maxPrice`, `inStock` filters)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product
- `PATCH /api/products/:id` - Update product

### Orders
- `GET /api/orders` - List orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders` - Create order (with transaction support)

### Checkout
- `POST /api/checkout` - Process payment for order (auth required)
- `POST /api/checkout/:orderId/refund` - Refund order (auth required)

### Health
- `GET /health` - Health check

## Running Tests

```bash
npm test
```

## Architecture

- **Routes**: Express routers in `src/routes/`
- **Services**: Business logic in `src/services/`
- **Database**: PostgreSQL with query builder in `src/db/`
- **Middleware**: Auth middleware in `src/middleware/`
- **Types**: TypeScript interfaces in `src/types/`
- **Utils**: Utilities like logger in `src/utils/`
