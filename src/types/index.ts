export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  color?: string; // Hex code for UI
  keywords?: string[]; // For simple rule-based matching
}

export interface Transaction {
  id: string;
  date: string; // ISO 8601 YYYY-MM-DD
  amount: number;
  description: string;
  merchant?: string; // Extracted merchant name
  category: string; // Category ID
  type: TransactionType;
  source?: string; // e.g., "Credit Card", "Bank Account"
  isAnomaly?: boolean; // Flagged by AI
}

export interface Budget {
  categoryId: string;
  limit: number;
  period: 'monthly' | 'yearly';
}

export interface MonthlySummary {
  month: string; // YYYY-MM
  totalIncome: number;
  totalExpense: number;
  categoryBreakdown: Record<string, number>; // categoryId -> amount
}
