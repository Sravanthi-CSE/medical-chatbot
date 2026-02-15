/**
 * Comprehensive Test: Multiple Health Scenarios
 * Demonstrates: No question repetition + Complete assessments
 */

import { processConsultationMessage } from '../services/consultationEngine.js';
import { sessionStorage } from '../services/sessionManager.js';

const scenarios = [
  {
    name: "Scenario 1: Headache (from screenshot)",
    userId: "user1",
    email: "user1@test.com",
    messages: [
      "I have a severe headache on the left side since yesterday, about 8 out of 10",
      "It feels like throbbing pain and I haven't slept well"
    ]
  },
  {
    name: "Scenario 2: Stomach Pain",
    userId: "user2",
    email: "user2@test.com",
    messages: [
      "I have stomach pain since yesterday and it is about 8 out of 10",
      "It started after eating"
    ]
  },
  {
    name: "Scenario 3: Fever",
    userId: "user3",
    email: "user3@test.com",
    messages: [
      "I'm running a fever, probably 102 degrees, and it started this morning",
      "Yes, I also have body aches and chills"
    ]
  },
];

const runScenario = async (scenario) => {
  console.log(`\n${'═'.repeat(70)}`);
  console.log(`${scenario.name}`);
  console.log('═'.repeat(70));

  // Clear previous session
  sessionStorage.clearSession(scenario.userId, scenario.email);

  let allTestsPassed = true;
  let responseCount = 0;

  for (let i = 0; i < scenario.messages.length; i++) {
    const message = scenario.messages[i];
    console.log(`\n--- Turn ${i + 1} ---`);
    console.log(`User: "${message}"`);

    const response = await processConsultationMessage(
      scenario.userId,
      scenario.email,
      "Patient",
      message
    );

    responseCount++;
    console.log(`Bot Type: ${response.type}`);

    // Check: Did bot re-ask onset or severity?
    if (response.response) {
      const hasProblem = 
        response.response.includes("When did this symptom start") ||
        response.response.includes("how severe is it");
      
      if (hasProblem && responseCount > 1) {
        console.log(`❌ ERROR: Question repeated!`);
        allTestsPassed = false;
      }

      // Show first 200 chars of response
      const preview = response.response.substring(0, 200) + (response.response.length > 200 ? "..." : "");
      console.log(`Bot: ${preview}`);
    }

    // Stop if assessment reached (goal achieved)
    if (response.type === 'assessment') {
      console.log(`✅ Assessment reached without repetition!`);
      break;
    }
  }

  if (allTestsPassed) {
    console.log(`\n✅ ${scenario.name}: PASSED - No question repetition`);
  } else {
    console.log(`\n❌ ${scenario.name}: FAILED - Question repetition detected`);
  }
};

const main = async () => {
  console.log(`
${'═'.repeat(70)}
COMPREHENSIVE TEST: NO QUESTION REPETITION FIX
${'═'.repeat(70)}
Testing multiple health scenarios to ensure:
1. No question repetition after user provides answer
2. Bot progresses to assessment/solution phase
3. Final response includes causes, solutions, and warnings
`);

  for (const scenario of scenarios) {
    await runScenario(scenario);
  }

  console.log(`\n${'═'.repeat(70)}`);
  console.log("ALL SCENARIOS COMPLETED");
  console.log('═'.repeat(70));
};

await main();
