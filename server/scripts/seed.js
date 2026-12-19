import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { Administrator } from '../src/models/Administrator.js';
import { User } from '../src/models/User.js';
import { Opportunity } from '../src/models/Opportunity.js';
import { AuditLog } from '../src/models/AuditLog.js';
import { hashPassword } from '../src/services/authService.js';
import { generateUniqueSlug } from '../src/utils/slug.js';

dotenv.config();

function relativeDate(daysOffset) {
  const d = new Date();
  d.setUTCHours(12, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + daysOffset);
  return d;
}

export function buildDemoOpportunities(adminId) {
  const now = new Date();

  return [
    // --- JOBS ---
    {
      title: 'Junior Software Engineer — Web Applications (Demo)',
      category: 'Jobs',
      benefitSummary: 'Full-time paid position (PKR 120,000–160,000/month) with medical coverage and hybrid work flexibility.',
      description:
        'A fictional demonstration job listing showing how technology roles appear on CareerCompass. The hiring team is seeking a graduate software engineer experienced with React, Node.js, and REST APIs to support customer-facing web portals.',
      city: 'Lahore',
      coverage: 'Lahore / Hybrid',
      eligibility:
        'Bachelor degree in Computer Science, Software Engineering, or related field. Fresh graduates to 2 years of experience. Strong problem-solving and JavaScript fundamentals.',
      deadline: relativeDate(3), // Closing soon
      applicationUrl: 'https://example.org/careers/junior-software-engineer',
      sourceName: 'Crescent Tech Solutions (Demo Employer)',
      sourceUrl: 'https://example.org/notices/junior-se-2026',
      applicationSteps: [
        'Open the official careers portal linked below.',
        'Review the full role description and required technical skills.',
        'Prepare an updated PDF CV highlighting academic or personal web projects.',
        'Complete the online application form and confirm your email address.',
      ],
      tags: ['Full-time', 'Hybrid', 'IT'],
      categoryDetails: { employer: 'Crescent Tech Solutions (Demo)', jobType: 'Full-time' },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 1 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'School Teacher — Science & Mathematics (Demo)',
      category: 'Jobs',
      benefitSummary: 'Permanent BPS-equivalent academic appointment with annual increment, housing allowance, and paid leave.',
      description:
        'Demonstration listing for public/private teaching opportunities. Successful applicants will teach Grades 6 to 10 Science and Mathematics and contribute to laboratory practical sessions.',
      city: 'Karachi',
      coverage: 'Karachi',
      eligibility:
        'Minimum B.Sc. / BS (4-year) in Physics, Chemistry, Biology, or Mathematics with at least 2nd division. B.Ed. is preferred where specified.',
      deadline: relativeDate(18), // Upcoming
      applicationUrl: 'https://example.org/jobs/karachi-science-teacher',
      sourceName: 'Indus Education Foundation (Demo)',
      sourceUrl: 'https://example.org/notices/teaching-2026',
      applicationSteps: [
        'Visit the official notice page to verify subject-wise seat allocation.',
        'Create a candidate profile on the application portal.',
        'Enter educational transcripts and teaching experience accurately.',
        'Submit the application before the closing date and retain the tracking number.',
      ],
      tags: ['Full-time', 'Education', 'On-site'],
      categoryDetails: { employer: 'Indus Education Foundation (Demo)', jobType: 'Full-time' },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 2 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'Administrative Assistant — District Coordination Office (Demo)',
      category: 'Jobs',
      benefitSummary: 'Contractual administrative role offering competitive monthly stipend and public-sector office experience.',
      description:
        'Demonstration listing illustrating city-specific administrative jobs. Responsibilities include correspondence tracking, meeting minutes, record digitization, and visitor guidance.',
      city: 'Karachi',
      coverage: 'Karachi',
      eligibility:
        'Bachelor degree in Business, Public Administration, or Arts with strong typing speed and MS Office / spreadsheet proficiency.',
      deadline: relativeDate(14), // Upcoming
      applicationUrl: 'https://example.org/jobs/admin-assistant-karachi',
      sourceName: 'Provincial Services Desk (Demo)',
      sourceUrl: 'https://example.org/notices/admin-assistant-2026',
      applicationSteps: [
        'Read the official advertisement carefully for domicile and age conditions.',
        'Download or open the online job application form.',
        'Upload scanned copies of educational certificates as requested.',
        'Keep the printed confirmation slip for test/interview verification.',
      ],
      tags: ['Contract', 'Administration'],
      categoryDetails: { employer: 'Provincial Services Desk (Demo)', jobType: 'Contract' },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 3 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'Customer Support Associate — Rolling Recruitment (Demo)',
      category: 'Jobs',
      benefitSummary: 'Monthly salary plus shift allowance, paid training, and performance bonus with no closing deadline.',
      description:
        'Demonstration listing with no specified deadline (rolling recruitment). Handles English and Urdu customer inquiries across email and live chat channels.',
      city: 'Islamabad',
      coverage: 'Islamabad / Remote options',
      eligibility: 'Intermediate or Bachelor degree with clear written and spoken communication skills.',
      deadline: null, // Not specified
      applicationUrl: 'https://example.org/careers/customer-support-rolling',
      sourceName: 'Margalla Telecom Group (Demo)',
      sourceUrl: 'https://example.org/notices/support-rolling',
      applicationSteps: [
        'Open the official employer recruitment page.',
        'Select your preferred shift availability.',
        'Submit your CV and complete the short communication prompt.',
      ],
      tags: ['Rolling', 'Customer Support'],
      categoryDetails: { employer: 'Margalla Telecom Group (Demo)', jobType: 'Full-time' },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 5 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'Field Data Enumerator — Health Survey (Demo - Expired)',
      category: 'Jobs',
      benefitSummary: 'Short-term 3-month survey assignment with daily field allowance and completion certificate.',
      description:
        'Demonstration listing intentionally given a past deadline so evaluators can verify expired badge rendering and active-vs-expired filtering rules.',
      city: 'Multan',
      coverage: 'Multan',
      eligibility: 'FA/FSc or higher with familiarity using Android tablet survey forms.',
      deadline: relativeDate(-5), // Expired
      applicationUrl: 'https://example.org/jobs/expired-field-enumerator',
      sourceName: 'National Survey Unit (Demo)',
      sourceUrl: 'https://example.org/notices/expired-survey',
      applicationSteps: [
        'Applications for this demonstration notice have already closed.',
        'Check the official source notice for any future intake announcements.',
      ],
      tags: ['Short-term', 'Field Work'],
      categoryDetails: { employer: 'National Survey Unit (Demo)', jobType: 'Temporary' },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 25 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },

    // --- GOVERNMENT FORMS ---
    {
      title: 'Online Renewal Portal — Driving License & Verification Form (Demo)',
      category: 'Government Forms',
      benefitSummary: 'Digital form allowing eligible citizens to apply for driving license renewal without unnecessary repeat visits.',
      description:
        'A fictional demonstration government form notice showing how citizen service portals are documented with clear requirements, official URLs, and step-by-step instructions.',
      city: 'Nationwide',
      coverage: 'Nationwide',
      eligibility: 'Citizens holding an existing expiring or recently expired driving license with a valid national ID.',
      deadline: null, // Not specified (continuous service)
      applicationUrl: 'https://example.org/forms/driving-license-renewal',
      sourceName: 'Citizen Facilitation Authority (Demo)',
      sourceUrl: 'https://example.org/notices/license-portal-guide',
      applicationSteps: [
        'Open the official citizen portal using the external link below.',
        'Check the required document checklist (ID copy, existing license number, medical fitness form if applicable).',
        'Fill out the renewal form and generate the official fee challan.',
        'Save your application receipt for tracking.',
      ],
      tags: ['Online Service', 'License', 'Renewal'],
      categoryDetails: {
        department: 'Citizen Facilitation Authority (Demo)',
        purpose: 'License Renewal Form',
      },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 2 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'Small Business Registration & Tax Compliance Form (Demo)',
      category: 'Government Forms',
      benefitSummary: 'Structured registration form for sole proprietors seeking official business documentation and banking eligibility.',
      description:
        'Demonstration listing for a government regulatory registration window. Provides key submission deadlines and official verification guidance.',
      city: 'Rawalpindi',
      coverage: 'Punjab / Rawalpindi',
      eligibility: 'Pakistani nationals operating a new or unregistered small trade or service business.',
      deadline: relativeDate(6), // Closing soon
      applicationUrl: 'https://example.org/forms/business-registration',
      sourceName: 'Business Registry Department (Demo)',
      sourceUrl: 'https://example.org/notices/smb-form-2026',
      applicationSteps: [
        'Read the official registration instructions carefully.',
        'Gather business address proof and ownership details.',
        'Complete the digital registration form before the listed closing date.',
        'Download the acknowledgement certificate for your records.',
      ],
      tags: ['Registration', 'Business'],
      categoryDetails: {
        department: 'Business Registry Department (Demo)',
        purpose: 'Sole Proprietor Registration',
      },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 4 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'Domicile & PRC Verification Appointment Form (Demo)',
      category: 'Government Forms',
      benefitSummary: 'Online appointment booking to reduce waiting times at local facilitation counters.',
      description:
        'Demonstration record explaining how applicants can reserve an appointment slot for document verification services.',
      city: 'Peshawar',
      coverage: 'Peshawar District',
      eligibility: 'Residents applying for new domicile certificate verification or correction.',
      deadline: relativeDate(25), // Upcoming
      applicationUrl: 'https://example.org/forms/domicile-appointment',
      sourceName: 'District Revenue Office (Demo)',
      sourceUrl: 'https://example.org/notices/domicile-guide',
      applicationSteps: [
        'Visit the official district appointment portal.',
        'Choose your preferred counter location and available time slot.',
        'Print or save the appointment token and bring original documents on the day.',
      ],
      tags: ['Appointment', 'Verification'],
      categoryDetails: {
        department: 'District Revenue Office (Demo)',
        purpose: 'Domicile Verification Slot',
      },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 6 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },

    // --- SCHOLARSHIPS ---
    {
      title: 'National Merit Undergraduate Scholarship Program (Demo)',
      category: 'Scholarships',
      benefitSummary: 'Full tuition waiver plus PKR 12,000/month living stipend for top-performing undergraduate entrants.',
      description:
        'Demonstration scholarship listing highlighting funding benefits, academic eligibility, and official portal guidance for students across Pakistan.',
      city: 'Nationwide',
      coverage: 'All Provinces & Territories',
      eligibility:
        'Pakistani citizens enrolled in a recognized 4-year undergraduate program with at least 75% marks in HSSC/Intermediate and demonstrated financial need or academic merit.',
      deadline: relativeDate(2), // Closing soon
      applicationUrl: 'https://example.org/scholarships/national-merit-ug',
      sourceName: 'Higher Education Support Trust (Demo)',
      sourceUrl: 'https://example.org/notices/merit-ug-2026',
      applicationSteps: [
        'Verify your university eligibility on the official scholarship portal.',
        'Register using an active email address.',
        'Enter academic records, enrollment letter, and household income summary.',
        'Review every field before submitting prior to the deadline.',
      ],
      tags: ['Undergraduate', 'Full Tuition', 'Stipend'],
      categoryDetails: {
        institution: 'Higher Education Support Trust (Demo)',
        levelOfStudy: 'Undergraduate (BS / 4-year)',
        fundingSummary: '100% Tuition + Monthly Stipend',
      },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 1 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'Women in STEM Postgraduate Fellowship (Demo)',
      category: 'Scholarships',
      benefitSummary: 'Covers master-level tuition fees, research lab grant, and annual conference travel support.',
      description:
        'A fictional fellowship opportunity designed to support female scholars pursuing MS/MPhil degrees in Computer Science, Data Engineering, Renewable Energy, or Biotechnology.',
      city: 'Islamabad',
      coverage: 'Islamabad & Partner Campuses',
      eligibility: 'Female candidates holding a 4-year BS degree in a STEM discipline with minimum CGPA 3.0/4.0.',
      deadline: relativeDate(30), // Upcoming
      applicationUrl: 'https://example.org/scholarships/women-in-stem-ms',
      sourceName: 'Capital Research Endowment (Demo)',
      sourceUrl: 'https://example.org/notices/women-stem-2026',
      applicationSteps: [
        'Confirm your chosen postgraduate program is on the participating list.',
        'Prepare a concise statement of purpose (500–750 words).',
        'Upload academic transcripts and two recommendation letters on the official site.',
      ],
      tags: ['Postgraduate', 'STEM', 'Fellowship'],
      categoryDetails: {
        institution: 'Capital Research Endowment (Demo)',
        levelOfStudy: 'Master / MPhil',
        fundingSummary: 'Tuition + Research Grant',
      },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 3 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'Vocational Skills Tuition Grant — Youth Batch (Demo)',
      category: 'Scholarships',
      benefitSummary: 'Free 6-month training fee waiver and starter toolkit allowance for selected trade programs.',
      description:
        'Demonstration record showing support opportunities for technical and vocational learners across Balochistan and Sindh.',
      city: 'Quetta',
      coverage: 'Quetta & Surrounding Districts',
      eligibility: 'Ages 18–30 with Matric or Intermediate qualification and active interest in technical trades.',
      deadline: relativeDate(0), // Closes today!
      applicationUrl: 'https://example.org/scholarships/vocational-grant',
      sourceName: 'Skills Development Board (Demo)',
      sourceUrl: 'https://example.org/notices/vocational-grant-2026',
      applicationSteps: [
        'Check the list of accredited training institutes.',
        'Select your primary trade course on the official form.',
        'Submit your completed application before end of day.',
      ],
      tags: ['Vocational', 'Fee Waiver'],
      categoryDetails: {
        institution: 'Skills Development Board (Demo)',
        levelOfStudy: 'Diploma / Certificate',
        fundingSummary: 'Full Training Waiver',
      },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 4 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },

    // --- ADMISSIONS ---
    {
      title: 'Spring 2027 Undergraduate Admissions — CS & Engineering (Demo)',
      category: 'Admissions',
      benefitSummary: 'Merit-based admission to accredited BS programs with hostel accommodation and lab facilities.',
      description:
        'Demonstration admission announcement for undergraduate Computer Science, Software Engineering, and Electrical Engineering programs.',
      city: 'Lahore',
      coverage: 'Lahore Campus',
      eligibility: 'Minimum 60% marks in HSSC (Pre-Engineering / ICS) or equivalent A-Level qualification.',
      deadline: relativeDate(12), // Upcoming
      applicationUrl: 'https://example.org/admissions/spring-2027-ug',
      sourceName: 'Model University of Science & Tech (Demo)',
      sourceUrl: 'https://example.org/notices/spring-admissions-2027',
      applicationSteps: [
        'Read the official admission prospectus and fee schedule.',
        'Create an applicant account on the university admission portal.',
        'Select up to three preferred degree programs in priority order.',
        'Pay the processing fee and download the entry-test admit card.',
      ],
      tags: ['Undergraduate', 'Spring Intake', 'Engineering'],
      categoryDetails: {
        institution: 'Model University of Science & Tech (Demo)',
        programme: 'BS Computer Science / Software & Electrical Engineering',
        intake: 'Spring 2027',
      },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 2 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'MS Data Science & AI — Evening Cohort Admissions (Demo)',
      category: 'Admissions',
      benefitSummary: 'Flexible evening classes designed for working professionals and recent computing graduates.',
      description:
        'Demonstration postgraduate admission notice detailing program structure, prerequisite coursework, and official submission instructions.',
      city: 'Faisalabad',
      coverage: 'Faisalabad',
      eligibility: '16 years of education in CS, IT, Mathematics, or related quantitative discipline.',
      deadline: relativeDate(5), // Closing soon
      applicationUrl: 'https://example.org/admissions/ms-data-science-evening',
      sourceName: 'Chenab Institute of Technology (Demo)',
      sourceUrl: 'https://example.org/notices/ms-ds-2027',
      applicationSteps: [
        'Review prerequisite courses and evening class timings on the official portal.',
        'Submit the online admission form along with scanned transcripts.',
        'Check test/interview scheduling updates via the portal.',
      ],
      tags: ['Postgraduate', 'Evening', 'Data Science'],
      categoryDetails: {
        institution: 'Chenab Institute of Technology (Demo)',
        programme: 'MS Data Science & AI',
        intake: 'Spring 2027',
      },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 5 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },

    // --- OTHERS ---
    {
      title: 'National Full-Stack Cloud & DevOps Bootcamp (Demo)',
      category: 'Others',
      benefitSummary: 'Free 8-week instructor-led certification cohort with mentored capstone project and cloud exam voucher.',
      description:
        'Demonstration opportunity under the Others category covering public technology bootcamps, workshops, and professional certifications.',
      city: 'Nationwide',
      coverage: 'Online / Nationwide',
      eligibility: 'Students, freelancers, and early-career developers residing in Pakistan with basic Git and web skills.',
      deadline: relativeDate(10), // Upcoming
      applicationUrl: 'https://example.org/programs/cloud-devops-bootcamp',
      sourceName: 'Digital Skills Alliance (Demo)',
      sourceUrl: 'https://example.org/notices/cloud-cohort-2026',
      applicationSteps: [
        'Review the weekly time commitment (8–10 hours/week).',
        'Complete the short online registration form.',
        'Attempt the optional baseline readiness quiz to help with track placement.',
      ],
      tags: ['Bootcamp', 'Online', 'Certification'],
      categoryDetails: { subtype: 'Training Bootcamp' },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 1 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'Youth Innovation Grant & Civic Hackathon (Demo)',
      category: 'Others',
      benefitSummary: 'Seed micro-grants up to PKR 500,000 for winning student teams building community-impact prototypes.',
      description:
        'Demonstration competition notice welcoming interdisciplinary university and community teams focused on education access, healthcare triage, and climate resilience.',
      city: 'Nationwide',
      coverage: 'Nationwide (Finals in Islamabad)',
      eligibility: 'Teams of 2–4 participants aged 18–28 with an original project concept.',
      deadline: relativeDate(21), // Upcoming
      applicationUrl: 'https://example.org/programs/civic-hackathon-2026',
      sourceName: 'Pakistan Youth Lab (Demo)',
      sourceUrl: 'https://example.org/notices/civic-hackathon',
      applicationSteps: [
        'Form a team of 2–4 eligible members.',
        'Prepare a 1-page problem statement and proposed prototype overview.',
        'Submit your team registration through the official event portal.',
      ],
      tags: ['Hackathon', 'Grant', 'Youth'],
      categoryDetails: { subtype: 'Competition & Micro-Grant' },
      status: 'published',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 6 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },

    // --- NON-PUBLISHED RECORDS (verify strict draft/unpublished isolation!) ---
    {
      title: 'CONFIDENTIAL DRAFT — Graduate Finance Trainee (Demo Draft)',
      category: 'Jobs',
      benefitSummary: 'Internal draft listing not yet verified or released to public visitors.',
      description: 'This draft record must NEVER appear on public API endpoints or public pages.',
      city: 'Karachi',
      coverage: 'Karachi',
      eligibility: 'Pending verification from official advertisement.',
      deadline: relativeDate(20),
      applicationUrl: 'https://example.org/draft/finance-trainee',
      sourceName: 'Internal Draft Source (Demo)',
      sourceUrl: '',
      applicationSteps: ['Draft — verify source link before publishing.'],
      tags: ['Draft'],
      categoryDetails: { employer: 'Demo Corp', jobType: 'Trainee' },
      status: 'draft',
      isDemo: true,
      publishedAt: null,
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'PENDING REVIEW — Regional Research Fellowship (Demo Review)',
      category: 'Scholarships',
      benefitSummary: 'Awaiting administrator source check before publication.',
      description: 'Should only appear in the admin portal under the Review status.',
      city: 'Islamabad',
      coverage: 'Nationwide',
      eligibility: 'MPhil/PhD enrolled scholars.',
      deadline: relativeDate(28),
      applicationUrl: 'https://example.org/review/research-fellowship',
      sourceName: 'Review Queue Source (Demo)',
      sourceUrl: 'https://example.org/notices/review-fellowship',
      applicationSteps: ['Confirm deadline with official PDF notice before publishing.'],
      tags: ['Review'],
      categoryDetails: { institution: 'Demo Trust', levelOfStudy: 'PhD' },
      status: 'review',
      isDemo: true,
      publishedAt: null,
      createdBy: adminId,
      updatedBy: adminId,
    },
    {
      title: 'UNPUBLISHED — Archived Entry Test Portal (Demo Unpublished)',
      category: 'Admissions',
      benefitSummary: 'Temporarily withdrawn for deadline correction.',
      description: 'Unpublished record retained for administrative tracking only.',
      city: 'Lahore',
      coverage: 'Punjab',
      eligibility: 'Intermediate students.',
      deadline: relativeDate(15),
      applicationUrl: 'https://example.org/unpublished/entry-test',
      sourceName: 'Testing Board (Demo)',
      sourceUrl: '',
      applicationSteps: ['Withdrawn pending revised schedule.'],
      tags: ['Unpublished'],
      categoryDetails: { institution: 'Demo Board', programme: 'Entry Test' },
      status: 'unpublished',
      isDemo: true,
      publishedAt: new Date(now.getTime() - 10 * 86400000),
      createdBy: adminId,
      updatedBy: adminId,
    },
  ];
}

export async function seedDatabase({
  adminName = process.env.SEED_ADMIN_NAME || 'Site Administrator',
  adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.org',
  adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe!2026Strong',
  userName = process.env.SEED_USER_NAME || 'Demo Member',
  userEmail = process.env.SEED_USER_EMAIL || 'user@example.org',
  userPassword = process.env.SEED_USER_PASSWORD || 'UserDemo!2026',
  silent = false,
} = {}) {
  const email = adminEmail.trim().toLowerCase();
  let admin = await Administrator.findOne({ email });

  if (!admin) {
    const passwordHash = await hashPassword(adminPassword);
    admin = await Administrator.create({
      name: adminName,
      email,
      passwordHash,
      role: 'administrator',
      isActive: true,
    });
    if (!silent) {
      console.log(`Created administrator account: ${email}`);
    }
  } else if (!silent) {
    console.log(`Administrator account already exists: ${email}`);
  }

  // Seed demo regular user account for easy testing
  const uEmail = userEmail.trim().toLowerCase();
  let demoUser = await User.findOne({ email: uEmail });
  if (!demoUser) {
    const userHash = await hashPassword(userPassword);
    demoUser = await User.create({
      name: userName,
      email: uEmail,
      passwordHash: userHash,
      role: 'user',
      isActive: true,
    });
    if (!silent) {
      console.log(`Created demo user account: ${uEmail}`);
    }
  }

  const demoRecords = buildDemoOpportunities(admin._id);
  let inserted = 0;
  let skipped = 0;

  for (const record of demoRecords) {
    const existing = await Opportunity.findOne({ title: record.title });
    if (existing) {
      skipped += 1;
      continue;
    }
    const slug = await generateUniqueSlug(record.title, Opportunity);
    const created = await Opportunity.create({ ...record, slug });
    await AuditLog.create({
      action: created.status === 'published' ? 'PUBLISH' : 'CREATE',
      opportunity: created._id,
      opportunityTitle: created.title,
      administrator: admin._id,
      administratorEmail: admin.email,
      details: `Seeded fictional demonstration record (${created.status}).`,
    });
    inserted += 1;
  }

  if (!silent) {
    console.log(`Seed complete: ${inserted} inserted, ${skipped} already existed.`);
  }
  return { admin, inserted, skipped };
}

// Execute when run directly from CLI
const isDirectRun = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isDirectRun) {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Error: MONGODB_URI is not set in environment or server/.env.');
    process.exit(1);
  }
  connectDatabase(uri)
    .then(() => seedDatabase())
    .then(() => disconnectDatabase())
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error('Seed failed:', err.message);
      await disconnectDatabase();
      process.exit(1);
    });
}
