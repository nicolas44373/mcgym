// app/components/Navbar.tsx
'use client'

import React from 'react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
  const tabs = [
    { id: 'clientes', label: 'Clientes' },
    { id: 'membresias', label: 'Membresías' },
    { id: 'caja', label: 'Caja' },
    { id: 'vencimientos', label: 'Vencimientos' },
    { id: 'admin', label: 'Admin' }
  ];

  return (
    <nav className="bg-blue-600 text-white p-4">
      <h1 className="text-2xl font-bold mb-2">Sistema Gimnasio</h1>
      <div className="flex flex-wrap space-x-2 sm:space-x-4">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-2 rounded text-sm sm:text-base transition-colors ${
              activeTab === tab.id ? 'bg-blue-800' : 'bg-blue-500 hover:bg-blue-600'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navbar;