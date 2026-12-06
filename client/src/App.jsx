import { BrowserRouter, Navigate, Outlet, Routes, Route } from 'react-router-dom';
import Home from './pages/public/Home';
import Explore from './pages/public/Explore';
import AuthPage from './pages/public/AuthPage';
import ArtistDetails from './pages/public/ArtistDetails';
import BookingPage from './pages/public/BookingPage';
import ProfilePage from './pages/public/ProfilePage';
import ArtistDashboard from './pages/public/ArtistDashboard';
import SellerWorkPage from './pages/public/SellerWorkPage';
import CategoriesPage from './pages/public/CategoriesPage';
import AuthProvider from './context/AuthProvider';
import useAuth from './context/useAuth';

function CustomerRoutes() {
  const { user } = useAuth();
  return user?.audience === 'artist'
    ? <Navigate to="/seller/dashboard" replace />
    : <Outlet />;
}

function Placeholder({ title }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F3ED]">
      <h1 className="text-3xl font-serif">{title}</h1>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route element={<CustomerRoutes />}>
            <Route path="/" element={<Home />} />

            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/login" element={<AuthPage mode="login" audience="customer" />} />
            <Route path="/register" element={<AuthPage mode="signup" audience="customer" />} />
            <Route path="/seller/login" element={<AuthPage mode="login" audience="artist" />} />
            <Route path="/seller/register" element={<AuthPage mode="signup" audience="artist" />} />

            <Route path="/explore" element={<Explore />} />
            <Route path="/artist/:id" element={<ArtistDetails />} />
            <Route path="/artist/:id/book" element={<BookingPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Placeholder title="404 - Page Not Found" />} />
          </Route>
          <Route path="/seller/dashboard" element={<ArtistDashboard />} />
          <Route path="/seller/dashboard/work" element={<SellerWorkPage />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;