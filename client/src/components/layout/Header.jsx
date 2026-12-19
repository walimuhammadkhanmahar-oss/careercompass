import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  LogIn,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { CATEGORIES } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();
  const toast = useToast();
  const { account, isAuthenticated, isAdmin, isUser, logout } = useAuth();

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/search');
    }
  };

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    toast.info('You have been signed out.');
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-2.5 py-2 text-sm font-medium transition xl:px-3 ${
      isActive
        ? 'bg-brand-800 text-white shadow-inner'
        : 'text-blue-100 hover:bg-brand-800/70 hover:text-white'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-brand-800 bg-brand-900 text-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-accent-400"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500 text-white shadow-md shadow-black/20">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-white">
              Career<span className="text-accent-400">Compass</span>
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-blue-200 sm:block">
              Jobs &amp; Forms Hub
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Main navigation" className="hidden items-center gap-0.5 xl:flex">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          {CATEGORIES.map((cat) => (
            <NavLink key={cat.slug} to={`/category/${cat.slug}`} className={navLinkClass}>
              {cat.name}
            </NavLink>
          ))}
          <NavLink to="/about" className={navLinkClass}>
            About
          </NavLink>
        </nav>

        {/* Desktop Right Controls: Search + Prominent Login/Sign Up OR Account Controls */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/search"
            aria-label="Search opportunities"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-700 bg-brand-800/80 text-blue-100 transition hover:border-accent-400 hover:bg-brand-800 hover:text-white"
          >
            <Search className="h-4 w-4 text-accent-400" aria-hidden="true" />
          </Link>

          {!isAuthenticated && (
            <>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-blue-400/40 bg-brand-800/80 px-3.5 py-2 text-sm font-semibold text-white transition hover:border-white hover:bg-brand-700"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Login</span>
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent-500 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-accent-600"
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Sign Up</span>
              </Link>
            </>
          )}

          {isUser && (
            <>
              <Link
                to="/submit"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent-500 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-accent-600"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>Post Listing</span>
              </Link>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-brand-700 bg-brand-800 px-3.5 py-2 text-sm font-semibold text-white transition hover:border-accent-400"
              >
                <User className="h-4 w-4 text-accent-400" aria-hidden="true" />
                <span className="max-w-[120px] truncate">{account?.name?.split(' ')[0] || 'Dashboard'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-700 bg-brand-800 text-blue-200 transition hover:border-red-400 hover:bg-red-950/60 hover:text-red-200"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}

          {isAdmin && (
            <>
              <Link
                to="/admin/dashboard"
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-accent-500 px-3.5 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-accent-600"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin Panel</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-700 bg-brand-800 text-blue-200 transition hover:border-red-400 hover:bg-red-950/60 hover:text-red-200"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 xl:hidden">
          <Link
            to="/search"
            aria-label="Search opportunities"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-700 bg-brand-800 text-blue-100 hover:text-white md:hidden"
          >
            <Search className="h-5 w-5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand-700 bg-brand-800 text-white hover:bg-brand-700"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-brand-800 bg-brand-950 px-4 pb-5 pt-4 xl:hidden">
          <form onSubmit={handleQuickSearch} className="mb-4 flex gap-2" role="search">
            <label htmlFor="mobile-header-search" className="sr-only">
              Search opportunities
            </label>
            <input
              id="mobile-header-search"
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search jobs, forms, scholarships…"
              className="flex-1 rounded-xl border border-brand-700 bg-brand-900 px-3.5 py-2.5 text-sm text-white placeholder-blue-300 focus:border-accent-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-accent-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-600"
            >
              Go
            </button>
          </form>

          {/* Prominent Account Actions in Mobile Menu */}
          <div className="mb-4 grid grid-cols-2 gap-2 border-b border-brand-800 pb-4">
            {!isAuthenticated ? (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-700 bg-brand-900 px-3 py-2.5 text-sm font-semibold text-white"
                >
                  <LogIn className="h-4 w-4" aria-hidden="true" />
                  <span>Login</span>
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-accent-500 px-3 py-2.5 text-sm font-bold text-white"
                >
                  <UserPlus className="h-4 w-4" aria-hidden="true" />
                  <span>Sign Up</span>
                </Link>
              </>
            ) : isUser ? (
              <>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-brand-700 bg-brand-900 px-3 py-2.5 text-sm font-semibold text-white"
                >
                  <User className="h-4 w-4 text-accent-400" aria-hidden="true" />
                  <span>My Dashboard</span>
                </Link>
                <Link
                  to="/submit"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-accent-500 px-3 py-2.5 text-sm font-bold text-white"
                >
                  <PlusCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Post Listing</span>
                </Link>
              </>
            ) : (
              <Link
                to="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-3 py-2.5 text-sm font-bold text-white"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                <span>Admin Panel</span>
              </Link>
            )}
          </div>

          <nav aria-label="Mobile navigation" className="grid grid-cols-1 gap-1 sm:grid-cols-2">
            <NavLink to="/" end onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Home
            </NavLink>
            {CATEGORIES.map((cat) => (
              <NavLink
                key={cat.slug}
                to={`/category/${cat.slug}`}
                onClick={() => setMobileMenuOpen(false)}
                className={navLinkClass}
              >
                {cat.name}
              </NavLink>
            ))}
            <NavLink to="/search" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              Search &amp; Filters
            </NavLink>
            <NavLink to="/about" onClick={() => setMobileMenuOpen(false)} className={navLinkClass}>
              About &amp; Disclaimer
            </NavLink>
          </nav>

          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-red-400/30 bg-red-950/40 px-4 py-2.5 text-sm font-semibold text-red-200"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>Sign Out ({account?.email})</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
}
