
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search, MapPin, ArrowRight, Palette,
  Camera, Music2, Sparkles, PenTool
} from 'lucide-react';
import Navbar from '../../components/marketplace/Navbar';
import { getArtists, getCategories } from '../../api/marketplace';

const categoryIcons = [
  { match: /henna|mehendi/i, icon: Sparkles },
  { match: /tattoo|ink/i, icon: PenTool },
  { match: /paint|canvas|sketch/i, icon: Palette },
  { match: /photo/i, icon: Camera },
  { match: /music|dj/i, icon: Music2 }
];

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [artists, setArtists] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getCategories(), getArtists({ page: 1, limit: 3, sort: 'popular' })])
      .then(([categoryData, artistData]) => {
        if (!active) return;
        setCategories(categoryData);
        setArtists(artistData.artists);
      })
      .catch(loadError => {
        if (active) setError(loadError.message || 'Unable to load marketplace data.');
      });
    return () => { active = false; };
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F3ED] text-[#292621]">
      <Navbar />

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
            const Icon = categoryIcons.find(item => item.match.test(category.name))?.icon || Palette;
            return (
              <Link
                to={`/explore?category=${encodeURIComponent(category.id)}`}
                key={category.id}
                className="border border-[#EAE3D9] rounded-2xl p-7 hover:bg-[#F7F3ED] transition"
              >
                <Icon size={27} className="text-[#A46A4E] mb-6" />
                <h3 className="font-medium text-sm">{category.name}</h3>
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

        {error && <p role="alert" className="mb-5 text-sm text-red-700">{error}</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-7">
          {artists.slice(0, 3).map((artist) => (
            <Link
              to={`/artist/${artist.id}`}
              key={artist.id}
              aria-label={`View ${artist.name} and their work`}
              className="group block"
            >
              <div className="overflow-hidden rounded-2xl aspect-[4/3] bg-[#EAE3D9]">
                <img
                  src={artist.image}
                  alt={`${artist.workTitle} by ${artist.name}`}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="flex justify-between mt-4">
                <div>
                  <h3 className="font-medium">{artist.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {artist.speciality}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    {artist.location}
                  </p>
                </div>
                <span className="text-sm">★ {artist.rating}</span>
              </div>
            </Link>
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
