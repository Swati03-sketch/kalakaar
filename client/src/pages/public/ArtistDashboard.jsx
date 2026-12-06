import { useEffect, useState } from 'react';
import { Bell, CalendarDays, CheckCircle2, Clock3, Palette } from 'lucide-react';
import { Link, Navigate } from 'react-router-dom';
import Navbar from '../../components/marketplace/Navbar';
import useAuth from '../../context/useAuth';
import {
  createMyListing,
  getMyListing,
  getMySellerBookings,
  getNotifications,
  markNotificationRead,
  updateMyListing
} from '../../api/seller';
import { getMyProfile, updateBookingStatus, updateMyProfile } from '../../api/customer';

function formatPrice(price) {
  return `₹${Number(price || 0).toLocaleString('en-IN')}`;
}

function BookingCard({ booking, actionLabel, onAction }) {
  return (
    <article className="rounded-2xl border border-[#EAE3D9] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="font-serif text-xl">{booking.customer?.name || 'Customer'}</h3>
          <p className="mt-1 text-sm text-gray-500">{booking.service?.name}</p>
        </div>
        <span className="rounded-full bg-[#F7F3ED] px-3 py-1 text-xs font-medium capitalize text-[#8E573D]">
          {booking.status}
        </span>
      </div>
      <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="text-gray-500">Location</dt><dd className="mt-1 font-medium">{booking.location?.city || 'Not provided'}</dd></div>
        <div><dt className="text-gray-500">Price</dt><dd className="mt-1 font-medium">{formatPrice(booking.price)}</dd></div>
        <div><dt className="text-gray-500">Date</dt><dd className="mt-1 font-medium">{booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString() : 'Not provided'}</dd></div>
        <div><dt className="text-gray-500">Time</dt><dd className="mt-1 font-medium">{booking.timeSlot || 'Not provided'}</dd></div>
      </dl>
      {actionLabel && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 rounded-xl border border-[#A46A4E] px-4 py-2.5 text-sm font-medium text-[#A46A4E] transition-colors hover:bg-[#A46A4E] hover:text-white"
        >
          {actionLabel}
        </button>
      )}
    </article>
  );
}

function DashboardSection({ title, icon: Icon, bookings, emptyMessage, actionLabel, onAction }) {
  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 font-serif text-2xl">
          <Icon size={20} className="text-[#A46A4E]" />
          {title}
        </h2>
        <span className="rounded-full bg-[#F7F3ED] px-3 py-1 text-sm text-gray-600">{bookings.length}</span>
      </div>
      {bookings.length ? (
        <div className="space-y-4">
          {bookings.map(booking => (
            <BookingCard
              key={booking.id}
              booking={booking}
              actionLabel={actionLabel}
              onAction={() => onAction(booking.id)}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-dashed border-[#D8CFC3] px-5 py-8 text-center text-sm text-gray-500">{emptyMessage}</p>
      )}
    </section>
  );
}

function SellerListingForm({ listing, onSaved }) {
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setIsSaving(true);
    const formData = new FormData(event.currentTarget);
    const values = {
      businessName: String(formData.get('businessName')).trim(),
      speciality: String(formData.get('speciality')).trim(),
      bio: String(formData.get('bio')).trim(),
      categories: String(formData.get('categories')).split(',').map(category => category.trim()).filter(Boolean),
      location: { city: String(formData.get('city')).trim() }
    };
    try {
      const saved = listing
        ? await updateMyListing(values)
        : await createMyListing(values);
      onSaved(saved);
      setMessage('Your artist profile was saved.');
    } catch (saveError) {
      setError(saveError.message || 'Unable to save your artist profile.');
    } finally {
      setIsSaving(false);
    }
  }

  const categories = (listing?.categories || []).map(category => typeof category === 'string' ? category : category.name).join(', ');

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
      <h2 className="font-serif text-2xl">Artist profile</h2>
      <p className="mt-2 text-sm text-gray-500">Keep your public business information up to date.</p>
      {(message || error) && <p role={error ? 'alert' : 'status'} className={`mt-4 rounded-xl p-3 text-sm ${error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{error || message}</p>}
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium" htmlFor="seller-business-name">
          Business name
          <input id="seller-business-name" name="businessName" defaultValue={listing?.businessName || ''} required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
        </label>
        <label className="text-sm font-medium" htmlFor="seller-speciality">
          Speciality
          <input id="seller-speciality" name="speciality" defaultValue={listing?.speciality || ''} className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
        </label>
        <label className="text-sm font-medium" htmlFor="seller-categories">
          Categories (comma separated)
          <input id="seller-categories" name="categories" defaultValue={categories} required placeholder="Painting, Illustration" className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
        </label>
        <label className="text-sm font-medium" htmlFor="seller-city">
          City
          <input id="seller-city" name="city" defaultValue={listing?.city || listing?.location?.city || ''} required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
        </label>
        <label className="text-sm font-medium sm:col-span-2" htmlFor="seller-bio">
          About your work
          <textarea id="seller-bio" name="bio" rows="3" defaultValue={listing?.bio || ''} className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
        </label>
        <button type="submit" disabled={isSaving} className="rounded-xl bg-[#A46A4E] px-5 py-3 text-sm font-medium text-white hover:bg-[#8E573D] disabled:opacity-60 sm:col-span-2 sm:justify-self-start">
          {isSaving ? 'Saving...' : listing ? 'Update profile' : 'Create profile'}
        </button>
      </form>
    </section>
  );
}

function AccountProfileForm({ profile, onSaved }) {
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setIsSaving(true);
    const formData = new FormData(event.currentTarget);
    try {
      const saved = await updateMyProfile({
        name: String(formData.get('name')).trim(),
        phone: String(formData.get('phone')).trim(),
        address: String(formData.get('address')).trim()
      });
      onSaved(saved);
      setMessage('Your account details were saved.');
    } catch (saveError) {
      setError(saveError.message || 'Unable to save your account details.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
      <h2 className="font-serif text-2xl">Account details</h2>
      {(message || error) && <p role={error ? 'alert' : 'status'} className={`mt-4 rounded-xl p-3 text-sm ${error ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{error || message}</p>}
      <form onSubmit={handleSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium" htmlFor="seller-account-name">
          Name
          <input id="seller-account-name" name="name" defaultValue={profile?.name || ''} required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
        </label>
        <label className="text-sm font-medium" htmlFor="seller-account-phone">
          Phone
          <input id="seller-account-phone" name="phone" type="tel" defaultValue={profile?.phone || ''} className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
        </label>
        <label className="text-sm font-medium sm:col-span-2" htmlFor="seller-account-address">
          Address
          <input id="seller-account-address" name="address" defaultValue={profile?.address || ''} className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
        </label>
        <button type="submit" disabled={isSaving} className="rounded-xl bg-[#A46A4E] px-5 py-3 text-sm font-medium text-white hover:bg-[#8E573D] disabled:opacity-60 sm:col-span-2 sm:justify-self-start">
          {isSaving ? 'Saving...' : 'Save account details'}
        </button>
      </form>
    </section>
  );
}

export default function ArtistDashboard() {
  const { user, updateProfile } = useAuth();
  const isPendingSeller = user?.status === 'pending';
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [listing, setListing] = useState(null);
  const [accountProfile, setAccountProfile] = useState(user);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      const [listingResult, bookingsResult, notificationsResult, profileResult] = await Promise.allSettled([
        isPendingSeller ? Promise.resolve(null) : getMyListing(),
        isPendingSeller ? Promise.resolve({ bookings: [] }) : getMySellerBookings({ page: 1, limit: 100 }),
        getNotifications({ page: 1, limit: 100 }),
        getMyProfile()
      ]);
      if (!active) return;
      if (listingResult.status === 'fulfilled') setListing(listingResult.value);
      else if (listingResult.reason.status !== 404) setError(listingResult.reason.message || 'Unable to load your artist profile.');
      if (bookingsResult.status === 'fulfilled') setBookings(bookingsResult.value.bookings);
      else setError(bookingsResult.reason.message || 'Unable to load your bookings.');
      if (notificationsResult.status === 'fulfilled') {
        setNotifications(notificationsResult.value.notifications);
        setUnreadCount(notificationsResult.value.unreadCount);
      } else setError(notificationsResult.reason.message || 'Unable to load notifications.');
      if (profileResult.status === 'fulfilled') setAccountProfile(profileResult.value);
      else setError(profileResult.reason.message || 'Unable to load your account details.');
      setIsLoading(false);
    }
    loadDashboard();
    return () => { active = false; };
  }, [isPendingSeller]);

  if (!user) return <Navigate to="/seller/login" replace />;
  if (user.audience !== 'artist') return <Navigate to="/profile" replace />;

  const requests = bookings.filter(booking => booking.status === 'requested');
  const confirmed = bookings.filter(booking => booking.status === 'confirmed');
  const completed = bookings.filter(booking => booking.status === 'completed');

  async function changeBookingStatus(id, status) {
    setError('');
    try {
      const updated = await updateBookingStatus(id, status);
      setBookings(current => current.map(booking => booking.id === id ? { ...booking, ...updated } : booking));
    } catch (statusError) {
      setError(statusError.message || 'Unable to update booking status.');
    }
  }

  async function markAsRead(notificationId) {
    setError('');
    try {
      const updated = await markNotificationRead(notificationId);
      setNotifications(current => current.map(notification => notification.id === notificationId ? updated : notification));
      setUnreadCount(count => Math.max(0, count - 1));
    } catch (readError) {
      setError(readError.message || 'Unable to update notification.');
    }
  }

  return (
    <main className="min-h-screen bg-[#F7F3ED] text-[#292621]">
      <Navbar />
      <div className="mx-auto max-w-6xl space-y-8 px-5 py-10 md:px-12 md:py-14">
        <section className="rounded-3xl bg-[#292621] p-7 text-white sm:p-9">
          <p className="text-xs uppercase tracking-[0.2em] text-[#D8BFA4]">Artist workspace</p>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
            <div>
              <h1 className="font-serif text-3xl md:text-4xl">Welcome back, {listing?.businessName || user.name}</h1>
              <p className="mt-2 text-sm text-gray-300">Review bookings and keep your work up to date.</p>
            </div>
            <Link to="/seller/dashboard/work" className="rounded-xl bg-white px-5 py-3 text-center text-sm font-semibold text-[#8E573D] transition-colors hover:bg-[#F7F3ED]">
              Manage your work
            </Link>
          </div>
        </section>

        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {isLoading ? (
          <p className="rounded-2xl bg-white p-8 text-center text-sm text-gray-500">Loading dashboard...</p>
        ) : (
          <>
            <AccountProfileForm
              profile={accountProfile}
              onSaved={profile => {
                setAccountProfile(profile);
                updateProfile(profile);
              }}
            />
            {isPendingSeller ? (
              <p className="rounded-2xl bg-white p-5 text-sm text-gray-600">
                You can start uploading your portfolio now using Manage your work.
              </p>
            ) : <SellerListingForm listing={listing} onSaved={setListing} />}
            <section className="grid gap-4 sm:grid-cols-3">
              {[
                { label: 'New requests', count: requests.length, icon: Clock3 },
                { label: 'Confirmed', count: confirmed.length, icon: CalendarDays },
                { label: 'Completed', count: completed.length, icon: CheckCircle2 }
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
              <div className="flex items-center gap-3">
                <h2 className="flex items-center gap-2 font-serif text-2xl">
                  <Bell size={20} className="text-[#A46A4E]" />
                  Notifications
                </h2>
                <span className="rounded-full bg-[#F7F3ED] px-3 py-1 text-sm text-gray-600">{unreadCount} unread</span>
              </div>
              {notifications.length ? (
                <ul className="mt-5 divide-y divide-[#EAE3D9]">
                  {notifications.map(notification => (
                    <li key={notification.id} className="flex items-start gap-3 py-4">
                      <span className="mt-1 rounded-full bg-[#F7F3ED] p-2 text-[#A46A4E]"><Palette size={16} /></span>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">{notification.title || notification.message}</p>
                        {notification.title && notification.message && <p className="mt-1 text-sm text-gray-600">{notification.message}</p>}
                        <p className="mt-1 text-xs text-gray-500">{notification.createdAt ? new Date(notification.createdAt).toLocaleString() : ''}</p>
                      </div>
                      {!notification.isRead && (
                        <button type="button" onClick={() => markAsRead(notification.id)} className="shrink-0 text-xs font-medium text-[#A46A4E] hover:underline">
                          Mark read
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-5 text-sm text-gray-500">You have no notifications.</p>}
            </section>

            <DashboardSection title="Booking requests" icon={Clock3} bookings={requests} emptyMessage="No new booking requests yet." actionLabel="Confirm booking" onAction={id => changeBookingStatus(id, 'confirmed')} />
            <DashboardSection title="Confirmed bookings" icon={CalendarDays} bookings={confirmed} emptyMessage="Confirmed bookings will appear here." actionLabel="Mark work complete" onAction={id => changeBookingStatus(id, 'completed')} />
            <DashboardSection title="Completed work" icon={CheckCircle2} bookings={completed} emptyMessage="Your completed work will appear here." />
          </>
        )}
      </div>
    </main>
  );
}
