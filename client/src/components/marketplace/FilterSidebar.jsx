const categories = [
  'All',
  'Mehendi',
  'Painting',
  'Tattoo',
  'Sketching',
  'Photography',
  'DJ & Music'
];

export default function FilterSidebar({
  category,
  setCategory,
  maxPrice,
  setMaxPrice,
  minRating,
  setMinRating,
  resetFilters
}) {
  return (
    <aside className="rounded-2xl bg-white p-5">
      <div className="flex items-center justify-between">
        <h2 className="font-medium">Filters</h2>
        <button
          type="button"
          onClick={resetFilters}
          className="text-sm text-[#A46A4E] hover:underline"
        >
          Clear all
        </button>
      </div>

      <label className="mt-6 block text-sm font-medium" htmlFor="artist-category">
        Category
      </label>
      <select
        id="artist-category"
        value={category}
        onChange={event => setCategory(event.target.value)}
        className="mt-2 w-full rounded-xl border border-[#EAE3D9] bg-white px-3 py-2.5 text-sm"
      >
        {categories.map(option => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>

      <div className="mt-6">
        <label className="flex justify-between text-sm font-medium" htmlFor="max-price">
          Maximum price
          <span className="font-normal text-gray-500">₹{maxPrice.toLocaleString('en-IN')}</span>
        </label>
        <input
          id="max-price"
          type="range"
          min="0"
          max="10000"
          step="500"
          value={maxPrice}
          onChange={event => setMaxPrice(Number(event.target.value))}
          className="mt-3 w-full accent-[#A46A4E]"
        />
      </div>

      <label className="mt-6 block text-sm font-medium" htmlFor="minimum-rating">
        Minimum rating
      </label>
      <select
        id="minimum-rating"
        value={minRating}
        onChange={event => setMinRating(Number(event.target.value))}
        className="mt-2 w-full rounded-xl border border-[#EAE3D9] bg-white px-3 py-2.5 text-sm"
      >
        <option value="0">Any rating</option>
        <option value="4">4+ stars</option>
        <option value="4.5">4.5+ stars</option>
      </select>
    </aside>
  );
}
