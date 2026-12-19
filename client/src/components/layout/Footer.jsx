import { Link } from 'react-router-dom';
import { Compass, Info } from 'lucide-react';
import { CATEGORIES } from '../../constants';
import { useAuth } from '../../context/AuthContext';

export default function Footer() {
  const { isAdmin, isUser } = useAuth();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-brand-950 text-blue-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand & Mission */}
          <div className="lg:col-span-2">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500 text-white">
                <Compass className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-extrabold tracking-tight text-white">
                Career<span className="text-accent-400">Compass</span>
              </span>
            </Link>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-blue-200">
              A centralized Jobs and Forms Information &amp; Alert Platform for Pakistan. Discover organized
              listings for employment, government forms, scholarships, and admissions with clear deadlines and
              official application links.
            </p>
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-brand-800 bg-brand-900/70 p-3.5 text-xs leading-relaxed text-blue-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" aria-hidden="true" />
              <span>
                <strong>Transparency Notice:</strong> CareerCompass is an independent information hub. It does not
                issue official forms, submit applications on your behalf, or guarantee selection. Always verify
                final details on the original organization&apos;s website.
              </span>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Categories</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/category/${cat.slug}`}
                    className="text-blue-200 transition hover:text-accent-400"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Platform</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-blue-200 transition hover:text-accent-400">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/search" className="text-blue-200 transition hover:text-accent-400">
                  Search &amp; Filters
                </Link>
              </li>
              <li>
                <Link to="/search?deadlineState=closing_soon" className="text-blue-200 transition hover:text-accent-400">
                  Closing Soon Deadlines
                </Link>
              </li>
              <li>
                <Link to="/search?deadlineState=expired" className="text-blue-200 transition hover:text-accent-400">
                  Expired Archive
                </Link>
              </li>
              <li>
                <Link to="/about" className="text-blue-200 transition hover:text-accent-400">
                  About &amp; Disclaimer
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-brand-800 pt-6 text-xs text-blue-300 sm:flex-row">
          <p>
            © {new Date().getFullYear()} CareerCompass — Final-Year MERN Stack Project (Wali Muhammad &amp; Madad Ali).
          </p>
          <div className="flex items-center gap-4">
            <span>No visitor personal data collected</span>
            <Link
              to={isAdmin ? '/admin/dashboard' : isUser ? '/dashboard' : '/login'}
              className="text-blue-300 underline decoration-blue-600 underline-offset-4 transition hover:text-accent-400"
            >
              {isAdmin ? 'Admin Dashboard' : isUser ? 'My Dashboard' : 'Login / Sign Up'}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
