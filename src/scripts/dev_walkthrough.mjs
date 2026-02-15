import { processConsultationMessage } from '../services/consultationEngine.js';

const userId = 'devwalk_user';
const userEmail = 'devwalk@example.com';
const userName = 'DevTester';

const messages = [
  'I have stomach pain on the left side',
  "It's been 2 days and it's pretty severe, like 8/10",
  'Sharp pain, worse after eating and sometimes nausea',
];

const run = async () => {
  console.log('Starting interactive dev walkthrough...');
  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];
    console.log('\n---');
    console.log(`User: ${msg}`);
    try {
      const out = await processConsultationMessage(userId, userEmail, userName, msg);
      console.log('Response:');
      console.log(JSON.stringify(out, null, 2));
    } catch (err) {
      console.error('Error calling processConsultationMessage:', err && err.message ? err.message : err);
      process.exit(1);
    }
  }
  console.log('\nWalkthrough finished.');
};

run();
