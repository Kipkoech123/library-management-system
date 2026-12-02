import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const isOut = book.totalCopies === 0;

  return (
    <Link
      to={`/books/${book.id}`}
      className="group flex flex-col rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <h3 className="line-clamp-2 font-semibold text-gray-900 group-hover:text-blue-600">
          {book.title}
        </h3>
        {isOut && (
          <span className="shrink-0 rounded bg-red-100 px-2 py-0.5 text-xs text-red-700">
            Out
          </span>
        )}
      </div>
      <p className="mb-1 text-sm text-gray-600">{book.author}</p>
      {book.genre && (
        <p className="text-xs text-gray-500">{book.genre.name}</p>
      )}
      <p className="mt-auto pt-3 text-xs text-gray-500">
        {book.totalCopies} {book.totalCopies === 1 ? 'copy' : 'copies'}
      </p>
    </Link>
  );
}
