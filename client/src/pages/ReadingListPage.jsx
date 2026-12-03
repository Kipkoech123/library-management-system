import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { apiFetch } from '../api.js';

export default function ReadingListPage() {
  const { books, removeBook, clearList } = useReadingList();
  const [messages, setMessages] = useState({}); // one message per book id

  async function requestBorrow(book) {
    const show = (text) => setMessages((m) => ({ ...m, [book.id]: text }));
    if (!localStorage.getItem('token')) {
      show('Please log in first.');
      return;
    }
    try {
      await apiFetch('/borrow-requests', {
        method: 'POST',
        body: JSON.stringify({ bookId: book.id }),
      });
      show('Request sent!');
    } catch (err) {
      show(err.message);
    }
  }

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
              {messages[b.id] && (
                <p className="text-sm text-blue-700">{messages[b.id]}</p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => requestBorrow(b)}
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700"
              >
                Request to borrow
              </button>
              <button
                onClick={() => removeBook(b)}
                className="text-sm text-red-600 hover:underline"
              >
                Remove
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
