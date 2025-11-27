import React from 'react';
import { Sidebar } from './Sidebar';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      <Sidebar activeTab={activeTab} onTabChange={onTabChange} />
      <main style={{
        flex: 1,
        marginLeft: '280px', // Width of sidebar
        padding: '2.5rem',
        maxWidth: '1600px',
        width: '100%'
      }}>
        {children}
      </main>
    </div>
  );
};
