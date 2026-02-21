import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
import ClientList from './pages/ClientList';
import ClientForm from './pages/ClientForm';
import EngagementList from './pages/EngagementList';
import NoteList from './pages/NoteList';
import DocumentList from './pages/DocumentList';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={
            <Suspense fallback={<div className="p-4">Loading dashboard...</div>}>
              <Dashboard />
            </Suspense>
          } />
          <Route path="/clients" element={<ClientList />} />
          <Route path="/clients/new" element={<ClientForm />} />
          <Route path="/clients/:id/edit" element={<ClientForm />} />
          <Route path="/engagements" element={<EngagementList />} />
          <Route path="/notes" element={<NoteList />} />
          <Route path="/documents" element={<DocumentList />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
