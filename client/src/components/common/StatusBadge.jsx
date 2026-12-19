const STATUS_CONFIG = {
  published: {
    label: 'Published',
    className: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
  draft: {
    label: 'Draft',
    className: 'bg-slate-100 text-slate-700 border-slate-300',
  },
  review: {
    label: 'Under Review',
    className: 'bg-amber-50 text-amber-900 border-amber-300',
  },
  unpublished: {
    label: 'Unpublished',
    className: 'bg-orange-50 text-orange-900 border-orange-200',
  },
  archived: {
    label: 'Archived',
    className: 'bg-zinc-100 text-zinc-600 border-zinc-300',
  },
};

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.draft;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.className}`}
    >
      {cfg.label}
    </span>
  );
}
