import type { Transaction, Category, Budget } from '../types';

const STORAGE_KEYS = {
    TRANSACTIONS: 'finance_dashboard_transactions',
    CATEGORIES: 'finance_dashboard_categories',
    BUDGETS: 'finance_dashboard_budgets',
};

// Default categories to start with
const DEFAULT_CATEGORIES: Category[] = [
    { id: 'cat_1', name: 'Food & Drink', type: 'expense', color: '#f59e0b', keywords: ['coffee', 'restaurant', 'food', 'market'] },
    { id: 'cat_2', name: 'Transportation', type: 'expense', color: '#3b82f6', keywords: ['uber', 'grab', 'gas', 'fuel', 'train'] },
    { id: 'cat_3', name: 'Housing', type: 'expense', color: '#ef4444', keywords: ['rent', 'electric', 'water', 'internet'] },
    { id: 'cat_4', name: 'Salary', type: 'income', color: '#10b981', keywords: ['salary', 'payroll', 'deposit'] },
    { id: 'cat_uncategorized', name: 'Uncategorized', type: 'expense', color: '#94a3b8' },
];

export const StorageService = {
    // Transactions
    getTransactions: (): Transaction[] => {
        const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
        return data ? JSON.parse(data) : [];
    },

    saveTransactions: (transactions: Transaction[]) => {
        localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    },

    addTransactions: (newTransactions: Transaction[]) => {
        const current = StorageService.getTransactions();
        // Avoid duplicates based on ID if possible, but for now just append
        // In a real app, we'd check for duplicates more robustly
        const updated = [...current, ...newTransactions];
        StorageService.saveTransactions(updated);
        return updated;
    },

    clearTransactions: () => {
        localStorage.removeItem(STORAGE_KEYS.TRANSACTIONS);
    },

    // Categories
    getCategories: (): Category[] => {
        const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
        if (!data) {
            // Initialize with defaults if empty
            StorageService.saveCategories(DEFAULT_CATEGORIES);
            return DEFAULT_CATEGORIES;
        }
        return JSON.parse(data);
    },

    saveCategories: (categories: Category[]) => {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
    },

    // Budgets
    getBudgets: (): Budget[] => {
        const data = localStorage.getItem(STORAGE_KEYS.BUDGETS);
        return data ? JSON.parse(data) : [];
    },

    saveBudgets: (budgets: Budget[]) => {
        localStorage.setItem(STORAGE_KEYS.BUDGETS, JSON.stringify(budgets));
    },
};
