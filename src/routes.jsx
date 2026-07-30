import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
//import EntryScreen from './entryScreen';
import Dashboard from './dashboard';
import WordForge from './Wordle/page';

// Route Guard to ensure a nickname session exists
const ProtectedRoute = ({ sessionUser, children }) => {
  if (!sessionUser) {
    return <Navigate to="/" replace />;
  }
  return children;
};

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/wordforge" element={<WordForge />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}