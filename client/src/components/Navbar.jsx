import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';
import { getRole } from '../api.js';

export default function Navbar() {
  const { count } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  return (
    <header className="bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-gray-900">
          Library
        </Link>
        <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
          <Link to="/" className="text-gray-700 hover:text-blue-600">Catalog</Link>
          <Link to="/book-space" className="text-gray-700 hover:text-blue-600">Book a space</Link>
          {token && (
            <Link to="/my-requests" className="text-gray-700 hover:text-blue-600">My requests</Link>
          )}
          {getRole() === 'LIBRARIAN' && (
            <>
              <Link to="/admin/books" className="text-gray-700 hover:text-blue-600">Books</Link>
              <Link to="/admin/borrow-requests" className="text-gray-700 hover:text-blue-600">Requests</Link>
              <Link to="/admin/bookings" className="text-gray-700 hover:text-blue-600">Bookings</Link>
            </>
          )}
          <Link
            to="/reading-list"
            className="rounded-lg bg-blue-50 px-3 py-1.5 text-blue-700 hover:bg-blue-100"
          >
            Reading list
            <span className="ml-2 inline-flex min-w-[1.5rem] justify-center rounded-full bg-blue-600 px-1.5 py-0.5 text-xs font-bold text-white">
              {count}
            </span>
          </Link>
          {token ? (
            <button onClick={handleLogout} className="text-gray-700 hover:text-red-600">
              Log out
            </button>
          ) : (
            <>
              <Link to="/login" className="text-gray-700 hover:text-blue-600">Log in</Link>
              <Link
                to="/register"
                className="rounded-lg bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
