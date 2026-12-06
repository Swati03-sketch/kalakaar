import { Link } from 'react-router-dom';
import { MapPin, Star } from 'lucide-react';

export default function ArtistCard({ artist }) {
  return (
    <Link
      to={`/artist/${artist.id}`}
      className="group block overflow-hidden rounded-2xl bg-white"
    >
      <div className="aspect-[4/3] overflow-hidden bg-[#EAE3D9]">
        {artist.image ? (
          <img
            src={artist.image}
            alt={artist.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : <div className="h-full bg-gradient-to-br from-[#D8BFA4] to-[#A46A4E]" />}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-medium">{artist.name}</h3>
            <p className="mt-1 text-sm text-gray-500">{artist.speciality}</p>
          </div>
          <span className="flex shrink-0 items-center gap-1 text-sm">
            <Star size={15} className="fill-[#A46A4E] text-[#A46A4E]" />
            {artist.rating}
          </span>
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span className="flex items-center gap-1 text-gray-500">
            <MapPin size={15} />
            {artist.location}
          </span>
          <span className="font-medium">From ₹{Number(artist.price).toLocaleString('en-IN')}</span>
        </div>
      </div>
    </Link>
  );
}
