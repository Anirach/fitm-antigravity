import React, { useState, useEffect } from 'react';
import type { Category, Budget } from '../types';
import { APIService } from '../services/api';
import { Save } from 'lucide-react';

interface BudgetSettingsProps {
  categories: Category[];
}

export const BudgetSettings: React.FC<BudgetSettingsProps> = ({ categories }) => {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    const loadBudgets = async () => {
      try {
        const loadedBudgets = await APIService.getBudgets();
        setBudgets(loadedBudgets);
      } catch (error) {
        console.error('Failed to load budgets:', error);
      }
    };
    loadBudgets();
  }, []);

  const handleLimitChange = (categoryId: string, limit: number) => {
    setBudgets(prev => {
      const existing = prev.find(b => b.categoryId === categoryId);
      if (existing) {
        return prev.map(b => b.categoryId === categoryId ? { ...b, limit } : b);
      } else {
        return [...prev, { categoryId, limit, period: 'monthly' }];
      }
    });
    setIsSaved(false);
  };

  const handleSave = async () => {
    try {
      await APIService.saveBudgets(budgets);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    } catch (error) {
      console.error('Failed to save budgets:', error);
    }
  };

  const expenseCategories = categories.filter(c => c.type === 'expense');

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>Monthly Budgets</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Set spending limits for each category</p>
        </div>
        <button 
          onClick={handleSave}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.5rem',
            backgroundColor: isSaved ? 'var(--success)' : 'var(--primary-color)',
            color: 'white',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            fontWeight: '600',
            transition: 'background-color var(--transition-fast)'
          }}
        >
          {isSaved ? <Check size={18} /> : <Save size={18} />}
          {isSaved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      <div style={{ display: 'grid', gap: '1rem' }}>
        {expenseCategories.map(category => {
          const budget = budgets.find(b => b.categoryId === category.id);
          const limit = budget ? budget.limit : 0;

          return (
            <div key={category.id} style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between',
              padding: '1rem',
              backgroundColor: 'var(--bg-subtle)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border-color)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ 
                  width: '12px', 
                  height: '12px', 
                  borderRadius: '50%', 
                  backgroundColor: category.color || 'var(--text-muted)' 
                }} />
                <span style={{ fontWeight: '500' }}>{category.name}</span>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Limit:</span>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>$</span>
                  <input
                    type="number"
                    value={limit}
                    onChange={(e) => handleLimitChange(category.id, parseFloat(e.target.value) || 0)}
                    style={{
                      padding: '0.5rem 0.5rem 0.5rem 1.5rem',
                      borderRadius: 'var(--radius-sm)',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-primary)',
                      width: '120px',
                      textAlign: 'right',
                      outline: 'none'
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// Helper icon
const Check = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);
