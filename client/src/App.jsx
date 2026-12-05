import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/public/Home';
import Explore from './pages/public/Explore';

function Placeholder({ title }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7F3ED]">
      <h1 className="text-3xl font-serif">{title} — Coming soon</h1>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/explore" element={<Placeholder title="Explore Artists" />} />
        <Route path="/categories" element={<Placeholder title="Categories" />} />
        <Route path="/login" element={<Placeholder title="Login" />} />
        <Route path="/register" element={<Placeholder title="Register" />} />
        <Route path="/seller/register" element={<Placeholder title="Become a Seller" />} />

        <Route path="*" element={<Placeholder title="404 - Page Not Found" />} />
        <Route path="/explore" element={<Explore />} />
        <Route
          path="/artist/:id"
          element={<Placeholder title="Artist Profile" />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;