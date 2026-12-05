import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Star } from 'lucide-react';
import { artists } from '../../data/artists';

export default function ArtistDetails() {
  const { id } = useParams();
  const artist = artists.find(item => item.id === id);

  if (!artist) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F3ED] px-6 text-center">
        <h1 className="font-serif text-3xl">Artist not found</h1>
        <p className="mt-3 text-sm text-gray-500">This artist may no longer be available.</p>
        <Link to="/explore" className="mt-6 text-sm font-medium text-[#A46A4E] hover:underline">
          Browse artists
        </Link>
      </main>
    );
  }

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
            <img src={artist.image} alt={`${artist.workTitle} by ${artist.name}`} className="h-full min-h-80 w-full object-cover" />
          </div>

          <div className="flex flex-col justify-center">
            <p className="text-xs uppercase tracking-[0.2em] text-[#A46A4E]">{artist.category}</p>
            <h1 className="mt-3 font-serif text-4xl md:text-5xl">{artist.name}</h1>
            <p className="mt-3 text-lg text-gray-600">{artist.speciality}</p>
            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-gray-600">
              <span className="flex items-center gap-1.5">
                <MapPin size={16} className="text-[#A46A4E]" />
                {artist.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Star size={16} className="fill-[#A46A4E] text-[#A46A4E]" />
                {artist.rating} rating
              </span>
            </div>
            <p className="mt-7 leading-7 text-gray-600">{artist.description}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to={`/artist/${artist.id}/book`}
                className="rounded-xl bg-[#A46A4E] px-6 py-3.5 text-center text-sm font-medium text-white hover:bg-[#8E573D]"
              >
                Book this artist
              </Link>
              <Link
                to="/explore"
                className="rounded-xl border border-[#D8CFC3] px-6 py-3.5 text-center text-sm font-medium hover:bg-white"
              >
                Cancel
              </Link>
            </div>
          </div>
        </div>

        <section className="mt-12 rounded-3xl bg-white p-6 md:p-9">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#A46A4E]">Featured work</p>
              <h2 className="mt-2 font-serif text-3xl">{artist.workTitle}</h2>
            </div>
            <p className="text-sm text-gray-500">Starting at <span className="font-semibold text-[#292621]">₹{artist.price.toLocaleString('en-IN')}</span></p>
          </div>
          <p className="mt-4 max-w-3xl leading-7 text-gray-600">{artist.workDescription}</p>
        </section>
      </section>
    </main>
  );
}
