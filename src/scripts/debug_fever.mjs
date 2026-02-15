#!/usr/bin/env node

/**
 * Debug: Fever Case Execution Trace
 */

import { processConsultationMessage } from '../services/consultationEngine.js';
import { analyzeUserMessage } from '../services/responseBuilder.js';

console.log('=== FEVER CASE DEBUG ===\n');

// Test message 2
const message2 = 'I have had it since this morning, my temperature is 102.5';
console.log('Test message:', message2);
console.log('\nAnalyzing with analyzeUserMessage:');

const analysis = analyzeUserMessage(message2);
console.log(JSON.stringify(analysis, null, 2));

console.log('\n--- Processing Turn 1 ---');
const turn1 = await processConsultationMessage(
  'debug-fever',
  'debug@test.com',
  'Debug User',
  'I have a fever'
);
console.log('Turn 1 Response type:', turn1.type);

console.log('\n--- Processing Turn 2 ---');
const turn2 = await processConsultationMessage(
  'debug-fever',
  'debug@test.com',
  'Debug User',
  message2
);
console.log('Turn 2 Response type:', turn2.type);
console.log('Turn 2 Response (first 300 chars):', turn2.response.substring(0, 300));
