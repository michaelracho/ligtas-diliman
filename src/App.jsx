import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Shell } from './components/Shell';
import { useCurrentUser } from './data/auth';
import Landing from './pages/Landing';
import { Login, Signup, Forgot } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Report from './pages/Report';
import Evacuation from './pages/Evacuation';
import Tracking from './pages/Tracking';
import QuickDial from './pages/QuickDial';
import FirstAid from './pages/FirstAid';
import Profile from './pages/Profile';
import Console from './pages/Console';
import About from './pages/About';

function RequireAuth({ children, reason }) {
  const user = useCurrentUser();
  const loc = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: loc.pathname + loc.search, reason }} />;
  return children;
}

function Home() {
  const user = useCurrentUser();
  return user ? <Navigate to="/dashboard" replace /> : <Landing />;
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<Signup />} />
          <Route path="forgot" element={<Forgot />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="report" element={<RequireAuth reason="report"><Report /></RequireAuth>} />
          <Route path="tracking" element={<RequireAuth reason="tracking"><Tracking /></RequireAuth>} />
          <Route path="profile" element={<RequireAuth><Profile /></RequireAuth>} />
          <Route path="evacuation" element={<Evacuation />} />
          <Route path="quick-dial" element={<QuickDial />} />
          <Route path="first-aid" element={<FirstAid />} />
          <Route path="console" element={<Console />} />
          <Route path="about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
