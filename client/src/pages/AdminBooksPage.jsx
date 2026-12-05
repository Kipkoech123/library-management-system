import { useCallback, useEffect, useState } from 'react';
import { apiFetch } from '../api.js';

const EMPTY = { title: '', author: '', isbn: '', publishedYear: '', totalCopies: 1, genreId: '' };
const FIELDS = [
  ['title', 'Title', 'text'],
  ['author', 'Author', 'text'],
  ['isbn', 'ISBN', 'text'],
  ['publishedYear', 'Year published', 'number'],
  ['totalCopies', 'Copies', 'number'],
];
const INPUT = 'w-full rounded-lg border border-gray-300 px-3 py-2';

export default function AdminBooksPage() {
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState(null);

  const load = useCallback(
    () =>
      apiFetch('/books?limit=100')
        .then((res) => setBooks(res.data))
        .catch((err) => setError(err.message)),
    [],
  );

  useEffect(() => {
    load();
    apiFetch('/genres')
      .then(setGenres)
      .catch((err) => setError(err.message));
  }, [load]);

  async function act(path, options) {
    setError(null);
    try {
      await apiFetch(path, options);
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const body = {
      ...form,
      publishedYear: Number(form.publishedYear),
      totalCopies: Number(form.totalCopies),
      genreId: Number(form.genreId),
    };
    if (await act('/books', { method: 'POST', body: JSON.stringify(body) })) setForm(EMPTY);
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Manage books</h1>
      <form onSubmit={handleSubmit} className="grid gap-3 rounded-lg border border-gray-200 bg-white p-4 sm:grid-cols-2">
        {FIELDS.map(([key, label, type]) => (
          <label key={key} className="text-sm text-gray-700">
            {label}
            <input type={type} required value={form[key]} onChange={set(key)} className={INPUT} />
          </label>
        ))}
        <label className="text-sm text-gray-700">
          Genre
          <select required value={form.genreId} onChange={set('genreId')} className={INPUT}>
            <option value="">Choose...</option>
            {genres.map((g) => (
              <option key={g.id} value={g.id}>{g.name}</option>
            ))}
          </select>
        </label>
        <button type="submit" className="rounded-lg bg-blue-600 px-3 py-2 text-white sm:col-span-2">
          Add book
        </button>
      </form>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <ul className="space-y-2">
        {books.map((b) => (
          <li key={b.id} className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white p-3">
            <span className="text-gray-900">{b.title} <span className="text-sm text-gray-500">by {b.author}</span></span>
            <button
              onClick={() => window.confirm(`Delete "${b.title}"?`) && act(`/books/${b.id}`, { method: 'DELETE' })}
              className="text-sm text-red-600 hover:underline"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
