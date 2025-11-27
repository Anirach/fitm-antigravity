import Papa from 'papaparse';
import type { Transaction, TransactionType } from '../types';
import { v4 as uuidv4 } from 'uuid';

export const ParserService = {
    parseCSV: (file: File): Promise<Transaction[]> => {
        return new Promise((resolve, reject) => {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    try {
                        const transactions: Transaction[] = results.data.map((row: any) => {
                            // Basic mapping logic - can be enhanced to be smarter
                            // Expecting columns like: Date, Description, Amount, Type

                            const amount = parseFloat(row['Amount'] || row['amount'] || '0');
                            const type: TransactionType = amount >= 0 ? 'income' : 'expense';

                            return {
                                id: uuidv4(),
                                date: row['Date'] || row['date'] || new Date().toISOString().split('T')[0],
                                amount: Math.abs(amount),
                                description: row['Description'] || row['description'] || 'Unknown Transaction',
                                merchant: row['Merchant'] || row['merchant'] || '',
                                category: 'cat_uncategorized', // Default, to be updated by AI
                                type: row['Type'] ? (row['Type'].toLowerCase() as TransactionType) : type,
                                source: 'Imported CSV',
                                isAnomaly: false,
                            };
                        });
                        resolve(transactions);
                    } catch (error) {
                        reject(error);
                    }
                },
                error: (error) => {
                    reject(error);
                },
            });
        });
    },
};
