import { Link } from 'react-router-dom';
import { Briefcase, Building2, Compass, FileText, GraduationCap } from 'lucide-react';
import { CATEGORIES } from '../../constants';

const ICONS = {
  Jobs: Briefcase,
  'Government Forms': FileText,
  Scholarships: GraduationCap,
  Admissions: Building2,
  Others: Compass,
};

export default function CategoryNav({ categoryCounts = [], variant = 'cards' }) {
  const countMap = new Map(categoryCounts.map((c) => [c.name, c.activeCount]));

  if (variant === 'pills') {
    return (
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const Icon = ICONS[cat.name] || Compass;
          const count = countMap.get(cat.name);
          return (
            <Link
              key={cat.slug}
              to={`/category/${cat.slug}`}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-brand-900 shadow-xs transition hover:border-accent-400 hover:bg-accent-50 hover:text-accent-700"
            >
              <Icon className="h-4 w-4 text-accent-600" aria-hidden="true" />
              <span>{cat.name}</span>
              {typeof count === 'number' && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-bold text-brand-800">
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
      {CATEGORIES.map((cat) => {
        const Icon = ICONS[cat.name] || Compass;
        const count = countMap.get(cat.name);
        return (
          <Link
            key={cat.slug}
            to={`/category/${cat.slug}`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:border-accent-400 hover:shadow-md sm:p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-900 transition group-hover:bg-accent-500 group-hover:text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              {typeof count === 'number' && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-700 group-hover:bg-orange-50 group-hover:text-accent-700">
                  {count} open
                </span>
              )}
            </div>
            <div className="mt-4">
              <h3 className="text-sm font-bold text-brand-950 group-hover:text-brand-900 sm:text-base">
                {cat.name}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">{cat.shortDesc}</p>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
