export const CATEGORIES = [
  {
    name: 'Jobs',
    slug: 'jobs',
    description: 'Public and private sector employment openings, internships, and career fellowships across Pakistan.',
    shortDesc: 'Public & private roles',
  },
  {
    name: 'Government Forms',
    slug: 'government-forms',
    description: 'Official public service forms, registrations, ID updates, licenses, and citizen facilitation portals.',
    shortDesc: 'Official citizen forms',
  },
  {
    name: 'Scholarships',
    slug: 'scholarships',
    description: 'Merit-based, need-based, undergraduate, graduate, and international funding programs for Pakistani students.',
    shortDesc: 'Merit & need funding',
  },
  {
    name: 'Admissions',
    slug: 'admissions',
    description: 'University, college, vocational, and entry-test admission announcements with key dates and guidance.',
    shortDesc: 'Universities & colleges',
  },
  {
    name: 'Others',
    slug: 'others',
    description: 'Training bootcamps, grants, competitions, certifications, and other useful public opportunities.',
    shortDesc: 'Bootcamps & grants',
  },
];

export const PAKISTAN_CITIES = [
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

export const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'review', label: 'Under Review' },
  { value: 'published', label: 'Published' },
  { value: 'unpublished', label: 'Unpublished' },
  { value: 'archived', label: 'Archived' },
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
};

export function getCategoryBySlug(slug) {
  if (!slug) return null;
  const normalized = slug.trim().toLowerCase();
  return CATEGORIES.find((c) => c.slug === normalized || c.name.toLowerCase() === normalized) || null;
}

export function getCategorySlug(name) {
  const found = CATEGORIES.find((c) => c.name.toLowerCase() === String(name || '').toLowerCase());
  return found ? found.slug : 'others';
}
