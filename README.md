# GameClub OS

GameClub OS is a Telegram Web App based booking and club management platform for game clubs. This repository starts the MVP as a monorepo with:

- `apps/backend`: NestJS API, Prisma schema, booking domain modules
- `apps/web`: React + TypeScript + Tailwind starter for the Telegram Web App and admin UI shell

## Quick Start

```bash
npm install
npm run dev:backend
npm run dev:web
```

## MVP Focus

- Telegram Web App auth
- live slot visibility
- booking flow
- QR-based check-in
- session timer
- 15-minute no-show auto cancel
- snack selection
- admin dashboard and booking operations

## Docs

- [MVP roadmap](./docs/mvp-roadmap.md)
- [Domain rules](./docs/domain-rules.md)
- [API outline](./docs/api-outline.md)
