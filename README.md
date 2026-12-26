# KrishiHaat Client

Frontend for KrishiHaat — a farm-to-home harvest pre-order platform for Bangladesh.

## Architecture

- Server and Client are separate GitHub repositories:
  - Server: `Tonoy-Mazumder/KrishiHaat-Server`
  - Client: `Tonoy-Mazumder/KrishiHaat-Client`
- Do not add frontend code to the Server repository.

## Technology stack

- Next.js App Router
- TypeScript (strict mode)
- Tailwind CSS v4
- shadcn/ui (Radix UI)
- Lucide icons
- Responsive design

## Environment setup

Copy `.env.example` to `.env.local` and set the API URL:

```
cp .env.example .env.local
```

| Variable | Description | Example |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | KrishiHaat Server base URL | `http://localhost:5000` |

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Build

```bash
npm run build
```

## Folder structure

```
src/
  app/
    page.tsx           # Landing page
    layout.tsx         # Root layout
    globals.css        # Tailwind CSS globals
  components/
    ui/                # shadcn/ui base components
  lib/
    api.ts             # API client foundation
```

## Authentication

The client architecture is prepared for the existing Better Auth session and buyer JWT flow from the server. Authentication is not yet implemented.

The API client reads the buyer JWT from `localStorage` (key: `kh_token`) and attaches it as `Authorization: Bearer <token>` on every request.

## License

MIT
