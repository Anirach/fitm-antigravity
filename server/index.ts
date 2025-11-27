import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import { router } from './routes';

const app = express();
const prisma = new PrismaClient();
const PORT = process.env.PORT || 3001;

// Configure CORS properly
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

app.use('/api', router);

const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Keep process alive
const keepAlive = setInterval(() => {
    // This keeps the Node.js event loop active
}, 1000000);

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM signal received: closing HTTP server');
    clearInterval(keepAlive);
    server.close(() => {
        console.log('HTTP server closed');
        prisma.$disconnect();
    });
});

process.on('SIGINT', () => {
    console.log('SIGINT signal received: closing HTTP server');
    clearInterval(keepAlive);
    server.close(() => {
        console.log('HTTP server closed');
        prisma.$disconnect();
        process.exit(0);
    });
});

export { prisma };
