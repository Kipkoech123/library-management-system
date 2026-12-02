import { useEffect, useState } from 'react';
import BookCard from './BookCard.jsx';

const API = import.meta.env.VITE_API_URL;

export default function BookGrid({ genreId, search, sort = 'title' }) {
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();
    if (genreId) params.set('genreId', genreId);
    if (search) params.set('search', search);
    params.set('limit', '50');

    setStatus('loading');
    setError(null);

    fetch(`${API}/books?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`Request failed: ${res.status}`);
        return res.json();
      })
      .then((json) => {
        setBooks(json.data ?? json);
        setStatus('ready');
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(err.message);
        setStatus('error');
      });

    return () => controller.abort();
  }, [genreId, search]);

  if (status === 'loading') {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-40 animate-pulse rounded-lg bg-gray-200" />
        ))}
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-medium text-red-800">Could not load books</p>
        <p className="text-sm text-red-600">{error}</p>
        <p className="mt-1 text-xs text-red-500">
          Is the NestJS server running on {API}?
        </p>
      </div>
    );
  }

  if (books.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-12 text-center">
        <p className="text-lg font-medium text-gray-700">No books found</p>
        <p className="mt-1 text-sm text-gray-500">
          Try a different search or genre.
        </p>
      </div>
    );
  }

  const sorted = [...books].sort((a, b) => {
    const field = sort === 'author' ? 'author' : 'title';
    return a[field].localeCompare(b[field]);
  });

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {sorted.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
