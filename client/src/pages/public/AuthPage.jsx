import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import useAuth from '../../context/useAuth';
import { artists } from '../../data/artists';

const authPaths = {
  customer: {
    login: '/login',
    signup: '/register'
  },
  artist: {
    login: '/seller/login',
    signup: '/seller/register'
  }
};

export default function AuthPage({ mode, audience }) {
  const [notice, setNotice] = useState('');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const isSignup = mode === 'signup';
  const isArtist = audience === 'artist';
  const audienceName = isArtist ? 'artist' : 'customer';
  const paths = authPaths[audience];

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email')).trim().toLowerCase();
    const name = isSignup
      ? String(formData.get('name')).trim()
      : email.split('@')[0].replace(/[._-]/g, ' ');
    const artist = isArtist
      ? artists.find(item => item.name.toLowerCase() === name.toLowerCase())
      : null;
    const signedInUser = login({
      name,
      email,
      audience,
      artistId: artist?.id,
      artistPrice: artist?.price,
      isSignup
    });
    navigate(signedInUser.audience === 'artist' ? '/seller/dashboard' : '/profile');
  }

  if (user && !isArtist) {
    return <Navigate to="/profile" replace />;
  }

  return (
    <main className="min-h-screen bg-[#F7F3ED] px-5 py-6 text-[#292621] md:px-12">
      <header className="mx-auto flex max-w-6xl items-center justify-between">
        <Link to="/" className="font-serif text-3xl font-bold tracking-tight">
          kalakaar<span className="text-[#A46A4E]">.</span>
        </Link>
        <Link to="/" className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#A46A4E]">
          <ArrowLeft size={16} />
          Back to home
        </Link>
      </header>

      <section className="mx-auto grid min-h-[calc(100vh-7rem)] max-w-6xl items-center gap-12 py-10 lg:grid-cols-2">
        <div className="hidden rounded-[2rem] bg-[#292621] p-10 text-white lg:flex lg:min-h-[570px] lg:flex-col lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#D8BFA4]">
              A marketplace for creativity
            </p>
            <h1 className="mt-8 max-w-md font-serif text-5xl leading-tight">
              {isArtist ? 'Make your art easier to find.' : 'Find the talent behind the art.'}
            </h1>
            <p className="mt-5 max-w-sm text-sm leading-7 text-gray-300">
              {isArtist
                ? 'Create your profile, showcase your work, and connect with people looking for your skills.'
                : 'Discover local artists, explore their work, and bring your next idea to life.'}
            </p>
          </div>
          <div className="h-52 rounded-2xl bg-gradient-to-br from-[#A46A4E] via-[#D8BFA4] to-[#F7F3ED] opacity-90" />
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A46A4E]">
              {isArtist ? 'For creators' : 'Welcome to Kalakaar'}
            </p>
            <h2 className="mt-3 font-serif text-4xl">
              {isSignup ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              {isSignup
                ? `Sign up as a ${audienceName} to get started.`
                : `Log in to your ${audienceName} account.`}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-xl bg-[#EAE3D9] p-1">
            <Link
              to={authPaths.customer[mode]}
              aria-current={!isArtist ? 'page' : undefined}
              className={`rounded-lg px-3 py-2.5 text-center text-sm transition ${
                !isArtist ? 'bg-white font-medium shadow-sm' : 'text-gray-600 hover:text-[#292621]'
              }`}
            >
              Customer
            </Link>
            <Link
              to={authPaths.artist[mode]}
              aria-current={isArtist ? 'page' : undefined}
              className={`rounded-lg px-3 py-2.5 text-center text-sm transition ${
                isArtist ? 'bg-white font-medium shadow-sm' : 'text-gray-600 hover:text-[#292621]'
              }`}
            >
              Artist / Seller
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            {isSignup && (
              <label className="block text-sm font-medium" htmlFor="account-name">
                {isArtist ? 'Artist or studio name' : 'Full name'}
                <input
                  id="account-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none transition focus:border-[#A46A4E]"
                  placeholder={isArtist ? 'Your public artist name' : 'Your name'}
                />
              </label>
            )}

            <label className="block text-sm font-medium" htmlFor="account-email">
              Email address
              <input
                id="account-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                defaultValue={isArtist && !isSignup ? 'the-henna-studio@example.com' : undefined}
                className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none transition focus:border-[#A46A4E]"
                placeholder="you@example.com"
              />
            </label>

            <label className="block text-sm font-medium" htmlFor="account-password">
              Password
              <input
                id="account-password"
                name="password"
                type="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                required
                minLength={8}
                defaultValue={isArtist && !isSignup ? 'password123' : undefined}
                className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none transition focus:border-[#A46A4E]"
                placeholder="At least 8 characters"
              />
            </label>

            {!isSignup && (
              <div className="flex items-center justify-between gap-3 text-sm">
                <label className="flex items-center gap-2 text-gray-600">
                  <input type="checkbox" name="remember" className="accent-[#A46A4E]" />
                  Remember me
                </label>
                <button
                  type="button"
                  onClick={() => setNotice('Password reset is not available until authentication is connected.')}
                  className="text-[#A46A4E] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            {isArtist && !isSignup ? (
              <p className="text-xs leading-5 text-gray-500">
                Demo artist login: <span className="font-medium">the-henna-studio@example.com</span> /{' '}
                <span className="font-medium">password123</span>. The password is not verified.
              </p>
            ) : (
              <p className="text-xs leading-5 text-gray-500">
                Demo mode: use any valid email and a password of at least 8 characters.
              </p>
            )}

            {notice && (
              <p role="status" className="rounded-lg bg-[#F7F3ED] p-3 text-sm text-gray-600">
                {notice}
              </p>
            )}

            <button
              type="submit"
              className="w-full rounded-xl border border-[#A46A4E] bg-transparent px-5 py-4 text-sm font-semibold text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E]"
            >
              {isSignup ? 'Create account' : 'Log in'}
            </button>

            <p className="text-center text-sm text-gray-500">
              {isSignup ? 'Already have an account?' : 'New to Kalakaar?'}{' '}
              <Link to={paths[isSignup ? 'login' : 'signup']} className="font-medium text-[#A46A4E] hover:underline">
                {isSignup ? 'Log in' : 'Create an account'}
              </Link>
            </p>
          </form>

          <p className="mt-5 text-center text-xs text-gray-500">
            {isArtist ? 'Looking to book an artist instead?' : 'Are you an artist?'}{' '}
            <Link
              to={isArtist ? authPaths.customer.login : authPaths.artist.signup}
              className="font-medium text-[#A46A4E] hover:underline"
            >
              {isArtist ? 'Continue as a customer' : 'Join as an artist'}
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
