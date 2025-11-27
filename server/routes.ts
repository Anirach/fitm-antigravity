import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// --- Transactions ---

router.get('/transactions', async (req, res) => {
    try {
        const transactions = await prisma.transaction.findMany({
            orderBy: { date: 'desc' }
        });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
});

router.post('/transactions', async (req, res) => {
    try {
        const { transactions } = req.body; // Expecting an array of transactions
        if (Array.isArray(transactions)) {
            // Batch create
            // Note: SQLite doesn't support createMany well in all Prisma versions, but let's try or loop
            // For safety in SQLite with Prisma, we might need transaction.$transaction or loop
            // But createMany is supported in recent versions.

            // However, we need to ensure categories exist or link them. 
            // The frontend sends `category` as ID.

            const created = await prisma.$transaction(
                transactions.map((tx: any) =>
                    prisma.transaction.create({
                        data: {
                            id: tx.id, // Use provided ID or let DB generate? Frontend generates UUIDs currently.
                            date: new Date(tx.date),
                            amount: tx.amount,
                            description: tx.description,
                            merchant: tx.merchant,
                            category: tx.category,
                            type: tx.type,
                            source: tx.source,
                            isAnomaly: tx.isAnomaly
                        }
                    })
                )
            );
            res.json(created);
        } else {
            // Single create
            const tx = req.body;
            const created = await prisma.transaction.create({
                data: {
                    id: tx.id,
                    date: new Date(tx.date),
                    amount: tx.amount,
                    description: tx.description,
                    merchant: tx.merchant,
                    category: tx.category,
                    type: tx.type,
                    source: tx.source,
                    isAnomaly: tx.isAnomaly
                }
            });
            res.json(created);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to save transactions' });
    }
});

router.put('/transactions/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;
        // Handle date conversion if present
        if (data.date) data.date = new Date(data.date);

        const updated = await prisma.transaction.update({
            where: { id },
            data
        });
        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update transaction' });
    }
});

// --- Categories ---

router.get('/categories', async (req, res) => {
    try {
        const categories = await prisma.category.findMany();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

router.post('/categories', async (req, res) => {
    try {
        const categories = req.body;
        if (Array.isArray(categories)) {
            const created = await prisma.$transaction(
                categories.map((cat: any) =>
                    prisma.category.upsert({
                        where: { id: cat.id },
                        update: {},
                        create: {
                            id: cat.id,
                            name: cat.name,
                            type: cat.type,
                            color: cat.color,
                            keywords: JSON.stringify(cat.keywords || [])
                        }
                    })
                )
            );
            res.json(created);
        } else {
            const cat = req.body;
            const created = await prisma.category.create({
                data: {
                    name: cat.name,
                    type: cat.type,
                    color: cat.color,
                    keywords: JSON.stringify(cat.keywords || [])
                }
            });
            res.json(created);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to save categories' });
    }
});

// --- Budgets ---

router.get('/budgets', async (req, res) => {
    try {
        const budgets = await prisma.budget.findMany();
        res.json(budgets);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch budgets' });
    }
});

router.post('/budgets', async (req, res) => {
    try {
        const budgets = req.body;
        if (Array.isArray(budgets)) {
            const saved = await prisma.$transaction(
                budgets.map((b: any) =>
                    prisma.budget.upsert({
                        where: { categoryId: b.categoryId },
                        update: { limit: b.limit },
                        create: {
                            categoryId: b.categoryId,
                            limit: b.limit,
                            period: b.period || 'monthly'
                        }
                    })
                )
            );
            res.json(saved);
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to save budgets' });
    }
});

export { router };
