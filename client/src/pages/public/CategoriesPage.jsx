import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../../components/marketplace/Navbar';
import { getCategories } from '../../api/marketplace';

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getCategories()
      .then(result => { if (active) setCategories(result); })
      .catch(loadError => { if (active) setError(loadError.message || 'Unable to load categories.'); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <main className="min-h-screen bg-[#F7F3ED] text-[#292621]">
      <Navbar />
      <section className="mx-auto max-w-6xl px-5 py-12 md:px-12">
        <p className="text-xs uppercase tracking-[0.2em] text-[#A46A4E]">Browse by interest</p>
        <h1 className="mt-3 font-serif text-4xl md:text-5xl">Art categories</h1>
        {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {isLoading ? (
          <p className="mt-8 text-sm text-gray-500">Loading categories...</p>
        ) : categories.length ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map(category => (
              <Link
                key={category.id}
                to={`/explore?category=${encodeURIComponent(category.id)}`}
                className="rounded-2xl border border-[#EAE3D9] bg-white p-6 transition hover:border-[#A46A4E] hover:shadow-sm"
              >
                <h2 className="font-serif text-2xl">{category.name}</h2>
                {category.description && <p className="mt-2 text-sm leading-6 text-gray-500">{category.description}</p>}
                <span className="mt-5 inline-block text-sm font-medium text-[#A46A4E]">Explore artists</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl bg-white p-8 text-sm text-gray-500">No active categories are available right now.</p>
        )}
      </section>
    </main>
  );
}
