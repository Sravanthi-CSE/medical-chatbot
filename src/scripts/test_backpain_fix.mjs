/**
 * Test: Back Pain Scenario from Screenshot
 * Verifies: No question repetition for "since from morning" onset
 */

import { processConsultationMessage } from '../services/consultationEngine.js';
import { sessionStorage } from '../services/sessionManager.js';

const userId = 'backpain_user';
const userEmail = 'backpain@test.com';
const userName = 'TestUser';

const log = (title, text) => {
  console.log(`\n${'═'.repeat(70)}`);
  console.log(`${title}`);
  console.log('═'.repeat(70));
  console.log(text);
};

const testBackPainScenario = async () => {
  // Clear session
  sessionStorage.clearSession(userId, userEmail);

  log('TEST SCENARIO: Back Pain (from screenshot)', 'Testing fix for "since from morning" onset detection');

  // Turn 1: Report back pain
  log('TURN 1: User Reports Symptom', 'Message: "I have back pain"');
  const r1 = await processConsultationMessage(userId, userEmail, userName, 'I have back pain');
  
  console.log(`Type: ${r1.type}`);
  console.log(`Response preview: ${r1.response.substring(0, 200)}...`);
  
  // Verify it asks onset question
  if (!r1.response.includes("When did this symptom start")) {
    console.error('❌ ERROR: Should ask onset question on first symptom report');
    return;
  }
  console.log('✅ Correctly asked onset question');

  // Turn 2: User answers with "since from morning and it was sudden pain"
  log('TURN 2: User Answers with Onset', 'Message: "since from morning and it was a sudden pain"');
  const r2 = await processConsultationMessage(
    userId,
    userEmail,
    userName,
    'since from morning and it was a sudden pain'
  );
  
  console.log(`Type: ${r2.type}`);
  console.log(`Response preview: ${r2.response.substring(0, 300)}...`);
  
  // CHECK 1: Should NOT repeat onset question
  if (r2.response.includes("When did this symptom start")) {
    console.error('❌ FAILURE: Bot is re-asking onset question! This is the bug!');
    console.error('Full response:', r2.response);
    return;
  }
  console.log('✅ CORRECT: Did not re-ask onset question');

  // CHECK 2: Should have recognized "since from morning" as onset
  if (r2.response.includes("morning") || r2.response.includes("from morning")) {
    console.log('✅ Recognized onset timing (morning)');
  }

  // CHECK 3: Should either ask next question or provide assessment
  const isValidResponse = 
    r2.type === 'consultation_ongoing' || 
    r2.type === 'assessment';
  
  if (!isValidResponse) {
    console.error(`❌ ERROR: Expected consultation_ongoing or assessment, got ${r2.type}`);
    return;
  }
  console.log(`✅ Correct response type: ${r2.type}`);

  // Turn 3: Additional info if needed
  if (r2.type === 'consultation_ongoing') {
    log('TURN 3: User Provides More Detail', 'Message: "it is quite severe, maybe 7 or 8"');
    const r3 = await processConsultationMessage(
      userId,
      userEmail,
      userName,
      'it is quite severe, maybe 7 or 8'
    );
    
    console.log(`Type: ${r3.type}`);

    // Should NOT ask onset or severity again
    if (r3.response.includes("When did this symptom start") || 
        r3.response.includes("On a scale of 1-10")) {
      console.error('❌ FAILURE: Still re-asking questions!');
      return;
    }
    console.log('✅ CORRECT: Did not re-ask onset or severity');

    // Should provide assessment eventually
    console.log(`Response includes assessment info: ${r3.response.includes('could be related') ? '✅ Yes' : '⚠️ Maybe'}`);
  }

  log('✅ TEST PASSED', 'Back pain scenario works correctly without question repetition');
};

await testBackPainScenario();
