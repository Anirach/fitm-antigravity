import React from 'react';
import type { Transaction, Category } from '../types';
import { AlertTriangle, ArrowDownLeft, ArrowUpRight, Plus } from 'lucide-react';

interface TransactionListProps {
  transactions: Transaction[];
  categories: Category[];
  onUpdateCategory: (transactionId: string, categoryId: string) => void;
  onAddTransaction: () => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, categories, onUpdateCategory, onAddTransaction }) => {
  if (transactions.length === 0) {
    return (
      <div className="card flex-center" style={{ padding: '4rem', flexDirection: 'column', gap: '1rem' }}>
        <p style={{ color: 'var(--text-muted)' }}>No transactions found.</p>
        <button
          onClick={onAddTransaction}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            backgroundColor: 'var(--primary-color)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: '0.9rem'
          }}
        >
          <Plus size={16} />
          Add Transaction
        </button>
      </div>
    );
  }

  return (
    <div className="card" style={{ overflow: 'hidden', padding: 0 }}>
      <div style={{ padding: '1rem', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: '600' }}>Recent Transactions</h3>
        <button
          onClick={onAddTransaction}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.5rem 1rem',
            backgroundColor: 'var(--primary-color)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            cursor: 'pointer',
            fontWeight: '500',
            fontSize: '0.9rem'
          }}
        >
          <Plus size={16} />
          Add Transaction
        </button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-input)' }}>
              <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>DATE</th>
              <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>DESCRIPTION</th>
              <th style={{ textAlign: 'left', padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>CATEGORY</th>
              <th style={{ textAlign: 'right', padding: '1rem', color: 'var(--text-secondary)', fontWeight: '500' }}>AMOUNT</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((tx) => {
              const isExpense = tx.type === 'expense';
              
              return (
                <tr key={tx.id} style={{ borderBottom: '1px solid var(--border-color)', transition: 'background-color 0.2s' }}>
                  <td style={{ padding: '1rem', color: 'var(--text-primary)' }}>{new Date(tx.date).toLocaleDateString()}</td>
                  <td style={{ padding: '1rem', color: 'var(--text-primary)' }}>
                    <div>{tx.description}</div>
                    {tx.isAnomaly && (
                      <div style={{ 
                        display: 'inline-flex', 
                        alignItems: 'center', 
                        gap: '0.25rem', 
                        fontSize: '0.75rem', 
                        color: 'var(--warning)',
                        marginTop: '0.25rem'
                      }}>
                        <AlertTriangle size={12} />
                        Potential Anomaly
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '1rem' }}>
                    <select
                      value={tx.category}
                      onChange={(e) => onUpdateCategory(tx.id, e.target.value)}
                      style={{
                        color: 'var(--text-primary)',
                        padding: '0.25rem 0.5rem',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '0.85rem',
                        outline: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {categories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </td>
                  <td style={{ padding: '1rem', textAlign: 'right', fontWeight: '600' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '0.5rem', color: isExpense ? 'var(--text-primary)' : 'var(--success)' }}>
                      {isExpense ? <ArrowUpRight size={16} color="var(--danger)" /> : <ArrowDownLeft size={16} />}
                      {isExpense ? '-' : '+'}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
