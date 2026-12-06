import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuth from '../../context/useAuth';

const links = [
  { label: 'Home', to: '/' },
  { label: 'Explore Artists', to: '/explore' },
  { label: 'Categories', to: '/categories' },
  { label: 'Become a Seller', to: '/seller/register' }
];

export default function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const navigationLinks = user?.audience === 'artist'
    ? [
      { label: 'Artist Dashboard', to: '/seller/dashboard' },
      { label: 'My work', to: '/seller/dashboard/work' }
    ]
    : links;
  const isLinkActive = (to) =>
    pathname === to ||
    (to === '/seller/dashboard/work' && pathname.startsWith(to));
  const linkClassName = (to) =>
    `rounded-full px-3 py-2 transition-colors hover:text-[#A46A4E] ${
      isLinkActive(to) ? 'font-medium text-[#A46A4E]' : 'text-[#5F5A53]'
    }`;

  const closeMenu = () => setIsMenuOpen(false);
  const handleLogout = () => {
    logout();
    closeMenu();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#E5DDD2] bg-[#F7F3ED]/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
        <Link
          to="/"
          onClick={closeMenu}
          aria-label="Kalakaar home"
          className="shrink-0 font-serif text-3xl font-bold tracking-tight"
        >
          kalakaar<span className="text-[#A46A4E]">.</span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">
          {navigationLinks.map(({ label, to }) => (
            <Link
              key={to}
              to={to}
              aria-current={isLinkActive(to) ? 'page' : undefined}
              className={linkClassName(to)}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4">
          <div className="hidden items-center gap-3 sm:flex">
            {user?.audience === 'artist' ? (
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-[#A46A4E] bg-transparent px-5 py-3 text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E]"
              >
                Log out
              </button>
            ) : user ? (
              <>
                <Link
                  to="/profile"
                  className="rounded-full border border-transparent bg-transparent px-4 py-2.5 text-sm font-medium transition-colors hover:border-[#A46A4E] hover:bg-[#A46A4E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E]"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full border border-[#A46A4E] bg-transparent px-5 py-3 text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E]"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-full border border-transparent bg-transparent px-4 py-2.5 text-sm font-medium transition-colors hover:border-[#A46A4E] hover:bg-[#A46A4E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-full border border-[#A46A4E] bg-transparent px-5 py-3 text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E]"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="inline-flex size-11 items-center justify-center rounded-full border border-[#D8CFC3] text-[#292621] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E] xl:hidden"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[#E5DDD2] bg-[#F7F3ED] px-5 py-4 sm:px-8 xl:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navigationLinks.map(({ label, to }) => (
              <Link
                key={to}
                to={to}
                aria-current={isLinkActive(to) ? 'page' : undefined}
                onClick={closeMenu}
                className={linkClassName(to)}
              >
                {label}
              </Link>
            ))}
            {user?.audience === 'artist' ? (
              <div className="mt-3 border-t border-[#E5DDD2] pt-4 sm:hidden">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full rounded-full border border-[#A46A4E] px-4 py-3 text-center text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white"
                >
                  Log out
                </button>
              </div>
            ) : user ? (
              <div className="mt-3 flex gap-3 border-t border-[#E5DDD2] pt-4 sm:hidden">
                <Link
                  to="/profile"
                  onClick={closeMenu}
                  className="flex-1 rounded-full border border-[#A46A4E] px-4 py-3 text-center text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white"
                >
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex-1 rounded-full border border-[#A46A4E] px-4 py-3 text-center text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white"
                >
                  Log out
                </button>
              </div>
            ) : (
              <div className="mt-3 flex gap-3 border-t border-[#E5DDD2] pt-4 sm:hidden">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className="flex-1 rounded-full border border-[#A46A4E] bg-transparent px-4 py-3 text-center text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E]"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="flex-1 rounded-full border border-[#A46A4E] bg-transparent px-4 py-3 text-center text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E]"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
