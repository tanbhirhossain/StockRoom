📦 StockRoom — Phase 1: Inventory Core

Starter workspace for StockRoom Phase 1: Inventory Core built for Kashvi Apparel Retail.

🛠️ Requirements & Tech Stack

• Node.js 22 (React 18 + TypeScript frontend, Express + Prisma backend)
• Docker Desktop with Docker Compose (PostgreSQL & Redis)

🚀 Run the Apps

In separate terminals:
powershell
cd client
npm install
npm run dev
Use code with caution.
powershell
cd server
npm install
npm run dev
Use code with caution.
• React App: http://localhost:5173
• API Health Check: http://localhost:3000/health

🗄️ Run PostgreSQL and Redis

From the repository root:
powershell
docker compose up -d
docker compose ps
Use code with caution.
• PostgreSQL: localhost:5432 (stockroom / stockroom_dev, database stockroom)
• Redis: localhost:6379

👥 Team Roles & Phase 1 Module Ownership

Each team member owns 2 core modules and is responsible for their database schema, backend APIs, and frontend implementation:

Team Member	Role	Assigned Modules (Owner)	Key Responsibilities
TANBHIR HOSSAIN
	👑 Team Lead & Full-Stack Developer	1. Organisation
2. Item Master	• Multi-company tenancy, locations & staff roles
• Style-colour-size catalog & hold/tailor lock rules
Aakash Sawwase
	💻 Full-Stack Developer	3. Ledger
4. Receiving	• Immutable stock movement history & audit trail
• Incoming stock validation & set size ratios
Md Faizan Jasim
	⚙️ Backend & Logic Developer	5. Transfers
6. Counts	• Inter-warehouse/store stock transfers
• Physical stock counting & approval adjustments
Nijanthan R
	🎨 Frontend & UI/UX Developer	7. Data Loader
8. Live Updates	• Bulk CSV/Excel data import, export & validation
• Real-time inventory updates via Socket.io


🤝 Team Workflow & Git Rules

1. Individual Commits: Every member commits from their own GitHub account.
2. Branching & PRs: Never push directly to main. Create feature branches (e.g., task/organisation-module) and open a Pull Request (PR) for peer review before merging.
3. Security: Keep secrets and credentials out of Git (use .env.example only).
