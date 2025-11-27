import React, { useRef, useState } from 'react';
import { Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import { ParserService } from '../services/parser';
import type { Transaction } from '../types';

interface TransactionUploaderProps {
  onUpload: (transactions: Transaction[]) => void;
}

export const TransactionUploader: React.FC<TransactionUploaderProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleFile = async (file: File) => {
    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      setError('Please upload a valid CSV file.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setSuccess(null);

    try {
      const transactions = await ParserService.parseCSV(file);
      onUpload(transactions);
      setSuccess(`Successfully imported ${transactions.length} transactions.`);
    } catch (err) {
      setError('Failed to parse CSV file. Please check the format.');
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="card" style={{ marginBottom: '2rem' }}>
      <div 
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${isDragging ? 'var(--primary-color)' : 'var(--border-dashed)'}`,
          borderRadius: 'var(--radius-lg)',
          padding: '3rem',
          textAlign: 'center',
          backgroundColor: isDragging ? 'var(--bg-primary-subtle)' : 'transparent',
          transition: 'all var(--transition-fast)',
          cursor: 'pointer'
        }}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          style={{ display: 'none' }}
          accept=".csv"
        />
        
        <div className="flex-center" style={{ flexDirection: 'column', gap: '1rem' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '50%',
            backgroundColor: 'var(--bg-primary-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--primary-color)'
          }}>
            {isProcessing ? (
              <div className="spinner" style={{ 
                width: '24px', 
                height: '24px', 
                border: '3px solid transparent', 
                borderTopColor: 'currentColor', 
                borderRadius: '50%',
                animation: 'spin 1s linear infinite' 
              }} />
            ) : (
              <Upload size={32} />
            )}
          </div>
          
          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
              {isProcessing ? 'Processing...' : 'Upload Transactions'}
            </h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Drag & drop your CSV file here, or click to browse
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1rem', 
          backgroundColor: 'var(--bg-danger-subtle)', 
          color: 'var(--danger)',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {success && (
        <div style={{ 
          marginTop: '1.5rem', 
          padding: '1rem', 
          backgroundColor: 'var(--bg-success-subtle)', 
          color: 'var(--success)',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem'
        }}>
          <CheckCircle2 size={20} />
          {success}
        </div>
      )}
      
      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};
