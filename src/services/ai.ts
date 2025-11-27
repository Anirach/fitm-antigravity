import type { Transaction, Category } from '../types';

export const AIService = {
    categorizeTransactions: async (transactions: Transaction[], categories: Category[]): Promise<Transaction[]> => {
        // Simulate API delay
        await new Promise((resolve) => setTimeout(resolve, 800));

        return transactions.map((tx) => {
            // 1. Try to find a matching category based on keywords
            const matchedCategory = categories.find((cat) => {
                if (!cat.keywords) return false;
                const lowerDesc = tx.description.toLowerCase();
                return cat.keywords.some((keyword) => lowerDesc.includes(keyword.toLowerCase()));
            });

            // 2. If found, assign it.
            if (matchedCategory) {
                return { ...tx, category: matchedCategory.id };
            }

            // 3. If not found, keep as 'cat_uncategorized' (or whatever default was set)
            return tx;
        });
    },

    detectAnomalies: async (transactions: Transaction[]): Promise<Transaction[]> => {
        // Mock anomaly detection: Flag transactions > 5000 as potential anomalies
        return transactions.map(tx => ({
            ...tx,
            isAnomaly: tx.amount > 5000
        }));
    }
};
