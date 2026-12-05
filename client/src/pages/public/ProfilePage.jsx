import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import Navbar from '../../components/marketplace/Navbar';
import { getBookingsForUser, updateBookingStatus } from '../../data/bookings';
import useAuth from '../../context/useAuth';

function BookingCard({ booking, status, onConfirm }) {
  const bookingDate = new Date(`${booking.bookingDate}T12:00:00`).toLocaleDateString(
    undefined,
    { year: 'numeric', month: 'long', day: 'numeric' }
  );

  return (
    <article className="rounded-2xl border border-[#EAE3D9] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl">{booking.artistName}</h3>
          <p className="mt-1 text-sm text-gray-500">{booking.workTitle}</p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            status === 'confirmed'
              ? 'bg-green-50 text-green-700'
              : 'bg-[#F7F3ED] text-[#8E573D]'
          }`}
        >
          {status === 'confirmed' ? 'Confirmed' : 'Request sent'}
        </span>
      </div>
      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-gray-500">Preferred date</dt>
          <dd className="mt-1 font-medium">{bookingDate}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Location</dt>
          <dd className="mt-1 font-medium">
            {booking.address}, {booking.city} {booking.postalCode}
          </dd>
        </div>
        <div>
          <dt className="text-gray-500">Contact number</dt>
          <dd className="mt-1 font-medium">{booking.customerPhone}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Booking reference</dt>
          <dd className="mt-1 font-medium">{booking.id.slice(0, 8).toUpperCase()}</dd>
        </div>
      </dl>
      {booking.notes && (
        <p className="mt-4 border-t border-[#EAE3D9] pt-4 text-sm leading-6 text-gray-600">
          {booking.notes}
        </p>
      )}
      {status !== 'confirmed' && onConfirm && (
        <button
          type="button"
          onClick={onConfirm}
          className="mt-5 rounded-xl border border-[#A46A4E] px-4 py-2.5 text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white"
        >
          Simulate artist confirmation
        </button>
      )}
    </article>
  );
}

function BookingSection({ title, emptyMessage, bookings, status, onConfirm }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="font-serif text-2xl">{title}</h2>
        <span className="rounded-full bg-[#F7F3ED] px-3 py-1 text-sm text-gray-600">
          {bookings.length}
        </span>
      </div>
      {bookings.length ? (
        <div className="space-y-4">
          {bookings.map(booking => (
            <BookingCard
              key={booking.id}
              booking={booking}
              status={status}
              onConfirm={onConfirm ? () => onConfirm(booking.id) : undefined}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-[#D8CFC3] px-5 py-8 text-center text-sm text-gray-500">
          {emptyMessage}
        </p>
      )}
    </section>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(() => (
    user ? getBookingsForUser(user.email) : []
  ));

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const confirmedBookings = bookings.filter(booking => booking.status === 'confirmed');
  const sentBookings = bookings.filter(booking => booking.status !== 'confirmed');

  function confirmBooking(id) {
    updateBookingStatus(id, 'confirmed');
    setBookings(getBookingsForUser(user.email));
  }

  return (
    <main className="min-h-screen bg-[#F7F3ED] text-[#292621]">
      <Navbar />
      <div className="mx-auto max-w-6xl px-5 py-10 md:px-12 md:py-14">
        <section className="mb-8 flex flex-col gap-6 rounded-3xl bg-[#292621] p-7 text-white sm:flex-row sm:items-center sm:p-9">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#D8BFA4] font-serif text-2xl font-bold text-[#292621]">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D8BFA4]">Your profile</p>
            <h1 className="mt-2 font-serif text-3xl">{user.name}</h1>
            <p className="mt-1 text-sm text-gray-300">{user.email}</p>
          </div>
          <div className="sm:ml-auto sm:text-right">
            <p className="text-3xl font-semibold">{bookings.length}</p>
            <p className="text-sm text-gray-300">total bookings</p>
          </div>
        </section>

        <div className="space-y-6">
          <BookingSection
            title="Booking requests"
            emptyMessage="You haven't sent any booking requests yet."
            bookings={sentBookings}
            status="requested"
            onConfirm={confirmBooking}
          />
          <BookingSection
            title="Confirmed bookings"
            emptyMessage="Confirmed bookings will appear here once an artist accepts your request."
            bookings={confirmedBookings}
            status="confirmed"
          />
        </div>
      </div>
    </main>
  );
}
