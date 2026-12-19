import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  ExternalLink,
  FilePlus2,
  History,
  Inbox,
  LayoutDashboard,
  ListChecks,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function AdminSidebar({ mobileOpen, onClose }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleLogout = async () => {
    await logout();
    toast.info('You have been signed out.');
    navigate('/admin/login', { replace: true });
  };

  const navClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
      isActive
        ? 'bg-accent-500 text-white shadow-sm'
        : 'text-blue-100 hover:bg-brand-800 hover:text-white'
    }`;

  const content = (
    <div className="flex h-full flex-col bg-brand-950 text-white">
      <div className="flex items-center justify-between border-b border-brand-800 px-5 py-4">
        <Link to="/admin/dashboard" onClick={onClose} className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500 text-white">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-extrabold">
              Career<span className="text-accent-400">Compass</span>
            </span>
            <span className="text-[11px] font-medium uppercase tracking-wider text-blue-300">Admin Console</span>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close sidebar"
          className="rounded-lg p-1.5 text-blue-200 hover:bg-brand-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Administrator navigation" className="flex-1 space-y-1.5 overflow-y-auto px-3 py-5">
        <NavLink to="/admin/dashboard" onClick={onClose} className={navClass}>
          <LayoutDashboard className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          Dashboard
        </NavLink>
        <NavLink to="/admin/opportunities" end onClick={onClose} className={navClass}>
          <ListChecks className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          Manage Listings
        </NavLink>
        <NavLink to="/admin/opportunities/new" onClick={onClose} className={navClass}>
          <FilePlus2 className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          Add Opportunity
        </NavLink>
        <NavLink to="/admin/applications" onClick={onClose} className={navClass}>
          <Inbox className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          Applications
        </NavLink>
        <NavLink to="/admin/audit-logs" onClick={onClose} className={navClass}>
          <History className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
          Audit Logs
        </NavLink>

        <div className="pt-4">
          <div className="border-t border-brand-800 pt-4">
            <Link
              to="/"
              onClick={onClose}
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-blue-200 transition hover:bg-brand-800 hover:text-white"
            >
              <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
              View Public Site
            </Link>
          </div>
        </div>
      </nav>

      <div className="border-t border-brand-800 p-4">
        <div className="mb-3 rounded-xl bg-brand-900/90 px-3.5 py-2.5">
          <p className="truncate text-sm font-semibold text-white">{admin?.name || 'Administrator'}</p>
          <p className="truncate text-xs text-blue-300">{admin?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-brand-700 bg-brand-900 px-3.5 py-2.5 text-sm font-semibold text-blue-100 transition hover:border-red-400 hover:bg-red-950/60 hover:text-red-200"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs" onClick={onClose} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col shadow-2xl">{content}</aside>
        </div>
      )}
    </>
  );
}
