import { useEffect, useState } from 'react';
import { apiFetch } from '../api.js';

const when = (value) =>
  new Date(value).toLocaleString('en-KE', {
    timeZone: 'Africa/Nairobi',
    dateStyle: 'medium',
    timeStyle: 'short',
  });

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch('/admin/bookings')
      .then(setBookings)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Space bookings</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {bookings.length === 0 && <p className="text-gray-600">No bookings yet.</p>}
      <ul className="space-y-2">
        {bookings.map((b) => (
          <li key={b.id} className="rounded-lg border border-gray-200 bg-white p-3">
            <p className="font-medium text-gray-900">{b.space.name}</p>
            <p className="text-sm text-gray-600">
              {when(b.startTime)} to {when(b.endTime)}
            </p>
            <p className="text-sm text-gray-600">
              {b.user.name} ({b.user.email}) | {b.status}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
