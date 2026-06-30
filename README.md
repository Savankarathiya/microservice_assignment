# Microservice Architecture

A production-ready monorepo implementing two NestJS microservices communicating over TCP, backed by PostgreSQL via Prisma ORM, with a Next.js frontend featuring a dynamic JSON-driven form.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend framework | NestJS 10 (monorepo mode) |
| Inter-service transport | NestJS TCP Microservices |
| ORM | Prisma 5 (isolated clients per service) |
| Database | PostgreSQL 14+ |
| API documentation | Swagger / OpenAPI |
| Frontend framework | Next.js 15 (App Router) |
| UI library | Material UI v6 |
| Form management | React Hook Form + Zod |
| Language | TypeScript (strict mode) |
| Package manager | npm workspaces |

---

## Project Structure

```
microservice_architecture/
├── apps/
│   ├── product-service/          # NestJS HTTP + TCP service (port 3000 / TCP 4000)
│   │   ├── prisma/               # Product schema → @product-prisma/client
│   │   └── src/
│   │       ├── config/           # Environment configuration
│   │       ├── modules/product/  # Product CRUD module
│   │       │   └── dto/          # Request/response DTOs
│   │       └── prisma/           # PrismaService (product)
│   ├── order-service/            # NestJS HTTP + TCP service (port 3001 / TCP 4001)
│   │   ├── prisma/               # Order schema → @order-prisma/client
│   │   └── src/
│   │       ├── clients/          # ProductClient (TCP proxy)
│   │       ├── config/           # Environment configuration
│   │       ├── modules/order/    # Order CRUD module
│   │       │   └── dto/          # Request/response DTOs
│   │       └── prisma/           # PrismaService (order)
│   └── web/                      # Next.js 15 frontend (port 3000 by default)
│       └── src/
│           ├── app/signup/       # Dynamic signup page
│           ├── components/       # DynamicForm, FieldRenderer, field components
│           ├── config/           # signup-form.json — single source of truth
│           ├── types/            # Form type definitions
│           └── utils/            # Zod schema builder
└── libs/
    └── common/                   # Shared library (@app/common)
        └── src/
            ├── constants/        # SERVICES, TCP_PATTERNS
            ├── dto/              # PaginationQueryDto
            ├── enums/            # ProductStatus, OrderStatus, SortOrder
            ├── interfaces/       # IPaginationMeta, IProductSummary (TCP contract)
            └── utils/            # buildPaginationMeta, buildSkip
```

---

## Prerequisites

- Node.js 18+
- npm 9+
- PostgreSQL 14+

---

## Environment Setup

Copy the example file and fill in your values:

```bash
cp .env.example .env
```

**.env.example** (annotated):

```env
# Shared database — both services connect to the same instance
DATABASE_URL=postgresql://user:password@localhost:5432/microservice_db

# Product Service
PRODUCT_SERVICE_PORT=3000
PRODUCT_TCP_PORT=4000

# Order Service
ORDER_SERVICE_PORT=3001
ORDER_TCP_PORT=4001

# Inter-service communication (host where Product Service TCP listener is reachable)
PRODUCT_SERVICE_HOST=localhost
```

---

## Install Dependencies

```bash
npm install
```

This installs all workspace dependencies for both NestJS services and the Next.js frontend.

---

## Database Setup

### 1. Start PostgreSQL

Using Docker (recommended):

```bash
docker run -d \
  --name postgres \
  -e POSTGRES_USER=user \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=microservice_db \
  -p 5432:5432 \
  postgres:16-alpine
```

Or start your existing PostgreSQL instance and create the database:

```sql
CREATE DATABASE microservice_db;
```

### 2. Generate Prisma Clients

Each service has its own isolated Prisma client generated to a custom path in `node_modules`:

```bash
# Product Service → node_modules/@product-prisma/client
npm run prisma:generate:product

# Order Service → node_modules/@order-prisma/client
npm run prisma:generate:order
```

> **Note:** Prisma clients are not committed to version control. Run these commands after every `npm install` or schema change.

### 3. Run Migrations

```bash
# Product Service (creates the `products` table)
npm run prisma:migrate:product

# Order Service (creates the `orders` table)
npm run prisma:migrate:order
```

---

## Running the Services

Open three terminal windows:

### Terminal 1 — Product Service

```bash
npm run start:dev:product
```

Starts on **HTTP :3000** and **TCP :4000**.

### Terminal 2 — Order Service

```bash
npm run start:dev:order
```

Starts on **HTTP :3001** and **TCP :4001**.

### Terminal 3 — Frontend

```bash
cd apps/web
npm run dev
```

Starts on **http://localhost:3000** (Next.js default).

> **Important:** Start Product Service before Order Service, as Order Service establishes a TCP connection to Product Service on startup.

---

## Swagger API Documentation

Once both services are running:

| Service | URL |
|---|---|
| Product Service | http://localhost:3000/api/docs |
| Order Service | http://localhost:3001/api/docs |

Both expose all REST endpoints with request/response schemas, including enum values and example payloads.

---

## API Overview

### Product Service — `http://localhost:3000/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/products` | Create a product |
| `GET` | `/products` | List products (paginated, search, filter by status) |
| `GET` | `/products/:id` | Get product by ID |
| `PATCH` | `/products/:id` | Update product |
| `DELETE` | `/products/:id` | Delete product |

### Order Service — `http://localhost:3001/api/v1`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/orders` | Create an order (validates product via TCP) |
| `GET` | `/orders` | List all orders with embedded product info |
| `GET` | `/orders/:id` | Get order by ID with embedded product info |
| `PATCH` | `/orders/:id` | Update order status |
| `DELETE` | `/orders/:id` | Delete order |

### Create Order Flow

1. Client sends `POST /orders` with `{ productId, quantity }`.
2. Order Service calls Product Service via **TCP** (`product.findOne` pattern).
3. If product is not found → **404 Not Found**.
4. `unitPrice` is read from the product; `totalPrice = quantity × unitPrice`.
5. A unique `orderNumber` is generated and the order is persisted.
6. Response includes embedded `{ id, name, sku, price }` from the product.

---

## Frontend — Signup Form

Navigate to **http://localhost:3000/signup** (or whichever port Next.js uses if 3000 is taken).

The form is driven entirely by `apps/web/src/config/signup-form.json`. Changing the JSON changes the rendered UI without any code modifications:

- Supported field types: `TEXT`, `LIST` (dropdown), `RADIO`
- Validation rules (`required`, `minLength`, `maxLength`) are generated dynamically into a Zod schema
- Default values are populated from `defaultValue` in the JSON
- On submit, form data is saved to `localStorage` under the key `signupFormData`

---

## Assumptions

- Both services share the same PostgreSQL instance for simplicity. In production they would use separate databases.
- `productId` in orders is stored as a plain string without a database-level foreign key, allowing orders to be queried even if a product is later deleted (the `product` field in the response will be `null`).
- Order status transitions are not enforced by business rules — any valid `OrderStatus` value can be patched at any time.
- The frontend makes no API calls; it is a standalone form that persists data locally.
- Prisma clients are generated per-service into `node_modules/@product-prisma/client` and `node_modules/@order-prisma/client` using custom `output` paths, avoiding any shared Prisma client conflicts.

---

## Assignment Features Implemented

### Backend
- [x] NestJS monorepo with `nest-cli.json` multi-project configuration
- [x] Product Service: full CRUD (`POST`, `GET`, `GET :id`, `PATCH :id`, `DELETE :id`)
- [x] Product Service: SKU uniqueness enforced (409 on conflict)
- [x] Product Service: paginated list with name/SKU search and status filter
- [x] Product Service: TCP listener exposing `product.findOne` message pattern
- [x] Order Service: full CRUD with order number auto-generation
- [x] Order Service: TCP call to Product Service on order creation (product validation + price read)
- [x] Order Service: `GET /orders` and `GET /orders/:id` embed product info via TCP
- [x] Shared `libs/common` library: enums, constants, interfaces, pagination utilities
- [x] Isolated Prisma clients per service (`@product-prisma/client`, `@order-prisma/client`)
- [x] DTO validation with `class-validator` and `ValidationPipe`
- [x] Swagger documentation on all endpoints
- [x] Environment-based configuration with `@nestjs/config`

### Frontend
- [x] Next.js 15 App Router with Material UI v6
- [x] Dynamic form fully driven by `signup-form.json` (no hardcoded fields)
- [x] `TEXT`, `LIST`, and `RADIO` field types
- [x] Zod validation schema generated dynamically from JSON config
- [x] Default values populated from JSON
- [x] Form submission saves to `localStorage`
- [x] Responsive card layout (mobile + desktop)
- [x] Required field indicators and inline validation messages
