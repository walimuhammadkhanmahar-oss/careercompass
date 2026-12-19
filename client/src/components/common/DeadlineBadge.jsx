import { AlertTriangle, Calendar, Clock, HelpCircle } from 'lucide-react';
import { formatDeadlineDate } from '../../utils/format';

/**
 * Accessible DeadlineBadge pairing color with clear text + icon (SRS Sections 14.3, 23.4, 43.3).
 */
export default function DeadlineBadge({ deadlineStatus, deadlineLabel, deadline, showDate = false, compact = false }) {
  const dateText = deadline ? formatDeadlineDate(deadline) : 'Deadline not specified';

  let style = 'bg-slate-100 text-slate-700 border-slate-200';
  let Icon = HelpCircle;
  let text = deadlineLabel || 'Deadline not specified';

  if (deadlineStatus === 'closing_soon') {
    style = 'bg-orange-50 text-orange-900 border-orange-300 ring-1 ring-orange-200/70';
    Icon = AlertTriangle;
    text = deadlineLabel || 'Closing soon';
  } else if (deadlineStatus === 'expired') {
    style = 'bg-red-50 text-red-900 border-red-200';
    Icon = Clock;
    text = 'Expired';
  } else if (deadlineStatus === 'upcoming') {
    style = 'bg-brand-50 text-brand-900 border-brand-100';
    Icon = Calendar;
    text = showDate ? `Due ${dateText}` : 'Upcoming';
  } else {
    text = 'Deadline not specified';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${
        compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs sm:text-[13px]'
      } ${style}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>
        {text}
        {showDate && deadlineStatus === 'closing_soon' && deadline ? ` · ${dateText}` : ''}
        {showDate && deadlineStatus === 'expired' && deadline ? ` · ${dateText}` : ''}
      </span>
    </span>
  );
}
