import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();

  if (books.length === 0) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-8 text-center">
        <p className="text-gray-700">Your reading list is empty.</p>
        <Link to="/" className="mt-2 inline-block text-blue-600 underline">
          Browse the catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Reading list</h1>
        <button
          onClick={clearList}
          className="rounded-lg bg-red-100 px-3 py-1.5 text-sm text-red-700 hover:bg-red-200"
        >
          Clear all
        </button>
      </div>
      <ul className="space-y-2">
        {books.map((b) => (
          <li
            key={b.id}
            className="flex items-center justify-between rounded-lg border border-gray-200 bg-white p-3"
          >
            <div>
              <p className="font-medium text-gray-900">{b.title}</p>
              <p className="text-sm text-gray-600">{b.author}</p>
            </div>
            <button
              onClick={() => removeBook(b)}
              className="text-sm text-red-600 hover:underline"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
