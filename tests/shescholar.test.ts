import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { SheScholarDatabase } from '../server/db.js';
import { createSheScholarApp } from '../server/app.js';
import { evaluateEligibility } from '../server/eligibility.js';
import {
  buildOpportunityEmbeddingText,
  buildTermFrequencyVector,
  computeRecommendations,
  extractVoiceIntent,
} from '../server/recommendation.js';

function startTestServer() {
  const database = new SheScholarDatabase(':memory:');
  const app = createSheScholarApp(database);
  const server = http.createServer(app);
  return new Promise<{ baseUrl: string; close: () => Promise<void>; database: SheScholarDatabase }>((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        database,
        close: () => new Promise((res) => server.close(() => res())),
      });
    });
  });
}

test('Eligibility Engine: matching, non-matching, missing info, and boundary values', () => {
  const db = new SheScholarDatabase(':memory:');
  const pragati = db.getOpportunityById('opp-aicte-pragati')!;
  assert.ok(pragati);

  // 1. Matching student with income provided
  const matchingRes = evaluateEligibility(
    {
      gender: 'Female',
      educationLevel: 'Undergraduate',
      degree: 'B.Tech',
      branch: 'Artificial Intelligence & Machine Learning',
      year: '3rd Year',
      cgpa: 8.4,
      incomeRange: '2.5 - 5 Lakhs',
      state: 'Andhra Pradesh',
    },
    pragati
  );
  assert.equal(matchingRes.classification, 'MATCH');

  // 2. Missing income info -> PARTIAL_MATCH, never rejected
  const missingIncomeRes = evaluateEligibility(
    {
      gender: 'Female',
      educationLevel: 'Undergraduate',
      degree: 'B.Tech',
      branch: 'Artificial Intelligence & Machine Learning',
      year: '3rd Year',
      cgpa: 8.4,
      incomeRange: '',
      state: 'Andhra Pradesh',
    },
    pragati
  );
  assert.equal(missingIncomeRes.classification, 'PARTIAL_MATCH');
  assert.ok(
    missingIncomeRes.missingConditions.some((m) => m.includes('Income information required'))
  );

  // 3. Non-matching student (Male for Female-only scheme)
  const nonMatchingRes = evaluateEligibility(
    {
      gender: 'Male',
      educationLevel: 'Undergraduate',
      degree: 'B.Tech',
      branch: 'Computer Science',
      year: '3rd Year',
      cgpa: 8.4,
      incomeRange: '2.5 - 5 Lakhs',
    },
    pragati
  );
  assert.equal(nonMatchingRes.classification, 'DOES_NOT_MATCH');

  // 4. Boundary value check on CGPA
  const fellowship = db.getOpportunityById('opp-ai-research-fellowship')!;
  const boundaryOk = evaluateEligibility(
    {
      gender: 'Female',
      educationLevel: 'Undergraduate',
      degree: 'B.Tech',
      branch: 'Artificial Intelligence & Machine Learning',
      year: '3rd Year',
      cgpa: 8.0,
    },
    fellowship
  );
  assert.equal(boundaryOk.classification, 'MATCH');
});

test('Recommendation Engine: NLP semantic matching, branch matching, and expired filtering', () => {
  const db = new SheScholarDatabase(':memory:');
  const all = db.getAllOpportunities();
  const profile = {
    gender: 'Female',
    educationLevel: 'Undergraduate',
    degree: 'B.Tech',
    branch: 'Artificial Intelligence & Machine Learning',
    year: '3rd Year',
    state: 'Andhra Pradesh',
    cgpa: 8.4,
    interests: ['Artificial Intelligence', 'Python', 'Research'],
    preferences: ['Scholarships', 'Fellowships', 'Internships'],
  };

  const recs = computeRecommendations(profile, all, db.embeddingCache, new Set(), new Map());
  assert.ok(recs.length > 5);
  // Expired NMMS scheme must NOT appear in recommendations
  assert.equal(recs.some((r) => r.opportunity.id === 'opp-school-nmms'), false);
  // Pending verification must NOT appear in recommendations
  assert.equal(recs.some((r) => r.opportunity.id === 'opp-pending-community-workshop'), false);
  // AI Research Fellowship should have positive semantic similarity & explainable reasons
  const aiFellow = recs.find((r) => r.opportunity.id === 'opp-ai-research-fellowship');
  assert.ok(aiFellow);
  assert.ok(aiFellow.semanticSimilarity > 0.1);
  assert.ok(aiFellow.reasons.length > 0);

  // Voice intent parser check
  const intent = extractVoiceIntent(
    'I am a third year AI and ML student from Andhra Pradesh. Show me scholarships for girls.'
  );
  assert.equal(intent.type, 'Scholarship');
  assert.equal(intent.gender, 'Female');
  assert.equal(intent.state, 'Andhra Pradesh');
  assert.equal(intent.year, '3rd Year');

  // Embedding helper produces valid non-empty map
  const vec = buildTermFrequencyVector(buildOpportunityEmbeddingText(aiFellow.opportunity));
  assert.ok(Object.keys(vec).length > 5);
});

test('Authentication & Admin API security enforcement', async () => {
  const srv = await startTestServer();
  try {
    // Unauthorized profile access -> 401
    const unauthProfile = await fetch(`${srv.baseUrl}/api/profile`);
    assert.equal(unauthProfile.status, 401);

    // Register student
    const regRes = await fetch(`${srv.baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'ananya.test@college.edu.in',
        password: 'StrongPassword123',
        name: 'Ananya',
      }),
    });
    assert.equal(regRes.status, 201);
    const regJson = (await regRes.json()) as { token: string };
    assert.ok(regJson.token);

    // Student cannot access admin endpoint -> 403
    const studentAdminRes = await fetch(`${srv.baseUrl}/api/admin/opportunities`, {
      headers: { Authorization: `Bearer ${regJson.token}` },
    });
    assert.equal(studentAdminRes.status, 403);

    // Admin first-run claim & verify workflow
    const claimRes = await fetch(`${srv.baseUrl}/api/admin/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: 'AdminSecret2026' }),
    });
    assert.equal(claimRes.status, 201);
    const claimJson = (await claimRes.json()) as { token: string };

    // Verify pending opportunity as admin
    const verifyRes = await fetch(
      `${srv.baseUrl}/api/admin/opportunities/opp-pending-community-workshop/verify`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${claimJson.token}`,
        },
        body: JSON.stringify({
          verificationStatus: 'VERIFIED_ORGANIZATION',
          notes: 'Verified in test suite',
        }),
      }
    );
    assert.equal(verifyRes.status, 200);
    const verifyJson = (await verifyRes.json()) as { opportunity: { verificationStatus: string } };
    assert.equal(verifyJson.opportunity.verificationStatus, 'VERIFIED_ORGANIZATION');
  } finally {
    await srv.close();
  }
});
