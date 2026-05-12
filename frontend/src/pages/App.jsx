import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import Items from './Items';
import ItemDetail from './ItemDetail';
import { DataProvider } from '../state/DataContext';
import './App.css';

function App() {
  return (
    <DataProvider>
      <nav className="bg-linear-to-r from-blue-600 to-blue-700 shadow-lg">
        <div className="mx-auto px-6 py-4">
          <Link to="/" className="flex items-center gap-2 text-white font-bold text-lg hover:text-blue-100 transition-colors">
            <Package className="w-6 h-6" />
            Items Store
          </Link>
        </div>
      </nav>
      <main className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<Items />} />
          <Route path="/items/:id" element={<ItemDetail />} />
        </Routes>
      </main>
    </DataProvider>
  );
}

export default App;