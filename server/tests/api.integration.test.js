import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDatabase, disconnectDatabase } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { seedDatabase } from '../scripts/seed.js';

const ADMIN_EMAIL = 'testadmin@example.org';
const ADMIN_PASSWORD = 'StrongTestPassword!2026';

let mongod;
let app;
let adminCookie;
let createdDraftId;

describe('CareerCompass API Integration Tests (TC-001 to TC-011 + Security)', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create();
    await connectDatabase(mongod.getUri());
    await seedDatabase({
      adminName: 'Test Admin',
      adminEmail: ADMIN_EMAIL,
      adminPassword: ADMIN_PASSWORD,
      silent: true,
    });
    app = createApp();
  });

  after(async () => {
    await disconnectDatabase();
    if (mongod) await mongod.stop();
  });

  it('Health check reports connected database', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.database, 'connected');
  });

  it('TC-001 & TC-002: Public home page returns only published active listings with required card fields', async () => {
    const res = await request(app).get('/api/opportunities?limit=50');
    assert.equal(res.status, 200);
    assert.ok(res.body.data.length > 0);

    for (const item of res.body.data) {
      assert.equal(item.status, 'published');
      assert.ok(item.title);
      assert.ok(item.category);
      assert.ok(item.benefitSummary);
      assert.ok(['upcoming', 'closing_soon', 'not_specified'].includes(item.deadlineStatus));
    }

    // Must not expose drafts or expired items by default
    const titles = res.body.data.map((i) => i.title);
    assert.ok(!titles.some((t) => t.includes('CONFIDENTIAL DRAFT')));
    assert.ok(!titles.some((t) => t.includes('PENDING REVIEW')));
    assert.ok(!titles.some((t) => t.includes('UNPUBLISHED')));
    assert.ok(!titles.some((t) => t.includes('Demo - Expired')));
  });

  it('Includes expired records only when explicitly requested', async () => {
    const res = await request(app).get('/api/opportunities?deadlineState=expired');
    assert.equal(res.status, 200);
    assert.ok(res.body.data.some((item) => item.deadlineStatus === 'expired'));
  });

  it('Returns all 5 controlled categories with active counts', async () => {
    const res = await request(app).get('/api/categories');
    assert.equal(res.status, 200);
    const names = res.body.data.map((c) => c.name);
    assert.deepEqual(names, ['Jobs', 'Government Forms', 'Scholarships', 'Admissions', 'Others']);
  });

  it('TC-003: Detail endpoint returns full published opportunity and hides drafts (404)', async () => {
    const listRes = await request(app).get('/api/opportunities?limit=1');
    const slug = listRes.body.data[0].slug;

    const detailRes = await request(app).get(`/api/opportunities/${slug}`);
    assert.equal(detailRes.status, 200);
    assert.equal(detailRes.body.data.slug, slug);
    assert.ok('applicationUrl' in detailRes.body.data);
    assert.ok(Array.isArray(detailRes.body.data.applicationSteps));

    // Draft record must return 404 publicly
    const draftRes = await request(app).get('/api/opportunities/confidential-draft-graduate-finance-trainee-demo-draft');
    assert.equal(draftRes.status, 404);
  });

  it('TC-004 & TC-005: Search is case-insensitive and matches real database records', async () => {
    const lower = await request(app).get('/api/opportunities?q=teacher');
    const upper = await request(app).get('/api/opportunities?q=TEACHER');
    assert.equal(lower.status, 200);
    assert.equal(upper.status, 200);
    assert.ok(lower.body.data.length >= 1);
    assert.equal(lower.body.pagination.total, upper.body.pagination.total);
    assert.ok(lower.body.data.some((i) => i.title.toLowerCase().includes('teacher')));
  });

  it('TC-006 & TC-007: Combines category, city, and keyword filters with AND semantics and supports clearing', async () => {
    const combined = await request(app).get('/api/opportunities?category=Jobs&city=Karachi&q=teacher');
    assert.equal(combined.status, 200);
    assert.equal(combined.body.data.length, 1);
    assert.equal(combined.body.data[0].category, 'Jobs');
    assert.equal(combined.body.data[0].city, 'Karachi');

    const cleared = await request(app).get('/api/opportunities?limit=50');
    assert.ok(cleared.body.pagination.total > combined.body.pagination.total);
  });

  it('Security: Blocks unauthenticated and invalid-token access to admin routes', async () => {
    const noAuth = await request(app).get('/api/admin/opportunities');
    assert.equal(noAuth.status, 401);

    const badToken = await request(app)
      .get('/api/admin/opportunities')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(badToken.status, 401);

    const postNoAuth = await request(app).post('/api/admin/opportunities').send({ title: 'Hack' });
    assert.equal(postNoAuth.status, 401);
  });

  it('Security: Rejects wrong admin password with generic message', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: 'WrongPassword123' });
    assert.equal(res.status, 401);
    assert.equal(res.body.error.message, 'Invalid email or password.');
  });

  it('Admin signs in and receives HttpOnly session cookie', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD });
    assert.equal(res.status, 200);
    assert.ok(res.body.data.admin.email === ADMIN_EMAIL);
    assert.equal(res.body.data.admin.passwordHash, undefined);
    const cookies = res.headers['set-cookie'];
    assert.ok(cookies && cookies.some((c) => c.startsWith('cc_admin_session=') && c.includes('HttpOnly')));
    adminCookie = cookies[0].split(';')[0];

    const meRes = await request(app).get('/api/auth/me').set('Cookie', adminCookie);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.admin.email, ADMIN_EMAIL);
  });

  it('TC-008: Admin create rejects incomplete record and unsafe URL with field-level messages', async () => {
    const res = await request(app)
      .post('/api/admin/opportunities')
      .set('Cookie', adminCookie)
      .send({
        title: '   ',
        category: 'InvalidCategory',
        benefitSummary: '',
        applicationUrl: 'javascript:alert(1)',
        deadline: 'not-a-date',
      });
    assert.equal(res.status, 400);
    assert.ok(res.body.error.fieldErrors.title);
    assert.ok(res.body.error.fieldErrors.category);
    assert.ok(res.body.error.fieldErrors.benefitSummary);
    assert.ok(res.body.error.fieldErrors.applicationUrl);
    assert.ok(res.body.error.fieldErrors.deadline);
  });

  it('TC-009: Admin creates a valid draft and it stays hidden publicly', async () => {
    const res = await request(app)
      .post('/api/admin/opportunities')
      .set('Cookie', adminCookie)
      .send({
        title: 'Integration Test Analyst Role',
        category: 'Jobs',
        benefitSummary: 'Paid test role for automated verification.',
        city: 'Islamabad',
        deadline: '2027-06-30',
        applicationUrl: 'https://example.org/apply/integration-analyst',
        sourceName: 'Automated QA Org',
        applicationSteps: ['Open link', 'Submit form'],
        status: 'draft',
      });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.status, 'draft');
    createdDraftId = res.body.data._id;

    const pubSearch = await request(app).get('/api/opportunities?q=Integration%20Test%20Analyst');
    assert.equal(pubSearch.body.data.length, 0);
  });

  it('TC-010: Admin publishes the draft and it immediately appears publicly', async () => {
    const res = await request(app)
      .patch(`/api/admin/opportunities/${createdDraftId}/status`)
      .set('Cookie', adminCookie)
      .send({ status: 'published' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'published');
    assert.ok(res.body.data.publishedAt);

    const pubSearch = await request(app).get('/api/opportunities?q=Integration%20Test%20Analyst');
    assert.equal(pubSearch.body.data.length, 1);
  });

  it('Admin updates an existing record and rejects unsupported fields', async () => {
    const badPatch = await request(app)
      .patch(`/api/admin/opportunities/${createdDraftId}`)
      .set('Cookie', adminCookie)
      .send({ hackerField: 'oops' });
    assert.equal(badPatch.status, 400);

    const goodPatch = await request(app)
      .patch(`/api/admin/opportunities/${createdDraftId}`)
      .set('Cookie', adminCookie)
      .send({ benefitSummary: 'Updated benefit summary for QA verification.' });
    assert.equal(goodPatch.status, 200);
    assert.equal(goodPatch.body.data.benefitSummary, 'Updated benefit summary for QA verification.');
  });

  it('TC-011: Admin unpublishes the record and it disappears from public results', async () => {
    const res = await request(app)
      .patch(`/api/admin/opportunities/${createdDraftId}/status`)
      .set('Cookie', adminCookie)
      .send({ status: 'unpublished' });
    assert.equal(res.status, 200);
    assert.equal(res.body.data.status, 'unpublished');

    const pubSearch = await request(app).get('/api/opportunities?q=Integration%20Test%20Analyst');
    assert.equal(pubSearch.body.data.length, 0);
  });

  it('Admin stats and audit logs return real persisted data', async () => {
    const statsRes = await request(app).get('/api/admin/stats').set('Cookie', adminCookie);
    assert.equal(statsRes.status, 200);
    assert.ok(statsRes.body.data.totals.total >= 18);
    assert.ok(statsRes.body.data.totals.published >= 14);

    const logsRes = await request(app).get('/api/admin/audit-logs').set('Cookie', adminCookie);
    assert.equal(logsRes.status, 200);
    assert.ok(logsRes.body.data.length > 0);
  });

  it('User registration, bookmark saving, submission review workflow, and RBAC separation', async () => {
    // 1. Register new regular user
    const regRes = await request(app).post('/api/auth/register').send({
      name: 'Ayesha Student',
      email: 'ayesha@example.org',
      password: 'UserPassword!2026',
      confirmPassword: 'UserPassword!2026',
    });
    assert.equal(regRes.status, 201);
    assert.equal(regRes.body.data.account.role, 'user');
    const userCookie = regRes.headers['set-cookie'][0].split(';')[0];

    // 2. Verify session endpoint returns user cleanly (no 401)
    const sessionRes = await request(app).get('/api/auth/session').set('Cookie', userCookie);
    assert.equal(sessionRes.status, 200);
    assert.equal(sessionRes.body.data.authenticated, true);
    assert.equal(sessionRes.body.data.account.role, 'user');

    // 3. Regular user MUST NOT access admin routes (403 Forbidden)
    const forbiddenAdmin = await request(app).get('/api/admin/opportunities').set('Cookie', userCookie);
    assert.equal(forbiddenAdmin.status, 403);

    // 4. User saves (bookmarks) a published opportunity
    const listRes = await request(app).get('/api/opportunities?limit=1');
    const targetOppId = listRes.body.data[0]._id;
    const saveRes = await request(app)
      .post(`/api/user/saved/${targetOppId}`)
      .set('Cookie', userCookie);
    assert.equal(saveRes.status, 200);
    assert.equal(saveRes.body.data.saved, true);

    const savedList = await request(app).get('/api/user/saved').set('Cookie', userCookie);
    assert.equal(savedList.status, 200);
    assert.equal(savedList.body.data.length, 1);

    // 5. User submits a new opportunity -> MUST enter 'review' state (not auto-published)
    const submitRes = await request(app)
      .post('/api/user/submissions')
      .set('Cookie', userCookie)
      .send({
        title: 'Community Python Study Grant',
        category: 'Scholarships',
        benefitSummary: 'Free Python bootcamp seat and learning voucher.',
        city: 'Nationwide',
        applicationUrl: 'https://example.org/grants/python-study',
        sourceName: 'Open Learning Trust',
        applicationSteps: ['Open portal', 'Fill application'],
      });
    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.data.status, 'review');

    // Confirm NOT visible publicly yet
    const beforeApproval = await request(app).get('/api/opportunities?q=Community%20Python%20Study%20Grant');
    assert.equal(beforeApproval.body.data.length, 0);

    // Confirm visible in user's own submissions list
    const mySubs = await request(app).get('/api/user/submissions').set('Cookie', userCookie);
    assert.equal(mySubs.status, 200);
    assert.equal(mySubs.body.data.length, 1);
    assert.equal(mySubs.body.data[0].status, 'review');

    // 6. Admin approves & publishes user's submission -> now visible publicly
    const approveRes = await request(app)
      .patch(`/api/admin/opportunities/${submitRes.body.data._id}/status`)
      .set('Cookie', adminCookie)
      .send({ status: 'published' });
    assert.equal(approveRes.status, 200);

    const afterApproval = await request(app).get('/api/opportunities?q=Community%20Python%20Study%20Grant');
    assert.equal(afterApproval.body.data.length, 1);

    // 7. Apply to an active opportunity (full on-site application workflow)
    const applyRes = await request(app)
      .post(`/api/opportunities/${submitRes.body.data.slug}/apply`)
      .set('Cookie', userCookie)
      .send({
        fullName: 'Ayesha Student',
        email: 'ayesha@example.org',
        phone: '+92 300 1234567',
        city: 'Lahore',
        qualification: 'BS Computer Science (Semester 6)',
        resumeUrl: 'https://example.org/resume/ayesha',
        coverMessage: 'I am excited to apply for this grant.',
      });
    assert.equal(applyRes.status, 201);
    assert.ok(applyRes.body.data.referenceId.startsWith('CC-'));

    // Duplicate application rejected with 409 Conflict
    const dupApply = await request(app)
      .post(`/api/opportunities/${submitRes.body.data.slug}/apply`)
      .set('Cookie', userCookie)
      .send({
        fullName: 'Ayesha Student',
        email: 'ayesha@example.org',
        qualification: 'BS Computer Science',
      });
    assert.equal(dupApply.status, 409);

    // Reject expired opportunity applications
    const expiredList = await request(app).get('/api/opportunities?deadlineState=expired');
    const expiredSlug = expiredList.body.data[0].slug;
    const expiredApply = await request(app)
      .post(`/api/opportunities/${expiredSlug}/apply`)
      .send({
        fullName: 'Late Applicant',
        email: 'late@example.org',
        qualification: 'Intermediate',
      });
    assert.equal(expiredApply.status, 400);

    // User sees their application in /api/user/applications
    const myApps = await request(app).get('/api/user/applications').set('Cookie', userCookie);
    assert.equal(myApps.status, 200);
    assert.equal(myApps.body.data.length, 1);
    assert.equal(myApps.body.data[0].referenceId, applyRes.body.data.referenceId);

    // Admin reviews & shortlists the application
    const adminApps = await request(app).get('/api/admin/applications').set('Cookie', adminCookie);
    assert.equal(adminApps.status, 200);
    assert.ok(adminApps.body.data.length >= 1);

    const shortlistRes = await request(app)
      .patch(`/api/admin/applications/${applyRes.body.data._id}`)
      .set('Cookie', adminCookie)
      .send({ status: 'shortlisted', reviewerNote: 'Strong academic profile.' });
    assert.equal(shortlistRes.status, 200);
    assert.equal(shortlistRes.body.data.status, 'shortlisted');
  });
});
