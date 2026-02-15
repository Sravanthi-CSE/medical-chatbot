import assert from 'assert';
import { processConsultationMessage, getConsultationSummary } from '../services/consultationEngine.js';
import { sessionStorage } from '../services/sessionManager.js';
import { getNextQuestionsNeeded } from '../services/responseBuilder.js';

const userId = 'unit_test_user';
const userEmail = 'unit_test@example.com';
const userName = 'UnitTester';

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const run = async () => {
  console.log('Running unit tests...');

  // Clean any existing session
  try { sessionStorage.clearSession(userId, userEmail); } catch (e) {}

  // 1) Send initial message with symptom + onset + severity
  const msg1 = 'I have stomach pain since yesterday and it is about 8 out of 10';
  const res1 = await processConsultationMessage(userId, userEmail, userName, msg1);
  console.log('Step 1 response type:', res1.type);

  // Allow async saves
  await sleep(50);

  const session1 = sessionStorage.loadSession(userId, userEmail);
  assert(session1 && session1.isActive, 'Session should be active after initial symptom');
  assert(session1.primarySymptom && session1.primarySymptom.includes('stomach'), 'Primary symptom should be stomach');
  const onset = session1.getData('symptomOnset');
  const severity = session1.getData('symptomSeverity');
  assert(onset, 'Onset should be recorded');
  assert(severity, 'Severity should be recorded');

  // 2) Send a short follow-up repeating onset; engine must NOT re-ask onset
  const msg2 = 'it started yesterday';
  const res2 = await processConsultationMessage(userId, userEmail, userName, msg2);
  await sleep(50);
  const session2 = sessionStorage.loadSession(userId, userEmail);

  // next questions needed should NOT include symptomOnset
  const next = getNextQuestionsNeeded(session2).map(q => q.category);
  assert(!next.includes('symptomOnset'), 'Onset question should not be in next questions');

  // 3) Ensure summary contains onset and severity
  const summaryResp = getConsultationSummary(userId, userEmail);
  assert(summaryResp.type === 'summary', 'Should be able to get consultation summary');
  assert(summaryResp.summary && summaryResp.summary.includes('When'), 'Summary should include onset info');

  console.log('All unit tests passed');
  process.exit(0);
};

run().catch((err) => {
  console.error('Unit tests failed:', err && err.message ? err.message : err);
  process.exit(2);
});
