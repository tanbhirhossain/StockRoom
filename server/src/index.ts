import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? 'file:./dev.db',
});
const prisma = new PrismaClient({ adapter });

const app = express();
const port = Number(process.env.PORT ?? 3000);

app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'stockroom-api' }));

// ১. Append-only: নতুন স্টক মুভমেন্ট তৈরি
app.post('/api/movements', async (req, res) => {
  try {
    const { item, site, quantity, actor } = req.body;

    if (!item || !site || typeof quantity !== 'number' || !actor) {
      return res.status(400).json({ error: 'item, site, numeric quantity, and actor are required' });
    }

    const movement = await prisma.movement.create({
      data: { item, site, quantity, actor },
    });

    return res.status(201).json(movement);
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create movement' });
  }
});

// ২. সব মুভমেন্টের যোগফল (sum) থেকে Stock on hand বের করা
app.get('/api/stock-on-hand', async (req, res) => {
  try {
    const { item, site } = req.query;

    const where: Record<string, string> = {};
    if (item) where.item = String(item);
    if (site) where.site = String(site);

    const aggregate = await prisma.movement.aggregate({
      _sum: { quantity: true },
      where,
    });

    return res.json({
      item: item ?? 'ALL',
      site: site ?? 'ALL',
      stockOnHand: aggregate._sum.quantity ?? 0,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to calculate stock on hand' });
  }
});

// ৩. Append-only নিয়ম: আপডেট বা ডিলিট ব্লক করা
app.all('/api/movements/:id', (_req, res) => {
  return res.status(405).json({
    error: 'Movements are append-only and cannot be updated or deleted.',
  });
});

app.listen(port, '0.0.0.0', () => console.log(`StockRoom API listening on port ${port}`));
