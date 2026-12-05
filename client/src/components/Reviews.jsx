import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch, getUser } from '../api.js';

const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

export default function Reviews({ bookId }) {
  const [data, setData] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState(null);
  const user = getUser();

  const load = useCallback(
    () =>
      apiFetch(`/books/${bookId}/reviews`)
        .then(setData)
        .catch((err) => setError(err.message)),
    [bookId],
  );

  useEffect(() => {
    load();
  }, [load]);

  async function act(path, options) {
    setError(null);
    try {
      await apiFetch(path, options);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    act(`/books/${bookId}/reviews`, {
      method: 'POST',
      body: JSON.stringify({ rating, comment }),
    });
    setComment('');
  }

  return (
    <section className="space-y-3 border-t border-gray-200 pt-4">
      <h2 className="text-xl font-bold text-gray-900">Reviews</h2>
      {data && (
        <p className="text-sm text-gray-600">
          {data.count ? `${data.average} out of 5 (${data.count})` : 'No reviews yet.'}
        </p>
      )}
      {error && <p className="text-sm text-red-600">{error}</p>}
      {user ? (
        <form onSubmit={handleSubmit} className="space-y-2">
          <label className="block text-sm text-gray-700">
            Your rating{' '}
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="rounded border border-gray-300 px-2 py-1"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{stars(n)}</option>
              ))}
            </select>
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            aria-label="Comment"
            placeholder="What did you think? (optional)"
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <button type="submit" className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700">
            Save review
          </button>
        </form>
      ) : (
        <p className="text-sm text-gray-600">
          <Link to="/login" className="text-blue-600 underline">Log in</Link> to leave a review.
        </p>
      )}
      <ul className="space-y-2">
        {data?.reviews.map((r) => (
          <li key={r.id} className="rounded-lg bg-gray-50 p-3 text-sm">
            <p className="text-amber-600" aria-label={`${r.rating} out of 5`}>{stars(r.rating)}</p>
            {r.comment && <p className="break-words text-gray-800">{r.comment}</p>}
            <p className="text-gray-500">{r.user.name}</p>
            {(user?.sub === r.user.id || user?.role === 'LIBRARIAN') && (
              <button
                onClick={() => act(`/reviews/${r.id}`, { method: 'DELETE' })}
                className="text-red-600 hover:underline"
              >
                Delete
              </button>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
