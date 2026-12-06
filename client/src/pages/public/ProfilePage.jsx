import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Navbar from '../../components/marketplace/Navbar';
import useAuth from '../../context/useAuth';
import { getBooking, getMyBookings, getMyProfile, updateBookingStatus, updateMyProfile } from '../../api/customer';
import { getNotifications, markNotificationRead } from '../../api/seller';

function formatBookingDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date not provided'
    : date.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
}

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [profile, setProfile] = useState(user);
  const [bookings, setBookings] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([getMyProfile(), getMyBookings(), getNotifications()])
      .then(([nextProfile, bookingResult, notificationResult]) => {
        if (!active) return;
        setProfile(nextProfile);
        setBookings(bookingResult.bookings);
        setNotifications(notificationResult.notifications);
        setUnreadCount(notificationResult.unreadCount);
      })
      .catch(loadError => { if (active) setError(loadError.message || 'Unable to load your profile.'); })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, []);

  if (!user) return <Navigate to="/login" replace />;
  if (user.audience === 'artist') return <Navigate to="/seller/dashboard" replace />;

  async function handleProfileSave(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    setIsSaving(true);
    const formData = new FormData(event.currentTarget);
    try {
      const updated = await updateMyProfile({
        name: String(formData.get('name')).trim(),
        phone: String(formData.get('phone')).trim(),
        address: String(formData.get('address')).trim()
      });
      setProfile(updated);
      updateProfile(updated);
      setNotice('Your profile was updated.');
    } catch (saveError) {
      setError(saveError.message || 'Unable to update your profile.');
    } finally {
      setIsSaving(false);
    }
  }

  async function openBooking(bookingId) {
    setError('');
    try {
      setSelectedBooking(await getBooking(bookingId));
    } catch (detailError) {
      setError(detailError.message || 'Unable to load booking details.');
    }
  }

  async function cancelBooking(bookingId) {
    setError('');
    try {
      const updated = await updateBookingStatus(bookingId, 'cancelled');
      setBookings(current => current.map(booking => booking.id === bookingId ? { ...booking, ...updated } : booking));
    } catch (cancelError) {
      setError(cancelError.message || 'Unable to cancel this booking.');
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
        <section className="flex flex-col gap-6 rounded-3xl bg-[#292621] p-7 text-white sm:flex-row sm:items-center sm:p-9">
          <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-[#D8BFA4] font-serif text-2xl font-bold text-[#292621]">
            {(profile?.name || user.name || '?').charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#D8BFA4]">Your profile</p>
            <h1 className="mt-2 font-serif text-3xl">{profile?.name || user.name}</h1>
            <p className="mt-1 text-sm text-gray-300">{profile?.email || user.email}</p>
            <p className="mt-2 text-xs font-medium text-[#D8BFA4]">Customer account</p>
          </div>
          <div className="sm:ml-auto sm:text-right">
            <p className="text-3xl font-semibold">{bookings.length}</p>
            <p className="text-sm text-gray-300">total bookings</p>
          </div>
        </section>

        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
        {notice && <p role="status" className="rounded-xl bg-green-50 p-4 text-sm text-green-700">{notice}</p>}

        <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl">Notifications</h2>
            <span className="rounded-full bg-[#F7F3ED] px-3 py-1 text-sm text-gray-600">{unreadCount} unread</span>
          </div>
          {notifications.length ? (
            <ul className="divide-y divide-[#EAE3D9]">
              {notifications.map(notification => (
                <li key={notification.id} className="flex items-start justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">{notification.title || notification.message}</p>
                    {notification.title && notification.message && <p className="mt-1 text-sm text-gray-600">{notification.message}</p>}
                  </div>
                  {!notification.isRead && (
                    <button type="button" onClick={() => markAsRead(notification.id)} className="shrink-0 text-xs font-medium text-[#A46A4E] hover:underline">
                      Mark read
                    </button>
                  )}
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-gray-500">You have no notifications.</p>}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
          <h2 className="font-serif text-2xl">Profile information</h2>
          <form onSubmit={handleProfileSave} className="mt-5 grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium" htmlFor="profile-name">
              Name
              <input id="profile-name" name="name" defaultValue={profile?.name || ''} required className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
            </label>
            <label className="text-sm font-medium" htmlFor="profile-email">
              Email
              <input id="profile-email" type="email" value={profile?.email || user.email || ''} readOnly className="mt-2 w-full rounded-xl border border-[#EAE3D9] bg-[#F7F3ED] px-4 py-3 font-normal text-gray-500" />
            </label>
            <label className="text-sm font-medium" htmlFor="profile-phone">
              Phone
              <input id="profile-phone" name="phone" type="tel" defaultValue={profile?.phone || ''} className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
            </label>
            <label className="text-sm font-medium" htmlFor="profile-address">
              Address
              <input id="profile-address" name="address" defaultValue={profile?.address || ''} className="mt-2 w-full rounded-xl border border-[#EAE3D9] px-4 py-3 font-normal" />
            </label>
            <button type="submit" disabled={isSaving || isLoading} className="rounded-xl bg-[#A46A4E] px-5 py-3 text-sm font-medium text-white hover:bg-[#8E573D] disabled:opacity-60 sm:col-span-2 sm:justify-self-start">
              {isSaving ? 'Saving...' : 'Save profile'}
            </button>
          </form>
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <h2 className="font-serif text-2xl">My bookings</h2>
            <span className="rounded-full bg-[#F7F3ED] px-3 py-1 text-sm text-gray-600">{bookings.length}</span>
          </div>
          {isLoading ? (
            <p className="text-sm text-gray-500">Loading bookings...</p>
          ) : bookings.length ? (
            <div className="space-y-4">
              {bookings.map(booking => (
                <article key={booking.id} className="rounded-2xl border border-[#EAE3D9] p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="font-serif text-xl">{booking.artist?.name || 'Artist'}</h3>
                      <p className="mt-1 text-sm text-gray-500">{booking.service?.name || 'Booking'}</p>
                    </div>
                    <span className="rounded-full bg-[#F7F3ED] px-3 py-1 text-xs capitalize text-[#8E573D]">{booking.status}</span>
                  </div>
                  <p className="mt-4 text-sm text-gray-600">
                    {formatBookingDate(booking.bookingDate)}{booking.timeSlot ? ` · ${booking.timeSlot}` : ''}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button type="button" onClick={() => openBooking(booking.id)} className="rounded-xl border border-[#A46A4E] px-4 py-2 text-sm font-medium text-[#A46A4E] hover:bg-[#F7F3ED]">
                      View details
                    </button>
                    {['requested', 'confirmed'].includes(booking.status) && (
                      <button type="button" onClick={() => cancelBooking(booking.id)} className="rounded-xl border border-[#D8CFC3] px-4 py-2 text-sm font-medium text-gray-600 hover:bg-[#F7F3ED]">
                        Cancel request
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-2xl border border-dashed border-[#D8CFC3] px-5 py-8 text-center text-sm text-gray-500">
              You haven't sent any booking requests yet. <Link to="/explore" className="font-medium text-[#A46A4E] hover:underline">Explore artists</Link>
            </p>
          )}
        </section>
      </div>

      {selectedBooking && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-5" role="presentation" onClick={() => setSelectedBooking(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="booking-details-title" className="w-full max-w-lg rounded-2xl bg-white p-6" onClick={event => event.stopPropagation()}>
            <h2 id="booking-details-title" className="font-serif text-2xl">Booking details</h2>
            <dl className="mt-5 space-y-3 text-sm">
              <div><dt className="text-gray-500">Artist</dt><dd className="font-medium">{selectedBooking.artist?.name}</dd></div>
              <div><dt className="text-gray-500">Service</dt><dd className="font-medium">{selectedBooking.service?.name}</dd></div>
              <div><dt className="text-gray-500">Status</dt><dd className="font-medium capitalize">{selectedBooking.status}</dd></div>
              <div><dt className="text-gray-500">Location</dt><dd className="font-medium">{selectedBooking.location?.address}, {selectedBooking.location?.city}</dd></div>
              {selectedBooking.notes && <div><dt className="text-gray-500">Notes</dt><dd className="font-medium">{selectedBooking.notes}</dd></div>}
            </dl>
            <button type="button" onClick={() => setSelectedBooking(null)} className="mt-6 rounded-xl bg-[#A46A4E] px-5 py-3 text-sm font-medium text-white">Close</button>
          </section>
        </div>
      )}
    </main>
  );
}
