/**
 * Test Script: Verify chatbot does NOT repeat questions
 * Scenario from screenshot: chest pain case
 * Expected: Bot should summarize, ask 1-2 follow-ups, then provide assessment
 */

import { processConsultationMessage } from '../services/consultationEngine.js';
import { sessionStorage } from '../services/sessionManager.js';

const userId = 'test_user_123';
const userEmail = 'test@example.com';
const userName = 'TestPatient';

const log = (title, obj) => {
  console.log(`\n${'═'.repeat(60)}`);
  console.log(`${title}`);
  console.log('═'.repeat(60));
  if (typeof obj === 'string') {
    console.log(obj);
  } else {
    console.log(JSON.stringify(obj, null, 2));
  }
};

const testScenario = async () => {
  // Clear any previous session
  sessionStorage.clearSession(userId, userEmail);

  log('SCENARIO: Chest Pain Case (from screenshot)', 'Starting fresh session');

  // Turn 1: User reports chest pain
  log('TURN 1: User Reports Symptom', 'Message: "I have chest pain since yesterday and it is about 8 out of 10"');
  const r1 = await processConsultationMessage(
    userId,
    userEmail,
    userName,
    'I have chest pain since yesterday and it is about 8 out of 10'
  );
  log('Bot Response', `Type: ${r1.type}\nResponse:\n${r1.response}`);

  // Verify it's either new_consultation or immediate assessment
  if (!['new_consultation', 'consultation_ongoing', 'assessment'].includes(r1.type)) {
    console.error(`❌ ERROR: Expected new_consultation/consultation_ongoing/assessment, got ${r1.type}`);
    return;
  }

  // Turn 2: User provides additional info
  if (r1.type !== 'assessment') {
    log('TURN 2: User Provides Details', 'Message: "It is sharp pain and started suddenly yesterday morning"');
    const r2 = await processConsultationMessage(
      userId,
      userEmail,
      userName,
      'It is sharp pain and started suddenly yesterday morning'
    );
    log('Bot Response', `Type: ${r2.type}\nResponse:\n${r2.response}`);

    // Check for re-asking of onset question
    if (r2.response && r2.response.includes("When did this symptom start")) {
      console.error(`❌ ERROR: Bot is re-asking onset question! This should NOT happen.`);
      return;
    }

    // If still not assessment, try one more turn
    if (r2.type !== 'assessment') {
      log('TURN 3: User Confirms Info', 'Message: "I also feel nauseous and short of breath"');
      const r3 = await processConsultationMessage(
        userId,
        userEmail,
        userName,
        'I also feel nauseous and short of breath'
      );
      log('Bot Response', `Type: ${r3.type}\nResponse:\n${r3.response}`);

      // Check for re-asking
      if (r3.response && r3.response.includes("When did this symptom start")) {
        console.error(`❌ ERROR: Bot is re-asking onset question! This should NOT happen.`);
        return;
      }

      if (r3.type === 'assessment') {
        log('✅ SUCCESS', `Assessment provided on turn 3 without repeating questions!`);
        verifyAssessmentContent(r3.response);
      } else {
        console.error(`❌ ERROR: Expected assessment by turn 3, got ${r3.type}`);
      }
    } else {
      log('✅ SUCCESS', `Assessment provided on turn 2 without repeating questions!`);
      verifyAssessmentContent(r2.response);
    }
  } else {
    log('✅ SUCCESS', `Immediate assessment provided on turn 1!`);
    verifyAssessmentContent(r1.response);
  }
};

const verifyAssessmentContent = (response) => {
  const hasAssessment = response.includes('Assessment Summary');
  const hasCauses = response.includes('could be related') || response.includes('cause');
  const hasSolutions = response.includes('What you can do') || response.includes('home');
  const hasWarnings = response.includes('When to seek immediate medical care') || response.includes('⚠️');

  log('Assessment Content Verification', [
    `Contains "Assessment Summary": ${hasAssessment ? '✅' : '❌'}`,
    `Contains possible causes: ${hasCauses ? '✅' : '❌'}`,
    `Contains solutions: ${hasSolutions ? '✅' : '❌'}`,
    `Contains warnings: ${hasWarnings ? '✅' : '❌'}`
  ].join('\n'));

  if (hasAssessment && hasCauses && hasSolutions && hasWarnings) {
    console.log(`\n✅ ALL CHECKS PASSED: Bot provides complete assessment with all required sections!`);
  } else {
    console.log(`\n⚠️ WARNING: Some assessment sections missing`);
  }
};

await testScenario();
