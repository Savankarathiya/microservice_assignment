# Project Rules

Mandatory conventions for this monorepo. All contributors must follow these rules.

---

## Architecture

**Do not alter the folder structure.** The layout of `apps/`, `libs/`, and `src/` sub-folders is fixed and intentional. Any structural deviation must be approved and documented.

```
apps/
  product-service/   NestJS REST + TCP microservice
  order-service/     NestJS REST + TCP microservice
  web/               Next.js 15 frontend
libs/
  common/            Shared code — interfaces, DTOs, constants, utils, enums
```

---

## TypeScript

- **Strict mode is on.** `noImplicitAny`, `strictNullChecks`, and all `strict` flags are enabled.
- No `any` without an explicit ESLint disable comment explaining why.
- All functions must have explicit return types.
- Use `interface` for object shapes and `type` for unions, intersections, and aliases.
- Do not use `namespace`.

---

## SOLID Principles

- **S** — One responsibility per class. Controllers handle HTTP/TCP only; services contain business logic; repositories wrap Prisma.
- **O** — Extend via new modules/providers, not by modifying existing ones.
- **L** — Implement interfaces; do not tighten contracts in subclasses.
- **I** — Keep interfaces focused and narrow; split them if they grow.
- **D** — Inject dependencies via NestJS DI; never instantiate services with `new`.

---

## DRY

- All shared code lives in `libs/common`. Never duplicate constants, DTOs, interfaces, or utilities between services.
- Before writing a helper, search `libs/common` first.

---

## DTO Validation

- Every incoming request body and query uses a DTO class decorated with `class-validator`.
- `ValidationPipe` runs globally with `whitelist: true` and `forbidNonWhitelisted: true`.
- DTOs are decorated with `@ApiProperty` for Swagger.
- Extend `PaginationQueryDto` from `@app/common` for all list endpoints.

---

## Prisma ORM

- Prisma is the only database access layer. No raw SQL, no other ORMs.
- Each service owns its own `prisma/schema.prisma`.
- `PrismaService` is injected via `PrismaModule` (global scope).
- Run `npm run prisma:generate` after every schema change.
- Never call `$connect()` or `$disconnect()` outside `PrismaService`.

---

## API Transport

| Transport | Purpose |
|-----------|---------|
| REST (HTTP) | External client-facing APIs |
| TCP (NestJS Microservices) | Inter-service communication |

- Expose all business endpoints as REST via `api/v1` prefix.
- Use `@MessagePattern` + `TCP_PATTERNS` constants from `@app/common` for inter-service messages.
- Never use REST to call another internal service.

---

## Shared Code (`libs/common`)

| Path | Contents |
|------|----------|
| `constants/` | Service names, TCP patterns, magic values |
| `decorators/` | Reusable property and method decorators |
| `dto/` | Shared DTOs (e.g., `PaginationQueryDto`) |
| `enums/` | Enumerations shared across services |
| `interfaces/` | TypeScript interfaces and contracts |
| `types/` | Type aliases and utility types |
| `utils/` | Pure functions (no side-effects, no DI) |

Import shared code with `@app/common`:
```typescript
import { SERVICES, TCP_PATTERNS, PaginationQueryDto } from '@app/common';
```

---

## Module Structure (Backend)

Each feature follows this structure inside its service:

```
src/modules/<feature>/
  <feature>.module.ts
  <feature>.controller.ts   REST endpoints
  <feature>.service.ts      Business logic
  dto/
    create-<feature>.dto.ts
    update-<feature>.dto.ts
    <feature>.response.dto.ts
```

---

## Dependencies

- Do not add packages without review. Every dependency must be justified.
- Prefer packages already in the monorepo over introducing alternatives.
- Dev dependencies stay in `devDependencies`; never mix.

---

## Frontend (apps/web)

- Use MUI components exclusively — no custom CSS frameworks.
- All forms use `react-hook-form` with `@hookform/resolvers/zod`.
- Validate schemas with `zod`.
- API calls live in `src/services/`. Never fetch directly from a component.
- Use the `@/` alias for absolute imports.
- Use `'use client'` only when browser APIs or hooks are required; default to Server Components.

---

## Forbidden

- No `// TODO` or `// FIXME` in committed code.
- No `console.log` in production code — use NestJS `Logger`.
- No business logic inside `main.ts`.
- No direct database calls from controllers.
- No REST calls between microservices.
- No model or schema definitions without a corresponding migration plan.
