/**
 * Consultation Engine
 * Orchestrates medical consultation flow using:
 * - SessionManager (state management per user)
 * - medicalLogic (symptom database and analysis)
 * - responseBuilder (structured response formatting)
 * - triageAssistant (Professional AI Medical Triage Protocol)
 *
 * Implements the Professional AI Medical Triage Assistant protocol
 * with structured data format and strict no-repetition rules.
 *
 * This is the PRIMARY service to use in ChatbotPage.jsx
 */

import { sessionStorage } from "./sessionManager.js";
import {
  buildMedicalResponse,
  generateAcknowledgment,
  analyzeUserMessage,
  getNextQuestionsNeeded,
  shouldProvideAssessment,
  buildEmergencyResponse,
  buildQuestionPrompt,
  buildMultiQuestionPrompt,
  buildAssessmentResponse,
} from "./responseBuilder.js";
import { analyzeMedicalQuery, medicalDatabase, analyticsTracker } from "./medicalLogic.js";
import { triageLogic, buildTriageResponse } from "./triageAssistant.js";

/**
 * Check for emergency symptoms that need immediate medical attention
 * REFINED: Requires BOTH a critical symptom AND urgent indicators (severe pain, difficulty, etc.)
 * to avoid false positives for routine reports like "I have chest pain since yesterday"
 */
const checkEmergencySymptoms = (message) => {
  const criticalSymptoms = [
    "chest pain",
    "difficulty breathing",
    "shortness of breath",
    "unable to breathe",
    "unconscious",
    "stroke",
    "heart attack",
    "choking",
    "severe bleeding",
    "poisoning",
    "can't move",
    "severe injury",
    "loss of consciousness",
    "suicidal",
    "suicide",
    "want to die",
    "severe allergic",
    "anaphylaxis",
    "can't swallow"
  ];

  // Urgent indicators that suggest true emergency
  const urgentIndicators = [
    "right now",
    "immediately",
    "emergency",
    "call 911",
    "hospital",
    "can't breathe",
    "severe",
    "unbearable",
    "extreme",
    "critical",
    "collapse",
    "died",
    "dying",
    "passing out",
  ];

  const lowerMessage = (message || "").toLowerCase();
  
  // Check for critical symptom
  const hasCriticalSymptom = criticalSymptoms.some(keyword => lowerMessage.includes(keyword));
  
  // Check for urgent indicator + critical symptom
  if (hasCriticalSymptom) {
    const hasUrgentIndicator = urgentIndicators.some(indicator => lowerMessage.includes(indicator));
    return hasUrgentIndicator;
  }

  return false;
};

/**
 * Analyze symptom severity from user message
 */
const analyzeSymptomSeverity = (userMessage) => {
  const message = (userMessage || "").toLowerCase();
  
  // Look for explicit severity numbers (1-10)
  const numberMatch = message.match(/\b([0-9]|10)\b/);
  if (numberMatch) {
    return Math.min(10, Math.max(1, parseInt(numberMatch[1])));
  }

  // Look for severity words
  if (message.match(/\b(severe|unbearable|extreme|worst|critical)\b/)) return 9;
  if (message.match(/\b(very bad|very severe|terrible)\b/)) return 8;
  if (message.match(/\b(bad|painful|difficult)\b/)) return 6;
  if (message.match(/\b(mild|slight|okay|manageable)\b/)) return 3;
  
  return 5; // Default middle severity
};

/**
 * Process a user message in the context of their session
 * This is the PRIMARY function to call from ChatbotPage.jsx
 *
 * @param {string} userId - User ID from auth context
 * @param {string} userEmail - User email from auth context
 * @param {string} userName - Display name
 * @param {string} userMessage - User's message
 * @returns {Object} Complete response object with message and metadata
 */
export const processConsultationMessage = async (
  userId,
  userEmail,
  userName,
  userMessage
) => {
  try {
    // ==================== 1. LOAD USER SESSION ====================
    let session = sessionStorage.loadSession(userId, userEmail);

    // If sessionStorage returned null/undefined, provide a minimal safe session
    // object so downstream logic does not throw. Prefer sessionStorage.createSession
    // when available (some implementations expose it), otherwise use a lightweight
    // in-memory fallback that mirrors the Session API used here.
    if (!session) {
      if (typeof sessionStorage.createSession === "function") {
        session = sessionStorage.createSession(userId, userEmail);
      } else {
        session = {
          isActive: false,
          primarySymptom: null,
          step: "start",
          lastUpdated: new Date(),
          collectedData: {},
          questionsAsked: new Set(),
          getData(key) {
            return this.collectedData ? this.collectedData[key] : undefined;
          },
          recordData(key, value) {
            this.collectedData = this.collectedData || {};
            this.collectedData[key] = value;
            try { this.questionsAsked.add(key); } catch (e) {}
          },
          markQuestionAsked(key) {
            try { this.questionsAsked.add(key); } catch (e) {}
          },
          start(sym) {
            this.isActive = true;
            this.primarySymptom = sym;
            this.lastUpdated = new Date();
          },
          nextStep() {
            this.step = "assessment";
          },
          generateSummary() {
            const parts = [];
            if (this.collectedData && this.collectedData.symptomOnset)
              parts.push(`When: ${this.collectedData.symptomOnset}`);
            if (this.collectedData && this.collectedData.symptomSeverity)
              parts.push(`Severity: ${this.collectedData.symptomSeverity}`);
            if (this.collectedData && this.collectedData.symptomLocation)
              parts.push(`Location: ${this.collectedData.symptomLocation}`);
            return parts.join('\n');
          },
        };
      }
    }

    // Verify user ownership (security check)
    if (!sessionStorage.verifyUserOwnership(userId, userEmail)) {
      return {
        type: "error",
        response: "Session verification failed. Please log in again.",
        priority: "high",
      };
    }

    // ==================== 2. INPUT VALIDATION ====================
    if (!userMessage || typeof userMessage !== "string") {
      return {
        type: "error",
        response: "I didn't catch that. Could you please rephrase?",
        priority: "normal",
      };
    }

    const message = userMessage.toLowerCase().trim();

    if (message.length < 2) {
      return {
        type: "empty",
        response: "Please tell me more about what you're experiencing.",
        priority: "normal",
      };
    }

    if (message.length > 5000) {
      return {
        type: "invalid",
        response:
          "That's quite detailed! Could you summarize your main symptom?",
        priority: "normal",
      };
    }

    // ==================== 3. EMERGENCY CHECK ====================
    if (checkEmergencySymptoms(userMessage)) {
      return {
        type: "emergency",
        response: buildEmergencyResponse(userName),
        priority: "critical",
        action: "emergency",
      };
    }

    // ==================== 4. GREETING RESPONSES ====================
    if (isGreeting(message)) {
      return {
        type: "greeting",
        response: getGreetingResponse(userName),
        priority: "normal",
      };
    }

    if (isThanks(message)) {
      return {
        type: "acknowledgment",
        response: getThankYouResponse(),
        priority: "normal",
      };
    }

    // ==================== 5. INITIAL SYMPTOM DETECTION ====================
    const detectedSymptoms = detectSymptoms(message);

    // NEW SESSION - User is reporting a symptom
    if (detectedSymptoms.length > 0 && !session.isActive) {
      const primarySymptom = detectedSymptoms[0];

      // Initialize session with symptom
      session.start(primarySymptom);
      session.lastUpdated = new Date();

      // Track analytics: new consultation reported
      try { analyticsTracker.addChat(primarySymptom, { type: 'query', symptom: primarySymptom }); } catch (e) {}

      // Analyze what info user already provided
      const detectedInfo = analyzeUserMessage(userMessage);
      if (detectedInfo.hasOnset) {
        session.recordData("symptomOnset", detectedInfo.onsetValue);
      }
      if (detectedInfo.hasSeverity) {
        session.recordData("symptomSeverity", detectedInfo.severityValue);
      }
      if (detectedInfo.hasLocation) {
        session.recordData("symptomLocation", detectedInfo.locationValue);
      }
      // TRIAGE PROTOCOL: Also capture temperature in new session
      if (detectedInfo.hasTemperature && detectedInfo.temperatureValue) {
        session.recordData("temperature", detectedInfo.temperatureValue);
      }

      // Save session
      sessionStorage.saveSession(session);

      // If the user already provided enough details in their initial message,
      // instead of immediately giving the assessment, ask a one-time confirmation
      // so the user can verify the captured details. This reduces repetition
      // while still letting the user confirm accuracy.
      try {
        if (shouldProvideAssessment(session)) {
          const summary = session.generateSummary();
          // If confirmation hasn't been asked yet, ask now and mark it
          if (!session.wasQuestionAsked || !session.wasQuestionAsked('confirmationAsked')) {
            try { session.markQuestionAsked && session.markQuestionAsked('confirmationAsked'); } catch (e) {}
            sessionStorage.saveSession(session);
            const confirmPrompt = `I heard: ${summary}. Is that correct?`;
            const response = buildMedicalResponse({
              acknowledgment: generateAcknowledgment('Based on what you\'ve told me:', session),
              summary: summary,
              nextQuestion: confirmPrompt,
              nextStep: 'question',
            });
            try { sessionStorage.saveSession(session); } catch (e) {}
            return {
              type: 'confirmation',
              symptom: primarySymptom,
              response: response,
              sessionStep: session.step,
            };
          }
          // If confirmation was already accepted, proceed to assessment
          if (session.wasQuestionAsked && session.wasQuestionAsked('confirmationAccepted')) {
            session.nextStep();
            sessionStorage.saveSession(session);
            let lookupSymptom = primarySymptom.toLowerCase();
            if (lookupSymptom === 'generalized body ache' || lookupSymptom === 'body pain' || lookupSymptom === 'body pains') 
              lookupSymptom = 'body ache';
            const normalizedSymptom = lookupSymptom.replace(/\s+/g, '_');
            const medicalData = medicalDatabase[normalizedSymptom] || medicalDatabase[lookupSymptom] || null;
            const response = medicalData
              ? buildAssessmentResponse(primarySymptom, summary, medicalData)
              : buildMedicalResponse({
                  acknowledgment: generateAcknowledgment('Based on what you\'ve told me:', session),
                  summary: summary,
                  nextStep: 'assessment',
                });
            try { analyticsTracker.addChat(primarySymptom, { type: 'assessment', symptom: primarySymptom }); } catch (e) {}
            return {
              type: 'assessment',
              symptom: primarySymptom,
              response: response,
              sessionStep: session.step,
            };
          }
        }
      } catch (e) {
        console.error('Error evaluating immediate-assessment readiness:', e);
      }

      // Build response
      const ack = generateAcknowledgment(
        `I understand you have ${primarySymptom}.`,
        session
      );
      const nextQuestions = getNextQuestionsNeeded(session);
      
      // BULLETPROOF: Filter out any question if we already have that data
      const filteredQuestions = nextQuestions.filter(q => {
        if (q.category === "symptomOnset" && (session.getData("symptomOnset") || session.wasQuestionAsked("symptomOnset"))) return false;
        if (q.category === "symptomSeverity" && (session.getData("symptomSeverity") || session.wasQuestionAsked("symptomSeverity"))) return false;
        if (q.category === "temperature" && (session.getData("temperature") || session.wasQuestionAsked("temperature"))) return false;
        if (q.category === "symptomType" && (session.getData("symptomType") || session.wasQuestionAsked("symptomType"))) return false;
        if (q.category === "symptomTriggers" && (session.getData("symptomTriggers") || session.wasQuestionAsked("symptomTriggers"))) return false;
        if (q.category === "associatedSymptoms" && (session.getData("associatedSymptoms") || session.wasQuestionAsked("associatedSymptoms"))) return false;
        if (q.category === "medicalHistory" && (session.getData("medicalHistory") || session.wasQuestionAsked("medicalHistory"))) return false;
        return true;
      });
      
      // Enforce maximum of 3 questions total related to this problem
      const askedSoFar = [
        "symptomOnset",
        "symptomSeverity",
        "temperature",
        "symptomType",
        "symptomTriggers",
        "associatedSymptoms",
        "medicalHistory",
      ].reduce((cnt, cat) => cnt + (session.wasQuestionAsked && session.wasQuestionAsked(cat) ? 1 : 0), 0);
      const maxQuestions = 3;
      const remaining = Math.max(0, maxQuestions - askedSoFar);

      let nextQuestion = "Please tell me more about this symptom.";
      if (filteredQuestions.length > 0 && remaining > 0) {
        // Ask ONE question at a time (not multiple combined)
        const toAsk = filteredQuestions.slice(0, 1);
        nextQuestion = buildQuestionPrompt(toAsk[0]);
        // Mark this category as asked
        if (toAsk[0] && toAsk[0].category) {
          try { session.markQuestionAsked && session.markQuestionAsked(toAsk[0].category); } catch (e) {}
        }
      } else if (filteredQuestions.length > 0 && remaining === 0) {
        // We've already asked the max number of questions - provide best-effort guidance
        nextQuestion = null; // signal to provide assessment below
      }

      const response = buildMedicalResponse({
        acknowledgment: ack,
        summary: `Symptom: ${primarySymptom}`,
        nextQuestion: nextQuestion,
        nextStep: "question",
      });

      // Persist session now that we've issued an acknowledgment
      try { sessionStorage.saveSession(session); } catch (e) {}

      return {
        type: "new_consultation",
        symptom: primarySymptom,
        response: response,
        sessionStep: session.step,
      };
    }

    // ONGOING SESSION - User continues answering questions
    if (session.isActive && session.primarySymptom) {
      return handleOngoingConsultation(session, userMessage, userName);
    }

    // NO SYMPTOM DETECTED & NO ACTIVE SESSION
    return {
      type: "no_symptom",
      response:
        "I'm here to help with medical concerns. Could you describe a symptom or health issue you're experiencing?",
      priority: "normal",
    };
  } catch (error) {
    console.error("Error in processConsultationMessage:", error);
    return {
      type: "error",
      response:
        "I encountered an issue processing your message. Please try again.",
      priority: "normal",
      error: error.message,
    };
  }
};

/**
 * Handle ongoing consultation - user is answering questions
 */
const handleOngoingConsultation = (session, userMessage, userName) => {
  const message = userMessage.toLowerCase().trim();
  const symptom = session.primarySymptom;

  // CONFIRMATION HANDLING: If we asked the one-time confirmation prompt
  // and the user hasn't accepted it yet, interpret their reply as yes/no.
  if (session.wasQuestionAsked && session.wasQuestionAsked('confirmationAsked') && !session.wasQuestionAsked('confirmationAccepted')) {
    const lower = message.toLowerCase();
    const yesRe = /(^|\s)(yes|y|yep|correct|right|affirmative)(\s|$)/i;
    const noRe = /(^|\s)(no|n|nope|incorrect|wrong)(\s|$)/i;

    if (yesRe.test(lower)) {
      try { session.markQuestionAsked && session.markQuestionAsked('confirmationAccepted'); } catch (e) {}
      // proceed normally; downstream logic will detect readiness and provide assessment
    } else if (noRe.test(lower)) {
      sessionStorage.saveSession(session);
      const response = buildMedicalResponse({
        acknowledgment: generateAcknowledgment('', session),
        nextQuestion: "Thanks — which part is incorrect? Please tell me whether the onset, severity, type, or another detail is wrong.",
        nextStep: "question",
      });
      return {
        type: "clarify",
        symptom: symptom,
        response: response,
        sessionStep: session.step,
      };
    } else {
      // Not a clear yes/no — reprompt
      sessionStorage.saveSession(session);
      const response = buildMedicalResponse({
        acknowledgment: generateAcknowledgment('', session),
        nextQuestion: "Please reply 'yes' if the summary is correct, or 'no' if something's incorrect.",
        nextStep: "question",
      });
      return {
        type: "confirmation_pending",
        symptom: symptom,
        response: response,
        sessionStep: session.step,
      };
    }
  }

  // Analyze what information user provided
  const detectedInfo = analyzeUserMessage(userMessage);
  // Record any newly detected fields (each recordData will mark question asked)
  if (detectedInfo.hasOnset && !session.getData("symptomOnset")) {
    session.recordData("symptomOnset", detectedInfo.onsetValue);
  }
  if (detectedInfo.hasSeverity && !session.getData("symptomSeverity")) {
    session.recordData("symptomSeverity", detectedInfo.severityValue);
  }
  if (detectedInfo.hasLocation && !session.getData("symptomLocation")) {
    session.recordData("symptomLocation", detectedInfo.locationValue);
  }
  if (detectedInfo.hasType && !session.getData("symptomType")) {
    session.recordData("symptomType", detectedInfo.typeValue);
  }
  if (detectedInfo.hasTrigger && !session.getData("symptomTriggers")) {
    session.recordData("symptomTriggers", detectedInfo.triggerValue);
  }
  if (detectedInfo.hasAssociated && !session.getData("associatedSymptoms")) {
    session.recordData("associatedSymptoms", detectedInfo.associatedValue);
  }
  if (detectedInfo.hasMedicalHistory && !session.getData("medicalHistory")) {
    session.recordData("medicalHistory", detectedInfo.medicalHistoryValue);
  }
  if (detectedInfo.hasMedical && !session.getData("allergies")) {
    session.recordData("allergies", detectedInfo.medicalValue);
  }
  // TRIAGE PROTOCOL: Record temperature if detected
  if (detectedInfo.hasTemperature && detectedInfo.temperatureValue && !session.getData("temperature")) {
    session.recordData("temperature", detectedInfo.temperatureValue);
  }

  session.lastUpdated = new Date();

  // TRIAGE PROTOCOL RULE 4: Special fever handling
  // If primary symptom is fever and we have onset + temperature (no critical red flags) = provide guidance immediately
  if (symptom.toLowerCase() === "fever" && 
      session.getData("symptomOnset") && 
      session.getData("temperature")) {
    const red_flags = triageLogic.detectRedFlags({
      primary_symptom: 'fever',
      temperature: session.getData("temperature"),
      duration: session.getData("symptomOnset"),
      associated_symptoms: Array.isArray(session.getData("associatedSymptoms")) 
        ? session.getData("associatedSymptoms") 
        : []
    });
    
    // If no alarming flags, provide guidance immediately without asking more questions
    if (red_flags.length === 0) {
      const summary = session.generateSummary();
      session.nextStep();
      sessionStorage.saveSession(session);
      
      let lookupSymptom = symptom.toLowerCase();
      if (lookupSymptom === 'generalized body ache' || lookupSymptom === 'body pain' || lookupSymptom === 'body pains') 
        lookupSymptom = 'body ache';
      const normalizedSymptom = lookupSymptom.replace(/\s+/g, '_');
      const medicalData = medicalDatabase[normalizedSymptom] || medicalDatabase[lookupSymptom] || null;
      
      const response = medicalData 
        ? buildAssessmentResponse(symptom, summary, medicalData)
        : buildMedicalResponse({
            acknowledgment: generateAcknowledgment("Based on what you've told me:", session),
            summary: summary,
            nextStep: "assessment",
          });

    try { sessionStorage.saveSession(session); } catch (e) {}

    try { analyticsTracker.addChat(symptom, { type: 'assessment', symptom }); } catch (e) {}

    return {
      type: "assessment",
      symptom: symptom,
      response: response,
      sessionStep: session.step,
    };
    }
  }

  // CHECK: Do we have enough to provide assessment?
  if (shouldProvideAssessment(session)) {
    const severity = analyzeSymptomSeverity(userMessage);
    const summary = session.generateSummary();

    session.nextStep();
    sessionStorage.saveSession(session);

    // Get medical data for this symptom
    let lookupSymptom = symptom.toLowerCase();
    if (lookupSymptom === 'generalized body ache' || lookupSymptom === 'body pain' || lookupSymptom === 'body pains') 
      lookupSymptom = 'body ache';
    const normalizedSymptom = lookupSymptom.replace(/\s+/g, '_');
    const medicalData = medicalDatabase[normalizedSymptom] || medicalDatabase[lookupSymptom] || null;

    // Build assessment response with medical guidance
    const response = medicalData 
      ? buildAssessmentResponse(symptom, summary, medicalData)
      : buildMedicalResponse({
          acknowledgment: generateAcknowledgment("Based on what you've told me:", session),
          summary: summary,
          nextStep: "assessment",
        });

    try { sessionStorage.saveSession(session); } catch (e) {}

    return {
      type: "assessment",
      symptom: symptom,
      response: response,
      sessionStep: session.step,
    };
  }

  // Ask next question
  const nextQuestions = getNextQuestionsNeeded(session);

  // BULLETPROOF: Filter out any question if we already have that data
  const filteredQuestions = nextQuestions.filter(q => {
    // Never ask onset if we have onset data or it was marked as asked
    if (q.category === "symptomOnset" && (session.getData("symptomOnset") || session.wasQuestionAsked("symptomOnset"))) {
      return false;
    }
    // Never ask severity if we have severity data or it was marked as asked
    if (q.category === "symptomSeverity" && (session.getData("symptomSeverity") || session.wasQuestionAsked("symptomSeverity"))) {
      return false;
    }
    // Never ask temperature if we have data or it was marked as asked
    if (q.category === "temperature" && (session.getData("temperature") || session.wasQuestionAsked("temperature"))) {
      return false;
    }
    // Never ask type if we have type data or it was marked as asked
    if (q.category === "symptomType" && (session.getData("symptomType") || session.wasQuestionAsked("symptomType"))) {
      return false;
    }
    // Never ask triggers if we have trigger data or it was marked as asked
    if (q.category === "symptomTriggers" && (session.getData("symptomTriggers") || session.wasQuestionAsked("symptomTriggers"))) {
      return false;
    }
    // Never ask associated symptoms if we have them or it was marked as asked
    if (q.category === "associatedSymptoms" && (session.getData("associatedSymptoms") || session.wasQuestionAsked("associatedSymptoms"))) {
      return false;
    }
    // Never ask medical history if we have it or it was marked as asked
    if (q.category === "medicalHistory" && (session.getData("medicalHistory") || session.wasQuestionAsked("medicalHistory"))) {
      return false;
    }
    return true;
  });
  
  // If we have more questions to ask, enforce the 3-question rule
  if (filteredQuestions.length > 0) {
    // Count how many categories were already asked for this session
    const askedSoFar = [
      "symptomOnset",
      "symptomSeverity",
      "temperature",
      "symptomType",
      "symptomTriggers",
      "associatedSymptoms",
      "medicalHistory",
    ].reduce((cnt, cat) => cnt + (session.wasQuestionAsked && session.wasQuestionAsked(cat) ? 1 : 0), 0);
    const maxQuestions = 3;
    const remaining = Math.max(0, maxQuestions - askedSoFar);

    if (remaining <= 0) {
      // Reached question limit — provide assessment with available data
      const summary = session.generateSummary();
      session.nextStep();
      sessionStorage.saveSession(session);

      const normalizedSymptom = (() => {
        let s = symptom.toLowerCase();
        if (s === 'generalized body ache' || s === 'body pain' || s === 'body pains') s = 'body ache';
        return s.replace(/\s+/g, '_');
      })();
      const medicalData = medicalDatabase[normalizedSymptom] || medicalDatabase[symptom.toLowerCase() === 'body pain' || symptom.toLowerCase() === 'body pains' ? 'body ache' : symptom.toLowerCase() === 'generalized body ache' ? 'body ache' : symptom.toLowerCase()] || null;

      const response = medicalData 
        ? buildAssessmentResponse(symptom, summary, medicalData)
        : buildMedicalResponse({
            acknowledgment: generateAcknowledgment("Based on what you've told me:", session),
            summary: summary,
            nextStep: "assessment",
          });

      try { analyticsTracker.addChat(symptom, { type: 'assessment', symptom }); } catch (e) {}

      return {
        type: "assessment",
        symptom: symptom,
        response: response,
        sessionStep: session.step,
      };
    }

    // Ask ONE question at a time (not multiple combined)
    const toAsk = filteredQuestions.slice(0, 1);
    // Mark asked category immediately to enforce the limit across turns
    if (toAsk.length > 0 && toAsk[0].category) {
      try { session.markQuestionAsked && session.markQuestionAsked(toAsk[0].category); } catch (e) {}
    }

    sessionStorage.saveSession(session);

    const response = buildMedicalResponse({
      acknowledgment: generateAcknowledgment('', session),
      nextQuestion: toAsk.length > 0 ? buildQuestionPrompt(toAsk[0]) : "Please tell me more.",
      nextStep: "question",
    });

    return {
      type: "consultation_ongoing",
      symptom: symptom,
      response: response,
      sessionStep: session.step,
    };
  }

  // No more questions - provide assessment
  const summary = session.generateSummary();
  session.nextStep(); // Move to assessment
  sessionStorage.saveSession(session);

  // Get medical data for this symptom
  let lookupSymptom = symptom.toLowerCase();
  if (lookupSymptom === 'generalized body ache' || lookupSymptom === 'body pain' || lookupSymptom === 'body pains') 
    lookupSymptom = 'body ache';
  const normalizedSymptom = lookupSymptom.replace(/\s+/g, '_');
  const medicalData = medicalDatabase[normalizedSymptom] || medicalDatabase[lookupSymptom] || null;

  // Build assessment response with medical guidance
  const response = medicalData 
    ? buildAssessmentResponse(symptom, summary, medicalData)
    : buildMedicalResponse({
        acknowledgment: generateAcknowledgment('', session),
        summary: summary,
        nextStep: "assessment",
      });

  try { analyticsTracker.addChat(symptom, { type: 'assessment', symptom }); } catch (e) {}

  return {
    type: "assessment",
    symptom: symptom,
    response: response,
    sessionStep: session.step,
  };
};

/**
 * End current consultation and clear session
 */
export const endConsultation = (userId, userEmail) => {
  sessionStorage.clearSession(userId, userEmail);
  return {
    type: "session_cleared",
    message: "Consultation session cleared. Start a new one anytime!",
  };
};

/**
 * Get session summary for user
 */
export const getConsultationSummary = (userId, userEmail) => {
  const session = sessionStorage.loadSession(userId, userEmail);
  if (!session || !session.isActive) {
    return {
      type: "no_session",
      message: "No active consultation.",
    };
  }

  return {
    type: "summary",
    symptom: session.primarySymptom,
    summary: session.generateSummary(),
    step: session.step,
    collectedData: session.collectedData,
    questionsAsked: Array.from(session.questionsAsked),
  };
};

// Export a convenience object for imports elsewhere in the app
export const consultationEngine = {
  processConsultationMessage,
  endConsultation,
  getConsultationSummary,
};

/**
 * ==================== HELPER FUNCTIONS ====================
 */

const isGreeting = (message) => {
  const greetings = ["hi", "hello", "hey", "greetings", "help", "start"];
  return greetings.some((g) => message === g);
};

const getGreetingResponse = (userName) => {
  const variants = [
    `Hi there! I'm here to help. What's been bothering you recently?`,
    `Hello! I'm your medical assistant. Tell me, how can I support you today?`,
    `Hey! Thanks for reaching out. What symptoms or concerns can I help with?`,
  ];
  return variants[Math.floor(Math.random() * variants.length)];
};

const isThanks = (message) => {
  return message.includes("thank") || message.includes("thanks");
};

const getThankYouResponse = () => {
  const variants = [
    `You're welcome! Take care of yourself, and don't hesitate to reach out anytime.`,
    `Happy to help! Hope you feel better soon. Reach out whenever you need. 😊`,
    `Glad I could assist! Your health matters. Talk soon! 💙`,
  ];
  return variants[Math.floor(Math.random() * variants.length)];
};

/**
 * Detect symptoms from user message
 * This implementation only uses the provided message and the exported
 * `medicalDatabase` to find matching symptom keywords. It does not
 * reference `session` or `symptom` to avoid scope/undefined errors.
 */
const detectSymptoms = (message) => {
  const detected = [];
  const text = (message || "").toLowerCase();
  if (!text) return detected;

  // If we have a medicalDatabase, match keys (allow underscores and spaces)
  try {
    if (medicalDatabase && typeof medicalDatabase === "object") {
      for (const key of Object.keys(medicalDatabase)) {
        const keyNorm = key.toLowerCase().replace(/_/g, " ");
        if (text.includes(keyNorm) || text.includes(key)) {
          if (!detected.includes(keyNorm)) detected.push(keyNorm);
        }
      }
    }
  } catch (e) {
    // ignore and continue with simple heuristics
  }

  // Simple heuristic: detect '<body part> pain/ache' patterns (accept plurals and 'body')
  const painMatch = text.match(/\b(stomach|abdomen|chest|head|back|neck|ear|eye|throat|tooth|leg|arm|shoulder|knee|body|whole body|my body)\b(?:.*?\b(pain|pains|ache|aches|hurts|hurting)\b|\b(pain|pains|ache|aches|hurts|hurting)\b)?/i);
  if (painMatch) {
    const part = painMatch[1].toLowerCase();
    const sym = `${part} pain`;
    if (!detected.includes(sym)) detected.push(sym);
  }

  // Inverted pattern: detect '[body part] is/are [adjective]' (e.g., "my vision is blurred", "my legs are swollen")
  const invertedMatch = text.match(/\b(vision|eyes?|leg|legs|heart|chest|head|throat|stomach|ears?|throat)\b\s+(?:is|are)\s+(blurred|blurry|cloudy|swollen|pounding|racing|numb|tender|sore|aching|swelling|tingling|throbbing|pulsing|irregular)/i);
  if (invertedMatch) {
    const bodyPart = invertedMatch[1].toLowerCase();
    const adjective = invertedMatch[2].toLowerCase();
    
    // Map adjectives to symptoms
    let symptom = null;
    if (/blurr|cloudy/.test(adjective) && /vision|eye/.test(bodyPart)) {
      symptom = 'blurred vision';
    } else if (/swoll/.test(adjective) && /leg/.test(bodyPart)) {
      symptom = 'leg swelling';
    } else if (/pound|rac|throb|puls|irregular/.test(adjective) && /heart|chest/.test(bodyPart)) {
      symptom = 'palpitations';
    } else if (/numb|tingl|sore|ach/.test(adjective)) {
      symptom = `${bodyPart} ${adjective.replace(/ing$/, '')}`;
    } else if (/swell/.test(adjective)) {
      symptom = `${bodyPart} swelling`;
    } else {
      symptom = `${bodyPart} ${adjective}`;
    }
    
    if (symptom && !detected.includes(symptom)) detected.push(symptom);
  }

  // Generic 'pain' mention as fallback (accept plural forms)
  if (detected.length === 0 && /\bpain(?:s)?\b|\bache(?:s)?\b/.test(text)) {
    // Try to capture adjacent word as the body part (handles 'body pains')
    const nearby = text.match(/(\b[\w'-]+\b)\s+(?:pain|pains|ache|aches)/i);
    if (nearby && nearby[1]) {
      const part = nearby[1].toLowerCase();
      // Normalize common generic term 'body' to 'generalized body ache'
      const sym = (part === 'body' || part === 'my' || part === 'whole') ? 'generalized body ache' : `${part} pain`;
      if (!detected.includes(sym)) detected.push(sym);
    } else if (/\b(body|whole body|my body)\b/.test(text)) {
      if (!detected.includes('generalized body ache')) detected.push('generalized body ache');
    } else {
      detected.push('pain');
    }
  }

  return detected;
};
