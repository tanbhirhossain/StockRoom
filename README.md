# StockRoom

Starter workspace for StockRoom Phase 1: Inventory Core.

## Requirements
- Node.js 22
- Docker Desktop with Docker Compose

## Run the apps
In separate terminals:

```powershell
cd client
npm install
npm run dev
```

```powershell
cd server
npm install
npm run dev
```

The React app is at http://localhost:5173. The API health check is at http://localhost:3000/health.

## Run PostgreSQL and Redis
From the repository root:

```powershell
docker compose up -d
docker compose ps
```

PostgreSQL is available at localhost:5432 (`stockroom` / `stockroom_dev`, database `stockroom`). Redis is available at localhost:6379.

## Team setup
Create a shared GitHub repository named `StockRoom` and add the team members as collaborators. Then push this project to the repository.

