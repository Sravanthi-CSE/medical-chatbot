/**
 * Professional AI Medical Triage Assistant
 * Implements strict triage protocol with no question repetition
 * 
 * Core Principles:
 * 1. Collect structured medical data systematically
 * 2. Never repeat questions that have been answered
 * 3. Only ask for missing information that impacts risk assessment
 * 4. Provide guidance when sufficient data is available
 * 5. Follow strict response format for consistency
 */

/**
 * Structured Triage Data Format
 * This is the canonical data structure for all triage interactions
 */
export const createTriageData = () => ({
  primary_symptom: null,           // Main complaint (e.g., "fever", "back pain")
  duration: null,                  // How long (e.g., "2 days", "since morning")
  temperature: null,              // If applicable, numerical value (e.g., 102.5)
  associated_symptoms: [],         // Array of other symptoms
  severity: null,                 // 1-10 scale or descriptive
  medical_history: null,          // Chronic conditions
  medications: null,              // Current medications
  allergies: null,                // Drug/substance allergies
  red_flags: [],                  // Detected warning signs
  triggers_alleviators: null,     // What makes it better/worse
  timestamps: {
    first_message: null,
    onset_provided: null,
    severity_provided: null,
    full_assessment_ready: null
  }
});

/**
 * Triage Logic Engine
 * Determines next action based on collected data
 */
export const triageLogic = {
  /**
   * Check if we have minimum data for assessment
   * Rule: primary_symptom + duration + severity = ready
   */
  hasMinimumData: (data) => {
    return !!(data.primary_symptom && data.duration && data.severity);
  },

  /**
   * Check if we have enough detail for assessment
   * Rule: minimum data + at least one additional detail
   */
  hasEnoughForAssessment: (data) => {
    if (!triageLogic.hasMinimumData(data)) return false;

    const hasDetail = !!(
      data.associated_symptoms.length > 0 ||
      data.medical_history ||
      data.triggers_alleviators ||
      data.temperature
    );

    return hasDetail;
  },

  /**
   * Detect red flags - critical indicators
   */
  detectRedFlags: (data) => {
    const flags = [];

    // Fever red flags
    if (data.primary_symptom === 'fever') {
      if (data.temperature && data.temperature > 103.5) {
        flags.push('Temperature critically high (>103.5°F)');
      }
      if (data.duration && data.duration.includes('week')) {
        flags.push('Fever persistent for extended period');
      }
    }

    // Respiratory red flags
    if (data.associated_symptoms.includes('difficulty breathing') ||
        data.associated_symptoms.includes('shortness of breath')) {
      flags.push('Breathing difficulty - potential emergency');
    }

    // Chest pain red flags
    if (data.primary_symptom === 'chest pain' &&
        data.severity >= 8) {
      flags.push('Severe chest pain - potential cardiac event');
    }

    // Neurological red flags
    if (data.associated_symptoms.includes('confusion') ||
        data.associated_symptoms.includes('loss of consciousness')) {
      flags.push('Altered consciousness - emergency');
    }

    return flags;
  },

  /**
   * Determine which questions still need to be asked
   * Only returns questions for missing critical information
   */
  getNextQuestion: (data, questionsAlreadyAsked) => {
    // Priority order of questions
    const questionMap = {
      'duration': {
        question: 'How long have you had this symptom?',
        check: () => !data.duration && !questionsAlreadyAsked.has('duration')
      },
      'severity': {
        question: 'On a scale of 1-10, how severe is it?',
        check: () => !data.severity && !questionsAlreadyAsked.has('severity')
      },
      'associated_symptoms': {
        question: 'Are you experiencing any other symptoms?',
        check: () => data.associated_symptoms.length === 0 && !questionsAlreadyAsked.has('associated_symptoms')
      },
      'temperature': {
        question: 'Do you have a fever? If so, what is your temperature?',
        check: () => data.primary_symptom === 'fever' && !data.temperature && !questionsAlreadyAsked.has('temperature')
      },
      'medical_history': {
        question: 'Do you have any chronic health conditions?',
        check: () => !data.medical_history && !questionsAlreadyAsked.has('medical_history')
      }
    };

    // Return first unanswered question in priority order
    for (const [key, item] of Object.entries(questionMap)) {
      if (item.check()) {
        return {
          id: key,
          question: item.question
        };
      }
    }

    return null; // All critical questions answered
  },

  /**
   * Special handling for fever cases
   * Per Rule 4: Optimize fever assessment
   */
  handleFeverCase: (data) => {
    if (data.primary_symptom !== 'fever') return null;

    const required = {
      has_duration: !!data.duration,
      has_temperature: !!data.temperature,
      has_chills: data.associated_symptoms.includes('chills'),
      has_alarming: data.red_flags.length > 0
    };

    // Fever-specific assessment ready criteria
    if (required.has_duration && required.has_temperature && !required.has_alarming) {
      return {
        ready_for_assessment: true,
        assessment_type: 'fever_likely_viral_or_mild_flu',
        next_action: 'provide_guidance'
      };
    }

    // Need more info
    if (!required.has_temperature) {
      return {
        ready_for_assessment: false,
        missing: 'temperature',
        next_action: 'ask_temperature'
      };
    }

    if (!required.has_duration) {
      return {
        ready_for_assessment: false,
        missing: 'duration',
        next_action: 'ask_duration'
      };
    }

    return null;
  }
};

/**
 * Triage Response Builder
 * Formats responses according to professional triage standards
 */
export const buildTriageResponse = (data, responseType) => {
  switch (responseType) {
    case 'acknowledge_and_ask':
      return buildAcknowledgmentResponse(data);

    case 'assessment':
      return buildAssessmentResponse(data);

    case 'red_flag_alert':
      return buildRedFlagResponse(data);

    default:
      return null;
  }
};

/**
 * Acknowledgment Response Format
 * - Acknowledge information received
 * - Summarize what we know
 * - Ask next question
 */
const buildAcknowledgmentResponse = (data) => {
  let response = "Acknowledged.";
  const parts = [];
  if (data.primary_symptom) parts.push(`Symptom: ${data.primary_symptom}`);
  if (data.duration) parts.push(`Duration: ${data.duration}`);
  if (data.severity) parts.push(`Severity: ${data.severity}/10`);

  if (parts.length > 0) response += `\n\n${parts.join('\n')}`;

  // Next critical question if any
  const nextQ = triageLogic.getNextQuestion(data, new Set());
  if (nextQ) {
    response += `\n\n${nextQ.question}`;
  }

  return response;
};

/**
 * Assessment Response Format
 * - Summarize collected data
 * - Likely causes (non-diagnostic)
 * - Home care advice
 * - Red flag warnings
 */
const buildAssessmentResponse = (data) => {
  const parts = [];
  if (data.primary_symptom) parts.push(`Symptom: ${data.primary_symptom}`);
  if (data.duration) parts.push(`Duration: ${data.duration}`);
  if (data.severity) parts.push(`Severity: ${data.severity}/10`);
  if (data.temperature) parts.push(`Temperature: ${data.temperature}°F`);
  if (data.associated_symptoms && data.associated_symptoms.length > 0) parts.push(`Other symptoms: ${data.associated_symptoms.join(', ')}`);

  const summary = parts.join('\n');

  // Clinical impression (non-diagnostic)
  const impressions = [];
  if (data.primary_symptom === 'fever') {
    impressions.push('This may suggest a viral or mild bacterial infection, or another inflammatory process.');
  } else if (data.primary_symptom) {
    impressions.push(`One possible cause related to ${data.primary_symptom} should be considered in context.`);
  }

  // Actionable advice
  const actions = [];
  if (data.primary_symptom === 'fever') {
    actions.push('Rest and stay hydrated');
    actions.push('Use antipyretics per dosing recommendations (e.g., acetaminophen or ibuprofen) if appropriate');
    actions.push('Monitor temperature and symptoms regularly');
  } else {
    actions.push('Rest and monitor symptom progression');
    actions.push('Use over-the-counter symptomatic measures if appropriate');
  }

  // Red flags
  const redFlags = data.red_flags && data.red_flags.length > 0 ? data.red_flags : [];

  // Build structured response
  let response = `Acknowledged.`;
  if (summary) response += `\n\n${summary}`;
  if (impressions.length > 0) response += `\n\nClinical impression (non-diagnostic):\n- ${impressions.join('\n- ')}`;
  if (actions.length > 0) response += `\n\nWhat you can do:\n- ${actions.join('\n- ')}`;
  if (redFlags.length > 0) response += `\n\nSeek urgent care if:\n- ${redFlags.join('\n- ')}`;
  else response += `\n\nSeek urgent care if symptoms listed in escalation criteria develop (severe breathing difficulty, chest pain, altered consciousness, very high fever).`;

  response += `\n\nThis information is educational and not a diagnosis. Seek a healthcare professional for diagnosis and treatment.`;

  return response;
};

/**
 * Red Flag Alert Response
 * Immediate action required
 */
const buildRedFlagResponse = (data) => {
  let response = `IMPORTANT - SEEK IMMEDIATE MEDICAL ATTENTION`;
  if (data.red_flags && data.red_flags.length > 0) {
    response += `\n\nConcerning signs detected:\n- ${data.red_flags.join('\n- ')}`;
  }

  response += `\n\nImmediate actions:\n- Call emergency services (e.g., 911) or go to the nearest emergency department\n- If unable to reach emergency services, contact your healthcare provider now`;

  response += `\n\nThis is not a substitute for professional medical care.`;
  return response;
};

/**
 * Triage Session Manager
 * Wraps session with triage-specific logic
 */
export const createTriageSession = (userId, userEmail) => {
  return {
    userId,
    userEmail,
    triageData: createTriageData(),
    questionsAsked: new Set(),
    
    recordTriageData(field, value) {
      this.triageData[field] = value;
      // Detect any new red flags when data is recorded
      this.triageData.red_flags = triageLogic.detectRedFlags(this.triageData);
    },

    hasQuestionBeenAsked(question) {
      return this.questionsAsked.has(question);
    },

    markQuestionAsked(question) {
      this.questionsAsked.add(question);
    },

    getStructuredData() {
      return this.triageData;
    },

    readyForAssessment() {
      return triageLogic.hasEnoughForAssessment(this.triageData);
    },

    hasRedFlags() {
      return this.triageData.red_flags.length > 0;
    }
  };
};
