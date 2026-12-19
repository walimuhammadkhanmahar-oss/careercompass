export const CATEGORIES = [
  {
    name: 'Jobs',
    slug: 'jobs',
    description: 'Public and private sector employment openings, internships, and career fellowships across Pakistan.',
    icon: 'briefcase',
  },
  {
    name: 'Government Forms',
    slug: 'government-forms',
    description: 'Official public service forms, registrations, ID updates, licenses, and citizen facilitation portals.',
    icon: 'file-text',
  },
  {
    name: 'Scholarships',
    slug: 'scholarships',
    description: 'Merit-based, need-based, undergraduate, graduate, and international funding programs for Pakistani students.',
    icon: 'graduation-cap',
  },
  {
    name: 'Admissions',
    slug: 'admissions',
    description: 'University, college, vocational, and entry-test admission announcements with key dates and guidance.',
    icon: 'building',
  },
  {
    name: 'Others',
    slug: 'others',
    description: 'Training bootcamps, grants, competitions, certifications, and other useful public opportunities.',
    icon: 'compass',
  },
];

export const CATEGORY_NAMES = CATEGORIES.map((c) => c.name);

export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));
export const CATEGORY_BY_NAME = new Map(CATEGORIES.map((c) => [c.name.toLowerCase(), c]));

export const OPPORTUNITY_STATUSES = ['draft', 'review', 'published', 'unpublished', 'archived'];

export const ADMIN_ROLES = ['administrator'];

export const DEADLINE_STATES = {
  UPCOMING: 'upcoming',
  CLOSING_SOON: 'closing_soon',
  EXPIRED: 'expired',
  NOT_SPECIFIED: 'not_specified',
};

export const SORT_OPTIONS = ['latest', 'deadline_asc', 'deadline_desc'];

export const DEFAULT_TIMEZONE = 'Asia/Karachi';

export const ALLOWED_CITIES = [
  'Nationwide',
  'Karachi',
  'Lahore',
  'Islamabad',
  'Rawalpindi',
  'Peshawar',
  'Quetta',
  'Multan',
  'Faisalabad',
  'Hyderabad',
  'Gujranwala',
  'Sialkot',
  'Bahawalpur',
  'Abbottabad',
  'Sukkur',
  'Mardan',
  'Gilgit',
  'Muzaffarabad',
  'Not specified',
];

export const MESSAGES = {
  NO_RESULTS: 'No opportunities match your search. Try changing or clearing your filters.',
  LOADING: 'Loading opportunities…',
  NETWORK_ERROR: 'We could not load opportunities right now. Please try again.',
  NOT_FOUND: 'This opportunity is unavailable or may have been removed.',
  REQUIRED_TITLE: 'Enter an opportunity title.',
  REQUIRED_CATEGORY: 'Select a category.',
  REQUIRED_BENEFIT: 'Enter a short benefit summary.',
  INVALID_APP_URL: 'Enter a valid application URL.',
  INVALID_SOURCE_URL: 'Enter a valid source URL using http:// or https://.',
  INVALID_DEADLINE: 'Enter a valid deadline or leave it blank if the source does not specify one.',
  SAVE_SUCCESS: 'Opportunity saved.',
  PUBLISH_SUCCESS: 'Opportunity published and visible to visitors.',
  UNPUBLISH_SUCCESS: 'Opportunity unpublished.',
  ARCHIVE_SUCCESS: 'Opportunity archived.',
  DELETE_SUCCESS: 'Opportunity permanently deleted.',
  AUTH_INVALID: 'Invalid email or password.',
  AUTH_REQUIRED: 'Authentication required. Please sign in as an administrator.',
  FORBIDDEN: 'You do not have permission to perform this action.',
  SERVER_ERROR: 'An unexpected error occurred. Please try again later.',
};

export function resolveCategoryName(input) {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim().toLowerCase();
  if (CATEGORY_BY_NAME.has(trimmed)) return CATEGORY_BY_NAME.get(trimmed).name;
  if (CATEGORY_BY_SLUG.has(trimmed)) return CATEGORY_BY_SLUG.get(trimmed).name;
  return null;
}
