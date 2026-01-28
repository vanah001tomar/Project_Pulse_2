import { Routes, Route, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';
import './App.css';
import Dashboard from './components/Dashboard/Dashboard';
import Landing from './components/Landing/Landing';
import LoginSignup from './components/LoginSignup/LoginSignup';
import ProjectsOverview from './components/ProjectsOverview/ProjectsOverview';
import PortfolioView from './components/Portfolio/PortfolioView';
import PriorityView from './components/Prioritization/PriorityView';
import RoadmapView from './components/Roadmap/RoadmapView';
import ProgressDashboard from './components/ProgressDashboard/ProgressDashboard';
import RoleRouter from './components/RoleBasedView/RoleRouter';
import { useAuthStore, useThemeStore } from './store';

function DashboardWrapper() {
  const { projectId } = useParams();
  const navigate = useNavigate();

  return (
    <Dashboard
      initialProjectId={projectId ? Number(projectId) : null}
      onBackToProjects={() => navigate('/projects')}
    />
  );
}

function App() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const theme = useThemeStore((state) => state.theme);
  const location = useLocation();
  
  const isLanding = !currentUser && location.pathname === '/';
  const isAuth = !currentUser && location.pathname === '/auth';

  const getAppClass = () => {
    let classes = ['app', `app--${theme}`];
    if (currentUser) {
      classes.push('app--dashboard');
    } else if (isLanding) {
      classes.push('app--landing');
    } else if (isAuth) {
      classes.push('app--auth');
    }
    return classes.join(' ');
  };

  return (
    <div className={getAppClass()}>
      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            currentUser ? (
              <Navigate to="/portfolio" replace />
            ) : (
              <Landing />
            )
          }
        />
        <Route
          path="/auth"
          element={
            currentUser ? (
              <Navigate to="/portfolio" replace />
            ) : (
              <LoginSignup />
            )
          }
        />

        {/* Protected routes - Portfolio */}
        <Route
          path="/portfolio"
          element={
            currentUser ? (
              <PortfolioView />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/portfolio/roadmap"
          element={
            currentUser ? (
              <RoadmapView />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/portfolio/priority"
          element={
            currentUser ? (
              <PriorityView />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/portfolio/progress"
          element={
            currentUser ? (
              <ProgressDashboard />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/portfolio/home"
          element={
            currentUser ? (
              <RoleRouter />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />

        {/* Protected routes - Projects (legacy) */}
        <Route
          path="/projects"
          element={
            currentUser ? (
              <ProjectsOverview />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/projects/:projectId"
          element={
            currentUser ? (
              <DashboardWrapper />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />

        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
