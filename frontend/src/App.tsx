import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthForm } from './components/AuthForm';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ProblemDetailPage } from './pages/ProblemDetailPage';
import { ProblemsPage } from './pages/ProblemsPage';
import { ProfilePage } from './pages/ProfilePage';

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to="/problems" replace />} />
        <Route path="/login" element={<AuthForm initialMode="login" />} />
        <Route path="/signup" element={<AuthForm initialMode="signup" />} />
        <Route path="/problems" element={<ProblemsPage />} />
        <Route path="/problems/:slug" element={<ProblemDetailPage />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/problems" replace />} />
      </Routes>
    </>
  );
}
