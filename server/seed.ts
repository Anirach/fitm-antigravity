import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
    { id: uuidv4(), name: 'Food & Drink', type: 'expense', color: '#f59e0b', keywords: ['coffee', 'restaurant', 'food', 'market'] },
    { id: uuidv4(), name: 'Transportation', type: 'expense', color: '#3b82f6', keywords: ['uber', 'grab', 'gas', 'fuel', 'train'] },
    { id: uuidv4(), name: 'Housing', type: 'expense', color: '#ef4444', keywords: ['rent', 'electric', 'water', 'internet'] },
    { id: uuidv4(), name: 'Salary', type: 'income', color: '#10b981', keywords: ['salary', 'payroll', 'deposit'] },
    { id: 'cat_uncategorized', name: 'Uncategorized', type: 'expense', color: '#94a3b8', keywords: [] },
];

async function main() {
    console.log('Start seeding ...');
    for (const cat of DEFAULT_CATEGORIES) {
        const category = await prisma.category.upsert({
            where: { id: cat.id },
            update: {},
            create: {
                id: cat.id,
                name: cat.name,
                type: cat.type,
                color: cat.color,
                keywords: JSON.stringify(cat.keywords)
            },
        });
        console.log(`Created category with id: ${category.id}`);
    }
    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
