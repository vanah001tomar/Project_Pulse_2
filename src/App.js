import { Routes, Route, Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import './App.css';
import Dashboard from './components/Dashboard/Dashboard';
import Landing from './components/Landing/Landing';
import LoginSignup from './components/LoginSignup/LoginSignup';
import PortfolioView from './components/Portfolio/PortfolioView';
import ThemeDetailsView from './components/Portfolio/ThemeDetailsView';
import FeatureDetailsView from './components/Portfolio/FeatureDetailsView';
import PriorityView from './components/Prioritization/PriorityView';
import RoadmapView from './components/Roadmap/RoadmapView';
import ProgressDashboard from './components/ProgressDashboard/ProgressDashboard';
import RoleRouter from './components/RoleBasedView/RoleRouter';
import HelpView from './components/Help/HelpView';
import { useAuthStore, useThemeStore } from './store';
import usePortfolioStore from './store/usePortfolioStore';

// Epic Dashboard wrapper - extracts epicId from URL params
function EpicDashboardWrapper() {
  const { epicId } = useParams();
  const navigate = useNavigate();
  const epics = usePortfolioStore((state) => state.epics);
  const activeEpic = epics.find((epic) => epic.id === (epicId ? Number(epicId) : null));
  const backPath = activeEpic?.themeId ? `/themes/${activeEpic.themeId}` : '/portfolio';

  return (
    <Dashboard
      epicId={epicId ? Number(epicId) : null}
      onBack={() => navigate(backPath)}
    />
  );
}

function App() {
  const currentUser = useAuthStore((state) => state.currentUser);
  const theme = useThemeStore((state) => state.theme);
  const location = useLocation();
  const loadPortfolio = usePortfolioStore((state) => state.loadPortfolio);
  const isPortfolioLoaded = usePortfolioStore((state) => state.isPortfolioLoaded);
  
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

  useEffect(() => {
    if (currentUser && !isPortfolioLoaded) {
      loadPortfolio();
    }
  }, [currentUser, isPortfolioLoaded, loadPortfolio]);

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
          path="/themes/:themeId"
          element={
            currentUser ? (
              <ThemeDetailsView />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/epics/:epicId"
          element={
            currentUser ? (
              <EpicDashboardWrapper />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route
          path="/features/:featureId"
          element={
            currentUser ? (
              <FeatureDetailsView />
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
        <Route
          path="/portfolio/epic/:epicId"
          element={
            currentUser ? (
              <EpicDashboardWrapper />
            ) : (
              <Navigate to="/auth" replace />
            )
          }
        />
        <Route path="/portfolio/help" element={<HelpView />} /> 

        {/* Legacy routes - redirect to portfolio */}
        <Route
          path="/projects"
          element={<Navigate to="/portfolio" replace />}
        />
        <Route
          path="/projects/:projectId"
          element={<Navigate to="/portfolio" replace />}
        />


        {/* Fallback route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export default App;
