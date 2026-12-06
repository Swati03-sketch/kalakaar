import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Star } from 'lucide-react';
import { getArtist } from '../../api/marketplace';

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString('en-IN')}`;
}

export default function ArtistDetails() {
  const { id } = useParams();
  const [artist, setArtist] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getArtist(id)
      .then(result => { if (active) setArtist(result); })
      .catch(loadError => { if (active) setError(loadError.message || 'Unable to load artist details.'); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [id]);

  if (isLoading) {
    return <main className="flex min-h-screen items-center justify-center bg-[#F7F3ED] text-sm text-gray-500">Loading artist...</main>;
  }
  if (error || !artist) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F3ED] px-6 text-center">
        <h1 className="font-serif text-3xl">{error ? 'Unable to load artist' : 'Artist not found'}</h1>
        <p role={error ? 'alert' : undefined} className="mt-3 text-sm text-gray-500">
          {error || 'This artist may no longer be available.'}
        </p>
        <Link to="/explore" className="mt-6 text-sm font-medium text-[#A46A4E] hover:underline">
          Browse artists
        </Link>
      </main>
    );
  }

  const featuredWork = artist.portfolio?.[0];

  return (
    <main className="min-h-screen bg-[#F7F3ED] text-[#292621]">
      <nav className="flex items-center justify-between px-6 py-6 md:px-16">
        <Link to="/" className="font-serif text-3xl font-bold">
          kalakaar<span className="text-[#A46A4E]">.</span>
        </Link>
        <Link to="/explore" className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#A46A4E]">
          <ArrowLeft size={16} />
          Back to artists
        </Link>
      </nav>

      <section className="mx-auto max-w-6xl px-6 pb-16 md:px-16">
        <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="overflow-hidden rounded-3xl bg-[#EAE3D9]">
            {artist.image ? (
              <img src={artist.image} alt={`${artist.workTitle} by ${artist.name}`} className="h-full min-h-80 w-full object-cover" />
            ) : <div className="min-h-80 bg-gradient-to-br from-[#D8BFA4] to-[#A46A4E]" />}
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A46A4E]">{artist.category}</p>
            <h1 className="mt-3 font-serif text-4xl md:text-5xl">{artist.name}</h1>
            <p className="mt-3 text-lg text-gray-600">{artist.speciality}</p>
            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <MapPin size={16} className="text-[#A46A4E]" />
                {artist.location || 'Location not listed'}
              </span>
              <span className="flex items-center gap-1.5">
                <Star size={16} className="fill-[#A46A4E] text-[#A46A4E]" />
                {artist.rating} rating
              </span>
            </div>
            <p className="mt-7 leading-7 text-gray-600">{artist.description}</p>
          </div>
        </div>

        <section className="mt-12 rounded-3xl bg-white p-6 md:p-9">
          <h2 className="font-serif text-3xl">Services</h2>
          {artist.services?.length ? (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {artist.services.map(service => (
                <article key={service.id} className="rounded-2xl border border-[#EAE3D9] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="font-serif text-xl">{service.name}</h3>
                    <span className="font-semibold">{formatPrice(service.price)}</span>
                  </div>
                  {service.description && <p className="mt-3 text-sm leading-6 text-gray-600">{service.description}</p>}
                  <Link
                    to={`/artist/${artist.id}/book?serviceId=${encodeURIComponent(service.id)}`}
                    className="mt-5 inline-block rounded-xl bg-[#A46A4E] px-5 py-3 text-sm font-medium text-white hover:bg-[#8E573D]"
                  >
                    Book this service
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-500">This artist has not listed any bookable services yet.</p>
          )}
        </section>

        <section className="mt-8 rounded-3xl bg-white p-6 md:p-9">
          <h2 className="font-serif text-3xl">Portfolio</h2>
          {artist.portfolio?.length ? (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {artist.portfolio.map(work => (
                <article key={work.id} className="overflow-hidden rounded-2xl border border-[#EAE3D9]">
                  <img src={work.image} alt={work.caption} className="aspect-[4/3] w-full object-cover" />
                  <div className="flex items-center justify-between gap-3 p-4">
                    <h3 className="font-medium">{work.caption}</h3>
                    {work.price && <span className="shrink-0 text-sm font-semibold">{formatPrice(work.price)}</span>}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-gray-500">
              {featuredWork?.caption || 'This artist has not added portfolio work yet.'}
            </p>
          )}
        </section>
      </section>
    </main>
  );
}
