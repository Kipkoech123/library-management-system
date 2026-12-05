import { useEffect, useState } from 'react';
import { apiFetch } from '../api.js';

const day = (value) => (value ? new Date(value).toLocaleDateString('en-KE') : '-');

export default function MyRequestsPage() {
  const [requests, setRequests] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    apiFetch('/borrow-requests/mine')
      .then(setRequests)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">My borrow requests</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {requests?.length === 0 && <p className="text-gray-600">No requests yet.</p>}
      <ul className="space-y-2">
        {requests?.map((r) => (
          <li key={r.id} className="rounded-lg border border-gray-200 bg-white p-3">
            <p className="font-medium text-gray-900">{r.book.title}</p>
            <p className="text-sm text-gray-600">
              Status: {r.status} | Due: {day(r.dueDate)} | Returned: {day(r.returnDate)} | Fine: KES {r.fineAmount}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
