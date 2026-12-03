import { useEffect, useState } from 'react';
import { apiFetch } from '../api.js';

const day = (value) => (value ? new Date(value).toLocaleDateString('en-KE') : '-');
const BUTTON = 'rounded-lg px-3 py-1.5 text-sm text-white';

export default function AdminBorrowRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [returnDates, setReturnDates] = useState({});
  const [error, setError] = useState(null);

  const load = () =>
    apiFetch('/admin/borrow-requests')
      .then(setRequests)
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  async function update(id, status) {
    setError(null);
    const body = { status };
    if (status === 'RETURNED' && returnDates[id]) {
      body.returnDate = `${returnDates[id]}T12:00:00+03:00`;
    }
    try {
      await apiFetch(`/admin/borrow-requests/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Borrow requests</h1>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {requests.length === 0 && <p className="text-gray-600">No requests yet.</p>}
      <ul className="space-y-2">
        {requests.map((r) => (
          <li key={r.id} className="rounded-lg border border-gray-200 bg-white p-3">
            <p className="font-medium text-gray-900">{r.book.title}</p>
            <p className="text-sm text-gray-600">
              {r.user.name} ({r.user.email})
            </p>
            <p className="text-sm text-gray-600">
              Status: {r.status} | Due: {day(r.dueDate)} | Returned: {day(r.returnDate)} | Fine:
              KES {r.fineAmount}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {r.status === 'PENDING' && (
                <>
                  <button onClick={() => update(r.id, 'APPROVED')} className={`${BUTTON} bg-blue-600`}>
                    Approve
                  </button>
                  <button onClick={() => update(r.id, 'REJECTED')} className={`${BUTTON} bg-red-600`}>
                    Reject
                  </button>
                </>
              )}
              {r.status === 'APPROVED' && (
                <>
                  <label className="text-sm text-gray-600">
                    Return date (blank = today){' '}
                    <input
                      type="date"
                      value={returnDates[r.id] ?? ''}
                      onChange={(e) => setReturnDates({ ...returnDates, [r.id]: e.target.value })}
                      className="rounded border border-gray-300 px-2 py-1"
                    />
                  </label>
                  <button onClick={() => update(r.id, 'RETURNED')} className={`${BUTTON} bg-green-600`}>
                    Mark returned
                  </button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
