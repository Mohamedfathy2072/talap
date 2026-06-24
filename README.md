# Talabatk Admin

React admin dashboard for the Talabatk food delivery platform.

## Prerequisites

- [Node.js](https://nodejs.org/)
- The API server running (see `../api/README.md`)

## Getting Started

### 1. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` if you need to change any values. The defaults point to the local API server.

### 2. Install dependencies

```bash
npm install
```

### 3. Run the dev server

```bash
npm start
```

The admin panel will be available at [http://localhost:3000](http://localhost:3000).

## Useful Commands

| Command            | Description          |
| ------------------ | -------------------- |
| `npm start`        | Start dev server     |
| `npm run build`    | Production build     |
| `npm run lint:fix` | Lint and autofix     |
| `npm run format`   | Format with Prettier |
