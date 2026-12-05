
import { useMemo, useState } from 'react';
import { SlidersHorizontal, ArrowUpDown } from 'lucide-react';

import ArtistCard from '../../components/marketplace/ArtistCard';
import SearchBar from '../../components/marketplace/SearchBar';
import FilterSidebar from '../../components/marketplace/FilterSidebar';
import Navbar from '../../components/marketplace/Navbar';
import { artists } from '../../data/artists';

export default function Explore() {
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState(10000);
  const [minRating, setMinRating] = useState(0);
  const [sort, setSort] = useState('recommended');

  const resetFilters = () => {
    setSearch('');
    setLocation('');
    setCategory('All');
    setMaxPrice(10000);
    setMinRating(0);
    setSort('recommended');
  };

  const filteredArtists = useMemo(() => {
    let result = artists.filter(artist => {
      const matchesSearch =
        `${artist.name} ${artist.speciality} ${artist.category}`
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesLocation =
        !location ||
        artist.location.toLowerCase().includes(location.toLowerCase());

      const matchesCategory =
        category === 'All' || artist.category === category;

      const matchesPrice = artist.price <= maxPrice;
      const matchesRating = artist.rating >= minRating;

      return (
        matchesSearch &&
        matchesLocation &&
        matchesCategory &&
        matchesPrice &&
        matchesRating
      );
    });

    if (sort === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    }

    if (sort === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    }

    if (sort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [search, location, category, maxPrice, minRating, sort]);

  return (
    <div className="min-h-screen bg-[#F7F3ED] text-[#292621]">
      <Navbar />

      {/* Page heading */}
      <section className="px-6 md:px-16 pt-10 pb-12">
        <p className="text-[#A46A4E] text-xs uppercase tracking-[0.2em]">
          Discover local talent
        </p>

        <h1 className="font-serif text-4xl md:text-6xl mt-4">
          Explore Artists.
        </h1>

        <p className="text-gray-500 mt-4 max-w-xl text-sm leading-6">
          Find talented artists and professionals around you.
          Explore their work, compare services and find the right
          person for your next idea.
        </p>

        <div className="mt-9">
          <SearchBar
            search={search}
            setSearch={setSearch}
            location={location}
            setLocation={setLocation}
          />
        </div>
      </section>

      {/* Main content */}
      <section className="px-6 md:px-16 pb-20">

        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-7">
          <div>
            <h2 className="font-serif text-2xl">
              Artists near you
            </h2>

            <p className="text-sm text-gray-500 mt-1">
              {filteredArtists.length} professionals found
            </p>
          </div>

          <div className="flex items-center gap-2">
            <ArrowUpDown size={16} className="text-[#A46A4E]" />

            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className="bg-white border border-[#EAE3D9] rounded-xl px-4 py-3 text-sm outline-none"
            >
              <option value="recommended">Recommended</option>
              <option value="rating">Highest rated</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[250px_1fr] gap-8">

          <div>
            <div className="flex items-center gap-2 mb-4 lg:hidden">
              <SlidersHorizontal size={18} />
              <span className="font-medium text-sm">Filters</span>
            </div>

            <FilterSidebar
              category={category}
              setCategory={setCategory}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
              minRating={minRating}
              setMinRating={setMinRating}
              resetFilters={resetFilters}
            />
          </div>

          <div>
            {filteredArtists.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredArtists.map(artist => (
                  <ArtistCard
                    key={artist.id}
                    artist={artist}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center">
                <h3 className="font-serif text-2xl">
                  No artists found
                </h3>

                <p className="text-gray-500 text-sm mt-3">
                  Try changing your search or filters.
                </p>

                <button
                  onClick={resetFilters}
                  className="mt-6 bg-[#A46A4E] text-white px-6 py-3 rounded-xl text-sm"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>

        </div>
      </section>

      <footer className="border-t border-[#E5DDD2] px-6 md:px-16 py-8 flex justify-between">
        <span className="font-serif text-xl font-bold">kalakaar.</span>
        <span className="text-xs text-gray-500">
          Discover Talent. Book Creativity.
        </span>
      </footer>

    </div>
  );
}
