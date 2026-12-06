import { useState } from 'react';
import { Bell, CalendarDays, CheckCircle2, Clock3, Palette } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import Navbar from '../../components/marketplace/Navbar';
import useAuth from '../../context/useAuth';
import {
  ensureDemoBookingsForArtist,
  getBookingsForArtist,
  updateBookingStatus
} from '../../data/bookings';

function formatPrice(price) {
  return `₹${price.toLocaleString('en-IN')}`;
}

function BookingCard({ booking, defaultPrice, actionLabel, onAction }) {
  return (
    <article className="rounded-2xl border border-[#EAE3D9] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl">{booking.customerName}</h3>
        </div>
        <span className="rounded-full bg-[#F7F3ED] px-3 py-1 text-xs font-medium capitalize text-[#8E573D]">
          {booking.status}
        </span>
      </div>

      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-gray-500">Location</dt>
          <dd className="mt-1 font-medium">{booking.city}</dd>
        </div>
        <div>
          <dt className="text-gray-500">Price</dt>
          <dd className="mt-1 font-medium">{formatPrice(booking.price ?? defaultPrice)}</dd>
        </div>
      </dl>

      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-xl border border-[#A46A4E] px-4 py-2.5 text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A46A4E]"
        >
          {actionLabel}
        </button>
      )}
    </article>
  );
}

function DashboardSection({
  title,
  icon: Icon,
  bookings,
  emptyMessage,
  defaultPrice,
  actionLabel,
  onAction
}) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 font-serif text-2xl">
          <Icon size={20} className="text-[#A46A4E]" />
          {title}
        </h2>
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
              defaultPrice={defaultPrice}
              actionLabel={actionLabel}
              onAction={() => onAction(booking.id)}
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

export default function ArtistDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState(() => (
    user?.audience === 'artist' ? ensureDemoBookingsForArtist(user) : []
  ));

  if (!user) {
    return <Navigate to="/seller/login" replace />;
  }
  if (user.audience !== 'artist') {
    return <Navigate to="/profile" replace />;
  }

  const requests = bookings.filter(booking => booking.status === 'requested');
  const confirmed = bookings.filter(booking => booking.status === 'confirmed');
  const completed = bookings.filter(booking => booking.status === 'completed');
  const notifications = [...bookings]
    .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt));

  function changeBookingStatus(id, status) {
    updateBookingStatus(id, status);
    setBookings(getBookingsForArtist(user));
  }

  return (
    <main className="min-h-screen bg-[#F7F3ED] text-[#292621]">
      <Navbar />
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 md:px-12 md:py-14">
        <section className="rounded-3xl bg-[#292621] p-7 text-white sm:p-9">
          <p className="text-xs uppercase tracking-[0.2em] text-[#D8BFA4]">Artist workspace</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
            <div>
              <h1 className="font-serif text-3xl md:text-4xl">Welcome back, {user.name}</h1>
              <p className="mt-2 text-sm text-gray-300">
                Review incoming booking requests and keep your work up to date.
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            { label: 'New requests', count: requests.length, icon: Clock3 },
            { label: 'Confirmed', count: confirmed.length, icon: CalendarDays },
            { label: 'Completed work', count: completed.length, icon: CheckCircle2 }
          ].map(({ label, count, icon: Icon }) => (
            <article key={label} className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{label}</p>
                <Icon size={19} className="text-[#A46A4E]" />
              </div>
              <p className="mt-3 font-serif text-3xl">{count}</p>
            </article>
          ))}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
          <h2 className="flex items-center gap-2 font-serif text-2xl">
            <Bell size={20} className="text-[#A46A4E]" />
            Notifications
          </h2>
          {notifications.length ? (
            <ul className="mt-5 divide-y divide-[#EAE3D9]">
              {notifications.map(booking => (
                <li key={booking.id} className="flex items-start gap-3 py-4 first:pt-0 last:pb-0">
                  <span className="mt-1 rounded-full bg-[#F7F3ED] p-2 text-[#A46A4E]">
                    {booking.status === 'completed' ? <CheckCircle2 size={16} /> : <Palette size={16} />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">
                      {booking.status === 'requested' && `New booking request from ${booking.customerName}`}
                      {booking.status === 'confirmed' && `Booking confirmed for ${booking.customerName}`}
                      {booking.status === 'completed' && `Completed work for ${booking.customerName}`}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {booking.city} · {formatPrice(booking.price ?? user.artistPrice ?? 2500)}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs capitalize text-gray-500">{booking.status}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-2xl border border-dashed border-[#D8CFC3] px-5 py-8 text-center text-sm text-gray-500">
              Notifications for your bookings will appear here.
            </p>
          )}
        </section>

        <DashboardSection
          title="Booking requests"
          icon={Clock3}
          bookings={requests}
          emptyMessage="No new booking requests yet."
          defaultPrice={user.artistPrice ?? 2500}
          actionLabel="Confirm booking"
          onAction={id => changeBookingStatus(id, 'confirmed')}
        />
        <DashboardSection
          title="Confirmed bookings"
          icon={CalendarDays}
          bookings={confirmed}
          emptyMessage="Confirmed bookings will appear here."
          defaultPrice={user.artistPrice ?? 2500}
          actionLabel="Mark work complete"
          onAction={id => changeBookingStatus(id, 'completed')}
        />
        <DashboardSection
          title="Completed work"
          icon={CheckCircle2}
          bookings={completed}
          emptyMessage="Your completed work will appear here."
          defaultPrice={user.artistPrice ?? 2500}
        />
      </div>
    </main>
  );
}
