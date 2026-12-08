import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import ProtectedRoute from './components/common/ProtectedRoute';
import Header from './components/common/Header';
import BottomNav from './components/common/BottomNav';
import OnboardingModal from './components/common/OnboardingModal';
import InstallPWA from './components/common/InstallPWA';
import { ConnectionsProvider } from './context/ConnectionsContext';
import ErrorBoundary from './components/common/ErrorBoundary';
import LoadingSpinner from './components/common/LoadingSpinner';
import SplashScreen from './components/common/SplashScreen';

const HomePage = lazy(() => import('./pages/main/HomePage'));
const ScanPage = lazy(() => import('./pages/main/ScanPage'));
const DiscoverPage = lazy(() => import('./pages/main/DiscoverPage'));
const MatchesPage = lazy(() => import('./pages/main/MatchesPage'));
const MapPage = lazy(() => import('./pages/main/MapPage'));
const ChatsPage = lazy(() => import('./pages/main/ChatsPage'));
const ChatPage = lazy(() => import('./pages/main/ChatPage'));
const ProfilePage = lazy(() => import('./pages/main/ProfilePage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
import { useState } from 'react';
import { Radar, MessageSquare, Users, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';

function MainLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(() => !localStorage.getItem('twingle_onboarded'));

  return (
    <div className="min-h-screen flex flex-col bg-[#08090A]">
      <div className="w-full max-w-screen-sm mx-auto flex-1 flex flex-col">
        <Header onMenuClick={() => setMenuOpen(!menuOpen)} />
        <div className="flex-1 flex flex-col pt-16 pb-20 lg:pb-0">
          <Outlet />
        </div>
      </div>
      {showOnboarding && (
        <OnboardingModal
          onComplete={() => {
            localStorage.setItem('twingle_onboarded', 'true');
            setShowOnboarding(false);
          }}
        />
      )}
      <BottomNav />
      <InstallPWA />
      {menuOpen && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMenuOpen(false)} />
          <div className="absolute top-16 right-4 w-56 card animate-in">
            <nav className="p-2 space-y-1">
              <NavLink to="/scan" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-neutral-800/50 text-neutral-300" onClick={() => setMenuOpen(false)}>
                <Radar className="w-5 h-5" />
                Scan
              </NavLink>
              <NavLink to="/chats" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-neutral-800/50 text-neutral-300" onClick={() => setMenuOpen(false)}>
                <MessageSquare className="w-5 h-5" />
                Chats
              </NavLink>
              <NavLink to="/connections" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-neutral-800/50 text-neutral-300" onClick={() => setMenuOpen(false)}>
                <Users className="w-5 h-5" />
                Connections
              </NavLink>
              <NavLink to="/profile" className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-neutral-800/50 text-neutral-300" onClick={() => setMenuOpen(false)}>
                <User className="w-5 h-5" />
                Profile
              </NavLink>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(true);
  return (
    <>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      <Suspense fallback={<div className="min-h-screen w-full bg-[#08090A] flex items-center justify-center"><LoadingSpinner size="lg" /></div>}>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      
      <Route element={<ProtectedRoute><ErrorBoundary><ConnectionsProvider><MainLayout /></ConnectionsProvider></ErrorBoundary></ProtectedRoute>}>
        <Route path="/home" element={<ErrorBoundary><HomePage /></ErrorBoundary>} />
        <Route path="/scan" element={<ErrorBoundary><ScanPage /></ErrorBoundary>} />
        <Route path="/discover" element={<ErrorBoundary><DiscoverPage /></ErrorBoundary>} />
        <Route path="/matches" element={<ErrorBoundary><MatchesPage /></ErrorBoundary>} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/chats" element={<ChatsPage />} />
        <Route path="/chat/:userId" element={<ChatPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/connections" element={<div className="flex-1 flex items-center justify-center text-neutral-500">Connections page - Coming soon</div>} />
      </Route>

      <Route path="/" element={<Navigate to="/home" replace />} />
      <Route path="*" element={<Navigate to="/home" replace />} />
    </Routes>
    </Suspense>
    </>
  );
}

export default App;