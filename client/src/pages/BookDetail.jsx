import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Reviews from '../components/Reviews.jsx';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API = import.meta.env.VITE_API_URL;

export default function BookDetail() {
  const { id } = useParams();
  const { addBook, books } = useReadingList();
  const [book, setBook] = useState(null);
  const inList = book ? books.some((b) => b.id === book.id) : false;
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API}/books/${id}`)
      .then((res) => {
        if (!res.ok) {
          if (res.status === 404) throw new Error('Book not found');
          throw new Error(`Request failed: ${res.status}`);
        }
        return res.json();
      })
      .then((json) => {
        setBook(json);
        setStatus('ready');
      })
      .catch((err) => {
        setError(err.message);
        setStatus('error');
      });
  }, [id]);

  if (status === 'loading') {
    return (
      <div className="mx-auto max-w-2xl animate-pulse space-y-4">
        <div className="h-8 w-2/3 rounded bg-gray-200" />
        <div className="h-4 w-1/3 rounded bg-gray-200" />
        <div className="h-32 rounded bg-gray-200" />
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="mx-auto max-w-2xl rounded-lg border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-medium text-red-800">{error}</p>
        <Link to="/" className="mt-2 inline-block text-sm text-red-600 underline">
          Back to catalog
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-2xl space-y-4 rounded-lg border border-gray-200 bg-white p-6">
      <Link to="/" className="text-sm text-blue-600 hover:underline">
        Back to catalog
      </Link>
      <h1 className="text-3xl font-bold text-gray-900">{book.title}</h1>
      <p className="text-lg text-gray-700">by {book.author}</p>
      <dl className="grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-4 text-sm">
        <div>
          <dt className="font-medium text-gray-500">ISBN</dt>
          <dd className="text-gray-900">{book.isbn}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-500">Published</dt>
          <dd className="text-gray-900">{book.publishedYear}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-500">Genre</dt>
          <dd className="text-gray-900">{book.genre?.name ?? 'Unknown'}</dd>
        </div>
        <div>
          <dt className="font-medium text-gray-500">Copies</dt>
          <dd className="text-gray-900">{book.totalCopies}</dd>
        </div>
      </dl>
      <button
        onClick={() => addBook(book)}
        disabled={inList}
        className="w-full rounded-lg bg-blue-600 px-3 py-2 font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {inList ? 'Already in reading list' : 'Add to reading list'}
      </button>
      <Reviews bookId={book.id} />
    </article>
  );
}
