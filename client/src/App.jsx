import { useState, useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Incidents from './pages/Incidents';
import Layout from './components/Layout';

export default function App() {
  const { user, loading } = useAuth();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!loading) {
      setReady(true);
    }
  }, [loading]);

  if (!ready) {
    return null;
  }

  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={
              user
                ? <Navigate to="/dashboard" replace />
                : <Navigate to="/login" replace />
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/dashboard"
            element={
              user ? <Dashboard /> : <Navigate to="/login" replace />
            }
          />
          <Route
            path="/incidents"
            element={
              user ? <Incidents /> : <Navigate to="/login" replace />
            }
          />
          <Route
            path="/incidents/new"
            element={
              user ? (
                <Layout>
                  <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
                    <h1 className="text-xl font-bold text-gray-900 mb-2">New Incident</h1>
                    <p className="text-gray-500">Coming next — incident creation form.</p>
                  </div>
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
          <Route
            path="/incidents/:id"
            element={
              user ? (
                <Layout>
                  <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
                    <h1 className="text-xl font-bold text-gray-900 mb-2">Incident details</h1>
                    <p className="text-gray-500">Coming next — incident detail page.</p>
                  </div>
                </Layout>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}