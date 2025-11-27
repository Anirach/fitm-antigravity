import type { Transaction, Category, Budget } from '../types';

const API_BASE = 'http://localhost:3001/api';

export const APIService = {
    // Transactions
    getTransactions: async (): Promise<Transaction[]> => {
        const response = await fetch(`${API_BASE}/transactions`);
        if (!response.ok) throw new Error('Failed to fetch transactions');
        const data = await response.json();
        // Convert date strings back to Date objects if needed
        return data.map((t: any) => ({
            ...t,
            date: t.date.split('T')[0] // Extract YYYY-MM-DD
        }));
    },

    saveTransactions: async (transactions: Transaction[]) => {
        const response = await fetch(`${API_BASE}/transactions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transactions })
        });
        if (!response.ok) throw new Error('Failed to save transactions');
        return response.json();
    },

    updateTransaction: async (id: string, data: Partial<Transaction>) => {
        const response = await fetch(`${API_BASE}/transactions/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) throw new Error('Failed to update transaction');
        return response.json();
    },

    // Categories
    getCategories: async (): Promise<Category[]> => {
        const response = await fetch(`${API_BASE}/categories`);
        if (!response.ok) throw new Error('Failed to fetch categories');
        const data = await response.json();
        // Parse keywords from JSON string
        return data.map((c: any) => ({
            ...c,
            keywords: c.keywords ? JSON.parse(c.keywords) : []
        }));
    },

    saveCategories: async (categories: Category[]) => {
        const response = await fetch(`${API_BASE}/categories`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(categories)
        });
        if (!response.ok) throw new Error('Failed to save categories');
        return response.json();
    },

    // Budgets
    getBudgets: async (): Promise<Budget[]> => {
        const response = await fetch(`${API_BASE}/budgets`);
        if (!response.ok) throw new Error('Failed to fetch budgets');
        return response.json();
    },

    saveBudgets: async (budgets: Budget[]) => {
        const response = await fetch(`${API_BASE}/budgets`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(budgets)
        });
        if (!response.ok) throw new Error('Failed to save budgets');
        return response.json();
    },
};
