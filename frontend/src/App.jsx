import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ResumeAgent from './pages/ResumeAgent';
import LearningAgent from './pages/LearningAgent';
import AssessmentAgent from './pages/AssessmentAgent';
import JobMatchingAgent from './pages/JobMatchingAgent';
import InterviewAgent from './pages/InterviewAgent';
import CareerAgent from './pages/CareerAgent';
import Profile from './pages/Profile';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="text-center p-5 text-info">Initializing AGENTSUNITY...</div>;
  return user ? children : <Navigate to="/login" />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/resume" element={<PrivateRoute><ResumeAgent /></PrivateRoute>} />
          <Route path="/learning" element={<PrivateRoute><LearningAgent /></PrivateRoute>} />
          <Route path="/assessment" element={<PrivateRoute><AssessmentAgent /></PrivateRoute>} />
          <Route path="/jobs" element={<PrivateRoute><JobMatchingAgent /></PrivateRoute>} />
          <Route path="/interview" element={<PrivateRoute><InterviewAgent /></PrivateRoute>} />
          <Route path="/career" element={<PrivateRoute><CareerAgent /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}