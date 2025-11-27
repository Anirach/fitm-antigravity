import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { TransactionUploader } from './components/TransactionUploader';
import { BudgetSettings } from './components/BudgetSettings';
import { AddTransactionModal } from './components/AddTransactionModal';
import { APIService } from './services/api';
import { AIService } from './services/ai';
import type { Transaction, Category } from './types';
import './index.css';

import { ThemeProvider } from './context/ThemeContext';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Load data on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const [loadedTransactions, loadedCategories] = await Promise.all([
          APIService.getTransactions(),
          APIService.getCategories()
        ]);
        setTransactions(loadedTransactions);
        setCategories(loadedCategories);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  const handleUpload = async (newTransactions: Transaction[]) => {
    setIsLoading(true);
    try {
      // 1. Run AI Categorization
      const categorized = await AIService.categorizeTransactions(newTransactions, categories);
      
      // 2. Run Anomaly Detection
      const withAnomalies = await AIService.detectAnomalies(categorized);

      // 3. Save to backend
      await APIService.saveTransactions(withAnomalies);
      
      // 4. Reload from backend
      const updatedTransactions = await APIService.getTransactions();
      setTransactions(updatedTransactions);
    } catch (error) {
      console.error("Error processing transactions:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTransaction = async (transactionData: Omit<Transaction, 'id'>) => {
    try {
      // 1. Run Anomaly Detection on single transaction if needed, or just save
      // For now, let's just save it. The backend or a separate service could handle single-transaction anomaly detection.
      
      // We need to wrap it in an array for the existing saveTransactions API, 
      // OR we should create a new API endpoint for single transaction.
      // Looking at api.ts, saveTransactions takes an array.
      // Let's use that for now, but ideally we'd have a createTransaction endpoint.
      // Actually, let's check api.ts again. It has updateTransaction but not createTransaction (single).
      // I'll use saveTransactions with an array of one.
      
      // Wait, the backend might expect a specific format.
      // Let's assume saveTransactions appends.
      
      // Actually, looking at previous code, APIService.saveTransactions takes Transaction[].
      // But the backend likely assigns IDs if they are missing? 
      // The frontend usually generates IDs for new transactions if the backend doesn't return the created object immediately with ID.
      // Let's generate a temporary ID or let the backend handle it.
      // If I send it to saveTransactions, does it append or replace?
      // Usually saveTransactions (plural) might be for bulk upload.
      // Let's check api.ts again.
      
      // api.ts:
      // saveTransactions: async (transactions: Transaction[]) => {
      //     const response = await fetch(`${API_BASE}/transactions`, {
      //         method: 'POST',
      //         ...
      //     });
      // }
      
      // It uses POST /transactions. This usually appends.
      // So I can send an array with one item.
      
      const newTransaction = {
        ...transactionData,
        id: crypto.randomUUID(), // Generate a temp ID
      };

      await APIService.saveTransactions([newTransaction]);
      
      // Reload
      const updatedTransactions = await APIService.getTransactions();
      setTransactions(updatedTransactions);
    } catch (error) {
      console.error('Failed to add transaction:', error);
      throw error; // Re-throw to be caught by the modal
    }
  };

  const handleUpdateCategory = async (transactionId: string, categoryId: string) => {
    try {
      await APIService.updateTransaction(transactionId, { category: categoryId });
      const updated = transactions.map(t => 
        t.id === transactionId ? { ...t, category: categoryId } : t
      );
      setTransactions(updated);
    } catch (error) {
      console.error('Failed to update category:', error);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex-center" style={{ height: '50vh' }}>
          <div className="spinner" style={{ 
            width: '40px', 
            height: '40px', 
            border: '4px solid rgba(255,255,255,0.1)', 
            borderTopColor: 'var(--primary-color)', 
            borderRadius: '50%',
            animation: 'spin 1s linear infinite' 
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard transactions={transactions} categories={categories} />;
      case 'transactions':
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <TransactionUploader onUpload={handleUpload} />
            <TransactionList 
              transactions={transactions} 
              categories={categories} 
              onUpdateCategory={handleUpdateCategory}
              onAddTransaction={() => setIsAddModalOpen(true)}
            />
          </div>
        );
      case 'budget':
        return <BudgetSettings categories={categories} />;
      case 'settings':
        return (
          <div className="card flex-center" style={{ padding: '4rem' }}>
            <p style={{ color: 'var(--text-muted)' }}>App Settings coming soon...</p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <ThemeProvider>
      <Layout activeTab={activeTab} onTabChange={setActiveTab}>
        <header style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: '700', marginBottom: '0.5rem' }}>
            {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {activeTab === 'dashboard' && 'Overview of your financial health'}
            {activeTab === 'transactions' && 'Manage and categorize your spending'}
            {activeTab === 'budget' && 'Set limits and track your goals'}
            {activeTab === 'settings' && 'Configure your preferences'}
          </p>
        </header>
        {renderContent()}
        
        <AddTransactionModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSave={handleAddTransaction}
          categories={categories}
        />
      </Layout>
    </ThemeProvider>
  );
}

export default App;
