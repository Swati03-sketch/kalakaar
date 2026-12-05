import { MapPin, Search } from 'lucide-react';

export default function SearchBar({ search, setSearch, location, setLocation }) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl bg-white p-3 shadow-sm md:flex-row">
      <label className="flex flex-1 items-center gap-3 px-4">
        <Search size={20} className="shrink-0 text-[#A46A4E]" />
        <input
          type="search"
          value={search}
          onChange={event => setSearch(event.target.value)}
          placeholder="Artist, style, or service"
          aria-label="Search artists"
          className="w-full py-3 text-sm outline-none"
        />
      </label>
      <label className="flex flex-1 items-center gap-3 border-t border-gray-200 px-4 md:border-l md:border-t-0">
        <MapPin size={20} className="shrink-0 text-[#A46A4E]" />
        <input
          type="search"
          value={location}
          onChange={event => setLocation(event.target.value)}
          placeholder="City or PIN code"
          aria-label="Filter by location"
          className="w-full py-3 text-sm outline-none"
        />
      </label>
    </div>
  );
}
