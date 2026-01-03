
import React from 'react';
import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import { StoreProvider } from './context/Store';
import { Navbar } from './components/Navbar';
import { Menubar } from './components/Menubar';
import { Dashboard } from './pages/Dashboard';
import { Workspace } from './pages/Workspace';

const App: React.FC = () => {
  return (
    <StoreProvider>
      <Router>
        <div className="min-h-screen bg-transparent text-gray-100 font-sans selection:bg-blue-500/30 flex flex-col">
          <Menubar />
          <Navbar />
          <div className="flex-1 overflow-hidden relative">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/workspace/:id" element={<Workspace />} />
            </Routes>
          </div>
        </div>
      </Router>
    </StoreProvider>
  );
};

export default App;
