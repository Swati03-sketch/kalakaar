
import { Link } from 'react-router-dom';
import {
  Search, MapPin, ArrowRight, Palette,
  Camera, Music2, Sparkles, PenTool
} from 'lucide-react';

const categories = [
  { name: 'Mehendi Artists', icon: Sparkles },
  { name: 'Tattoo Artists', icon: PenTool },
  { name: 'Painters', icon: Palette },
  { name: 'Photographers', icon: Camera },
  { name: 'DJs & Music', icon: Music2 },
];

const artists = [
  {
    name: 'Creative Studio',
    category: 'Painting & Custom Art',
    location: 'Jaipur',
    rating: '4.9',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700'
  },
  {
    name: 'Artistry by Design',
    category: 'Professional Photography',
    location: 'Jaipur',
    rating: '4.8',
    image: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e?w=700'
  },
  {
    name: 'The Henna Artist',
    category: 'Mehendi Art',
    location: 'Jaipur',
    rating: '5.0',
    image: 'https://images.unsplash.com/photo-1604608672516-1f5a4c1a6f6a?w=700'
  }
];

export default function Home() {
  return (
    <div className="min-h-screen bg-[#F7F3ED] text-[#292621]">

      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 md:px-16 py-6 bg-[#F7F3ED]">
        <Link to="/" className="text-3xl font-serif font-bold tracking-tight">
          kalakaar<span className="text-[#A46A4E]">.</span>
        </Link>

        <div className="hidden md:flex gap-9 text-sm">
          <Link to="/">Home</Link>
          <Link to="/explore">Explore Artists</Link>
          <Link to="/categories">Categories</Link>
          <Link to="/seller/register">Become a Seller</Link>
        </div>

        <div className="flex gap-3 items-center">
          <Link to="/login" className="text-sm font-medium">
            Login
          </Link>
          <Link
            to="/register"
            className="bg-[#292621] text-white px-5 py-3 rounded-full text-sm"
          >
            Join Kalakaar
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="px-6 md:px-16 pt-16 pb-20">
        <div className="max-w-4xl mx-auto text-center">

          <p className="text-[#A46A4E] uppercase tracking-[0.25em] text-xs mb-6">
            A marketplace for creativity
          </p>

          <h1 className="font-serif text-5xl md:text-7xl leading-tight">
            Find the talent.
            <br />
            <span className="italic text-[#A46A4E]">
              Celebrate the art.
            </span>
          </h1>

          <p className="mt-7 text-gray-600 max-w-xl mx-auto leading-7">
            From intricate mehendi to custom paintings,
            discover talented artists and professionals
            around you. Your next favourite artist is here.
          </p>

          {/* Search */}
          <div className="mt-10 max-w-3xl mx-auto bg-white p-3 rounded-2xl shadow-sm flex flex-col md:flex-row gap-3">

            <div className="flex items-center gap-3 px-4 flex-1">
              <Search className="text-[#A46A4E]" size={20} />
              <input
                placeholder="What are you looking for?"
                className="w-full outline-none py-3 text-sm"
              />
            </div>

            <div className="flex items-center gap-3 px-4 flex-1 border-t md:border-t-0 md:border-l border-gray-200">
              <MapPin className="text-[#A46A4E]" size={20} />
              <input
                placeholder="Enter your city or PIN code"
                className="w-full outline-none py-3 text-sm"
              />
            </div>

            <Link
              to="/explore"
              className="bg-[#A46A4E] text-white px-8 py-4 rounded-xl text-sm text-center"
            >
              Discover Artists
            </Link>
          </div>

          <p className="text-xs text-gray-400 mt-5">
            Discover local talent. Connect directly. Book confidently.
          </p>
        </div>
      </section>

      {/* Categories */}
      <section className="px-6 md:px-16 py-16 bg-white">
        <div className="flex justify-between items-end mb-10">
          <div>
            <p className="text-[#A46A4E] text-xs tracking-widest uppercase">
              Explore
            </p>
            <h2 className="font-serif text-4xl mt-2">
              Find your kind of art.
            </h2>
          </div>
          <Link to="/categories" className="hidden md:flex gap-2 text-sm">
            All categories <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link
                to="/explore"
                key={category.name}
                className="border border-[#EAE3D9] rounded-2xl p-7 hover:bg-[#F7F3ED] transition"
              >
                <Icon size={27} className="text-[#A46A4E] mb-6" />
                <h3 className="font-medium text-sm">
                  {category.name}
                </h3>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured artists */}
      <section className="px-6 md:px-16 py-20">
        <div className="mb-10">
          <p className="text-[#A46A4E] uppercase tracking-widest text-xs">
            Handpicked for you
          </p>
          <h2 className="font-serif text-4xl mt-2">
            Meet the creators.
          </h2>
          <p className="text-gray-500 mt-3 text-sm">
            Explore talented professionals and their work.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">
          {artists.map((artist) => (
            <div key={artist.name} className="group">
              <div className="overflow-hidden rounded-2xl aspect-[4/3] bg-[#EAE3D9]">
                <img
                  src={artist.image}
                  alt={artist.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="flex justify-between mt-4">
                <div>
                  <h3 className="font-medium">{artist.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {artist.category}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    {artist.location}
                  </p>
                </div>
                <span className="text-sm">★ {artist.rating}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Seller CTA */}
      <section className="mx-6 md:mx-16 mb-20 rounded-3xl bg-[#292621] text-white p-10 md:p-16">
        <p className="text-[#D8BFA4] uppercase tracking-widest text-xs">
          For the creators
        </p>
        <h2 className="font-serif text-4xl md:text-5xl mt-5 max-w-xl">
          Your talent deserves to be discovered.
        </h2>
        <p className="text-gray-300 mt-5 max-w-lg leading-7">
          Create your professional profile, showcase your portfolio
          and connect with customers looking for your skills.
        </p>
        <Link
          to="/seller/register"
          className="inline-flex items-center gap-3 bg-[#A46A4E] px-7 py-4 rounded-xl mt-8 text-sm"
        >
          Start your artist journey <ArrowRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="px-6 md:px-16 py-10 border-t border-[#E5DDD2]">
        <div className="flex flex-col md:flex-row justify-between gap-5">
          <h2 className="font-serif text-2xl font-bold">
            kalakaar<span className="text-[#A46A4E]">.</span>
          </h2>
          <p className="text-xs text-gray-500">
            Discover Talent. Book Creativity.
          </p>
          <p className="text-xs text-gray-500">
            © 2026 Kalakaar. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
}
