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

// basic health check route
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'stockroom-api' }));

// add new stock movement (append only)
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

// calculate current stock by summing all movments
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

// block update or delete requests on movements
app.all('/api/movements/:id', (_req, res) => {
  return res.status(405).json({
    error: 'Movements are append-only and cannot be updated or deleted.',
  });
});

// create a new purchase order
app.post('/api/purchase-orders', async (req, res) => {
  try {
    const { item, site, orderedQuantity } = req.body;

    if (!item || !site || typeof orderedQuantity !== 'number' || orderedQuantity <= 0) {
      return res.status(400).json({ error: 'Valid item, site, and positive orderedQuantity are required' });
    }

    const po = await prisma.purchaseOrder.create({
      data: { item, site, orderedQuantity, receivedQuantity: 0 },
    });

    return res.status(201).json({
      ...po,
      openQuantity: po.orderedQuantity - po.receivedQuantity,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create purchase order' });
  }
});

// recive items against purchase order and block over-receipt
app.post('/api/purchase-orders/:id/receive', async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, actor } = req.body;

    if (typeof quantity !== 'number' || quantity <= 0 || !actor) {
      return res.status(400).json({ error: 'Positive numeric quantity and actor are required' });
    }

    const po = await prisma.purchaseOrder.findUnique({ where: { id } });
    if (!po) {
      return res.status(404).json({ error: 'Purchase order not found' });
    }

    const newTotalReceived = po.receivedQuantity + quantity;

    // reject if received total goes over ordered quantity
    if (newTotalReceived > po.orderedQuantity) {
      return res.status(400).json({
        error: `Over-receipt rejected: cannot receive ${quantity} units. Only ${po.orderedQuantity - po.receivedQuantity} units remaining open.`,
      });
    }

    // update purchase order and record ledger movement together
    const [updatedPo] = await prisma.$transaction([
      prisma.purchaseOrder.update({
        where: { id },
        data: { receivedQuantity: newTotalReceived },
      }),
      prisma.movement.create({
        data: {
          item: po.item,
          site: po.site,
          quantity,
          actor,
        },
      }),
    ]);

    return res.status(200).json({
      ...updatedPo,
      openQuantity: updatedPo.orderedQuantity - updatedPo.receivedQuantity,
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to process receipt' });
  }
});

app.listen(port, '0.0.0.0', () => console.log(`StockRoom API listening on port ${port}`));
