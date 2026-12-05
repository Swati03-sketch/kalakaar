import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { artists } from '../../data/artists';
import useAuth from '../../context/useAuth';
import { saveBooking } from '../../data/bookings';

function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function BookingPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const artist = artists.find(item => item.id === id);
  const [submitted, setSubmitted] = useState(false);

  if (!artist) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F3ED] px-6 text-center">
        <h1 className="font-serif text-3xl">Artist not found</h1>
        <Link to="/explore" className="mt-6 text-sm font-medium text-[#A46A4E] hover:underline">
          Browse artists
        </Link>
      </main>
    );
  }

  function handleSubmit(event) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    saveBooking({
      customerName: String(formData.get('name')).trim(),
      customerPhone: String(formData.get('phone')).trim(),
      customerEmail: String(formData.get('email')).trim().toLowerCase(),
      address: String(formData.get('address')).trim(),
      city: String(formData.get('city')).trim(),
      postalCode: String(formData.get('postalCode')).trim(),
      bookingDate: String(formData.get('bookingDate')),
      notes: String(formData.get('notes')).trim(),
      artistId: artist.id,
      artistName: artist.name,
      workTitle: artist.workTitle,
      price: artist.price,
      status: 'requested'
    });
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-[#F7F3ED] px-6 py-6 text-[#292621] md:px-16">
      <header className="mx-auto flex max-w-6xl items-center justify-between">
        <Link to="/" className="font-serif text-3xl font-bold">
          kalakaar<span className="text-[#A46A4E]">.</span>
        </Link>
        <Link to={`/artist/${artist.id}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#A46A4E]">
          <ArrowLeft size={16} />
          Back to artist
        </Link>
      </header>

      <section className="mx-auto grid max-w-6xl gap-8 py-10 lg:grid-cols-[0.7fr_1.3fr]">
        <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
          <img src={artist.image} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
          <p className="mt-5 text-xs uppercase tracking-[0.2em] text-[#A46A4E]">{artist.category}</p>
          <h1 className="mt-2 font-serif text-2xl">{artist.name}</h1>
          <p className="mt-1 text-sm text-gray-500">{artist.workTitle}</p>
          <div className="mt-5 flex justify-between border-t border-[#EAE3D9] pt-4 text-sm">
            <span className="text-gray-500">Starting price</span>
            <span className="font-semibold">₹{artist.price.toLocaleString('en-IN')}</span>
          </div>
        </aside>

        <div className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#A46A4E]">Booking request</p>
          <h2 className="mt-2 font-serif text-3xl">Tell us about your booking</h2>
          <p className="mt-2 text-sm leading-6 text-gray-500">
            Share your contact details, address, and preferred date with {artist.name}.
          </p>

          {submitted ? (
            <div role="status" className="mt-7 rounded-xl border border-[#EAE3D9] bg-[#F7F3ED] p-5">
              <h3 className="font-medium">Your booking request is ready</h3>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                Your request is saved in this browser for this demo. It has not been sent to the artist yet.
              </p>
              <Link
                to={user ? '/profile' : '/login'}
                className="mt-4 inline-block text-sm font-medium text-[#A46A4E] hover:underline"
              >
                {user ? 'View my profile' : 'Log in to view your bookings'}
              </Link>
              <Link to={`/artist/${artist.id}`} className="mt-4 inline-block text-sm font-medium text-[#A46A4E] hover:underline">
                Return to artist
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-medium" htmlFor="customer-name">
                  Full name
                  <input id="customer-name" name="name" type="text" autoComplete="name" defaultValue={user?.name ?? ''} required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none focus:border-[#A46A4E]" />
                </label>
                <label className="text-sm font-medium" htmlFor="customer-phone">
                  Phone number
                  <input id="customer-phone" name="phone" type="tel" autoComplete="tel" required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none focus:border-[#A46A4E]" />
                </label>
              </div>

              <label className="block text-sm font-medium" htmlFor="customer-email">
                Email address
                <input id="customer-email" name="email" type="email" autoComplete="email" defaultValue={user?.email ?? ''} required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none focus:border-[#A46A4E]" />
              </label>

              <label className="block text-sm font-medium" htmlFor="customer-address">
                Street address
                <input id="customer-address" name="address" type="text" autoComplete="street-address" required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none focus:border-[#A46A4E]" />
              </label>

              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-medium" htmlFor="customer-city">
                  City
                  <input id="customer-city" name="city" type="text" autoComplete="address-level2" required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none focus:border-[#A46A4E]" />
                </label>
                <label className="text-sm font-medium" htmlFor="customer-postal-code">
                  PIN code
                  <input id="customer-postal-code" name="postalCode" type="text" inputMode="numeric" autoComplete="postal-code" required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none focus:border-[#A46A4E]" />
                </label>
              </div>

              <label className="block text-sm font-medium" htmlFor="booking-date">
                Preferred booking date
                <input id="booking-date" name="bookingDate" type="date" min={getTodayDate()} required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none focus:border-[#A46A4E]" />
              </label>

              <label className="block text-sm font-medium" htmlFor="booking-notes">
                Tell the artist about your idea <span className="font-normal text-gray-500">(optional)</span>
                <textarea id="booking-notes" name="notes" rows="4" className="mt-2 w-full resize-y rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal outline-none focus:border-[#A46A4E]" />
              </label>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <Link to={`/artist/${artist.id}`} className="rounded-xl border border-[#D8CFC3] px-6 py-3.5 text-center text-sm font-medium hover:bg-[#F7F3ED]">
                  Cancel
                </Link>
                <button type="submit" className="flex-1 rounded-xl bg-[#A46A4E] px-6 py-3.5 text-sm font-medium text-white hover:bg-[#8E573D]">
                  Submit booking request
                </button>
              </div>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
