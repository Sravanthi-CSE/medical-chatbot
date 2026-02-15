/**
 * Medical Response Builder Service
 * Generates context-aware responses following proper medical consultation structure:
 * 1. Acknowledge/Summarize
 * 2. Ask only NEW necessary questions
 * 3. Provide possible causes
 * 4. Provide solutions
 * 5. Mention warnings
 */

/**
 * Build a complete medical response with proper structure
 */
export const buildMedicalResponse = (config) => {
  const {
    acknowledgment = "",
    summary = "",
    nextQuestion = "",
    possibleCauses = [],
    solutions = [],
    warnings = [],
    nextStep = "question", // 'question', 'assessment', 'guidance'
  } = config;
  let response = "";

  // 1. ACKNOWLEDGMENT
  if (acknowledgment) {
    response += acknowledgment;
    if (summary) {
      response += `\n\n${summary}`;
    }
    response += "\n\n";
  }

  // QUESTION FLOW: concise clinical prompt
  if (nextStep === "question") {
    if (nextQuestion) response += `${nextQuestion}`;
    return response.trim();
  }

  // ASSESSMENT FLOW: Acknowledge → Impression → Action → Red Flags → Disclaimer
  if (nextStep === "assessment") {
    if (possibleCauses && possibleCauses.length > 0) {
      response += `Clinical impression (non-diagnostic):\n`;
      possibleCauses.slice(0, 4).forEach((c) => { response += `- ${c}\n`; });
      response += "\n";
    }

    if (solutions && solutions.length > 0) {
      response += `What you can do:\n`;
      solutions.slice(0, 6).forEach((s) => { response += `- ${s}\n`; });
      response += "\n";
    }

    if (warnings && warnings.length > 0) {
      response += `When to seek immediate medical care:\n`;
      warnings.slice(0, 6).forEach((w) => { response += `- ${w}\n`; });
      response += "\n";
    }

    response += `This information is educational and not a diagnosis. Seek a healthcare professional for diagnosis and treatment.`;
    return response.trim();
  }

  if (nextQuestion) response += `${nextQuestion}`;
  return response.trim();
};

/**
 * Generate acknowledgment message
 */
export const generateAcknowledgment = (newInfo = "", session = null) => {
  // If we've already sent an acknowledgment in this session recently,
  // avoid sending a repetitive single-word acknowledgement.
  try {
    if (
      session &&
      typeof session.wasQuestionAsked === "function" &&
      session.wasQuestionAsked("acknowledgment_sent")
    ) {
      if (!newInfo) {
        return ""; // suppress repeated short ack
      }
      // For additional info after an earlier ack, use a concise 'Noted.' prefix
      return `Noted. ${newInfo}`;
    }
  } catch (e) {
    // ignore session errors and fall back to default
  }

  const base = "Acknowledged.";
  const ack = newInfo ? `${base} ${newInfo}` : base;
  try {
    if (session && typeof session.markQuestionAsked === "function") {
      session.markQuestionAsked("acknowledgment_sent");
    }
  } catch (e) {}
  return ack;
};

/**
 * Analyze user message and extract information
 * IMPROVED: Extracts specific values instead of storing full message
 */
export const analyzeUserMessage = (message) => {
  const lower = (message || "").toLowerCase();
  const detected = {};

  // Time/Onset indicators (expanded to catch 'last two days', 'past 2 days', 'from last two days')
  if (lower.match(/\b(yesterday|today|this morning|last night|from (?:morning|afternoon|evening|night)|morning|afternoon|evening|tonight|week|month|day|hour|started|began|came on|noticed|never|first time|since|last|past)\b/i)) {
    detected.hasOnset = true;
    // Extract specific onset phrase - match various time patterns including 'last two days' and numeric durations
    const matches = lower.match(/\b(?:never|first time|yesterday|today|this morning|last night|from (?:morning|afternoon|evening|night)|(?:last|past)\s+\d+\s*(?:days?|weeks?|months?|hours?)|\d+\s*(?:days?|weeks?|months?|hours?)|since\s+[a-z0-9\s-]+)\b/i);
    // Also try common phrasing like 'last two days' or 'past two days'
    if (matches && matches.length > 0) {
      detected.onsetValue = matches[0];
    } else {
      // fallback: try to capture phrases like 'last two days' or 'past two days'
      const fallback = lower.match(/\b(?:last|past)\s+(?:\d+|one|two|three|four|five)\s*(?:days?|weeks?|months?)\b/i);
      detected.onsetValue = fallback ? fallback[0] : "recently";
    }
  }

  // Duration indicators
  if (lower.match(/\b(for|during|hours|days|weeks|months|year|constant|all day|sometimes|ongoing|continuous|never stopped)\b/i)) {
    detected.hasDuration = true;
    const matches = lower.match(/\b([\d]+|all)\s*(hour|day|week|month|year)s?/);
    detected.durationValue = matches ? matches[0] : "ongoing";
  }

  // Temperature indicators (TRIAGE PROTOCOL - new)
  // Detect fever temperature specifically
  if (lower.match(/\b(temperature|fever|degrees|fahrenheit|celsius|f|c|\\°)\b/i)) {
    detected.hasTemperature = true;
    // Extract numeric temperature value
    const tempMatch = message.match(/\b([0-9]{2,3}(?:\.[0-9]{1,2})?)\b/);
    if (tempMatch) {
      detected.temperatureValue = parseFloat(tempMatch[0]);
    } else {
      detected.temperatureValue = null; // Asked about temperature but no value given yet
    }
  }

  // Severity indicators
  if (lower.match(/\b(severe|mild|moderate|bad|awful|unbearable|okay|fine|worse|more pain|increasing|[0-9]|10|fever|temperature|degrees|celsius|fahrenheit)\b/i)) {
    detected.hasSeverity = true;
    // Try to extract number (1-10 scale OR temperature like 102)
    const numberMatch = message.match(/\b([0-9]+(?:\.[0-9]+)?)\b/);
    if (numberMatch) {
      const num = parseFloat(numberMatch[0]);
      // If it looks like a temperature (>20), map to 1-10 scale; else use as-is
      if (num > 20) {
        // Temperature: 98.6°F is normal, >100 is fever
        // Map to severity: 100-101 → 5, 101-102 → 7, >102 → 9
        // ALSO: Store the actual temperature value
        detected.temperatureValue = num;
        if (num <= 100.4) detected.severityValue = "mild (3-4)";
        else if (num <= 101) detected.severityValue = "moderate (5-6)";
        else if (num <= 102) detected.severityValue = "severe (7-8)";
        else detected.severityValue = "very severe (9-10)";
      } else if (num <= 10) {
        detected.severityValue = parseInt(num);
      } else {
        detected.severityValue = "moderate (5)";
      }
    } else {
      // Map word severity to value
      if (lower.match(/\b(severe|awful|unbearable|worse|more pain)\b/)) {
        detected.severityValue = "severe (7-8)";
      } else if (lower.match(/\b(moderate|bad|increasing)\b/)) {
        detected.severityValue = "moderate (5-6)";
      } else if (lower.match(/\b(mild|okay|fine)\b/)) {
        detected.severityValue = "mild (2-3)";
      } else {
        detected.severityValue = "moderate (5)";
      }
    }
  }

  // Location indicators - extract specific location
  const locationMatch = lower.match(/\b(back|front|left|right|top|bottom|head|chest|stomach|lower|upper|side|neck|shoulder|arm|leg|temple|forehead)\b/i);
  if (locationMatch) {
    detected.hasLocation = true;
    detected.locationValue = locationMatch[0]; // Just the location word
  }

  // Type/nature indicators - extract specific type
  const typeMatch = lower.match(/\b(dry|wet|productive|thick|thin|phlegm|mucus|sharp|dull|throbbing|aching|pressure|burning|itchy|tight|stabbing|pounding)\b/i);
  if (typeMatch) {
    detected.hasType = true;
    detected.typeValue = typeMatch[0]; // Just the type word
  }

  // Trigger indicators (only when explicitly discussing causes/relief)
  if (lower.match(/\b(after|when|helps|helped|relief|better|worse|makes|caused|triggers?)\b/i) &&
      lower.match(/\b(eating|food|lying|morning|night|exercise|activity|stress|cold|heat|movement|sound|light)\b/i)) {
    detected.hasTrigger = true;
    const triggerMatch = lower.match(/\b(eating|food|lying|morning|night|exercise|activity|stress|cold|heat|movement|sound|light)\b/i);
    detected.triggerValue = triggerMatch ? triggerMatch[0] : "certain activities";
  }

  // Associated symptoms - extract specific symptom
  const symptomMatch = lower.match(/\b(fever|cough|cold|sore|pain|ache|nausea|vomit|headache|dizziness|chills|sweating|tired|fatigue|weakness)\b/i);
  if (symptomMatch) {
    detected.hasAssociated = true;
    detected.associatedValue = symptomMatch[0]; // Just the symptom word
  }

  // Medication/allergies
  if (lower.match(/\b(allerg|allergic|sensitivity|sensitive|intolerant|reaction|medication|medicine|taking|pill|drug|supplement)\b/i)) {
    detected.hasMedical = true;
    // Extract what they're taking/allergic to
    const medicMatch = lower.match(/(?:taking|allergic to|medication|drug|supplement)\s+([a-z\s]+?)(?:\.|,|$)/i);
    detected.medicalValue = medicMatch && medicMatch[1] ? medicMatch[1].trim() : "medication/allergies";
  }

  // Medical history indicators
  if (lower.match(/\b(condition|disease|disorder|injury|surgery|history|had|previous|before|past|chronic)\b/i)) {
    detected.hasMedicalHistory = true;
    // Extract thehistory condition
    const historyMatch = lower.match(/(?:have|had)\s+([a-z\s]+?)(?:\.|,|$)/i);
    detected.medicalHistoryValue = historyMatch && historyMatch[1] ? historyMatch[1].trim() : "medical history";
  }

  return detected;
};

/**
 * Determine what questions still need to be asked
 * BULLETPROOF: Never repeat a question if asked before
 */
export const getNextQuestionsNeeded = (session) => {
  const questions = [];
  const maxQuestionsPerTurn = 2;

  // Check each question - CRITICAL: NEVER ask if asked before
  const questionsToCheck = [
    {
      category: "symptomOnset",
      question: "When did this symptom start? Was it gradual or sudden?",
    },
    {
      category: "symptomSeverity",
      question: "On a scale of 1-10, how severe is it right now?",
    },
    // TRIAGE PROTOCOL: Temperature question for fever cases
    {
      category: "temperature",
      question: "Do you have a fever? If so, what is your temperature?",
      onCondition: () => false // Disabled - fever-specific handling in engine
    },
    {
      category: "symptomType",
      question: "Can you describe what it feels like? (sharp, dull, throbbing, etc)",
    },
    {
      category: "symptomTriggers",
      question: "Is there anything that makes it better or worse?",
    },
    {
      category: "associatedSymptoms",
      question: "Are you experiencing any other symptoms?",
    },
    {
      category: "medicalHistory",
      question: "Any existing health conditions related to this?",
    },
  ];

  // Filter: ABSOLUTE RULE - skip if question was asked before
  for (const q of questionsToCheck) {
    // Skip if conditional question and condition not met
    if (q.onCondition && !q.onCondition()) {
      continue;
    }
    if (session.wasQuestionAsked(q.category)) {
      continue; // SKIP - already asked
    }
    if (session.getData(q.category)) {
      continue; // SKIP - have data
    }
    questions.push(q);
    if (questions.length >= maxQuestionsPerTurn) {
      break;
    }
  }

  return questions;
};

/**
 * Build question prompt
 */
export const buildQuestionPrompt = (questionObj) => {
  if (!questionObj) return "";
  return questionObj.question;
};

/**
 * Build a single, combined question prompt from multiple question objects.
 * Keeps the prompt concise and focused so the bot asks one message per turn.
 * @param {Array} questionObjs - Array of question objects (use first 1-2)
 * @returns {string}
 */
export const buildMultiQuestionPrompt = (questionObjs = []) => {
  if (!questionObjs || questionObjs.length === 0) return "";
  // Use up to 2 items to keep the prompt short
  const picks = questionObjs.slice(0, 2).map(q => q.question.trim());
  if (picks.length === 1) return picks[0];
  // Combine into a single concise, solution-first prompt with clinical tone
  return `To help resolve this, please tell me: ${picks[0]} Also ${picks[1].charAt(0).toLowerCase() + picks[1].slice(1)}`;
};

/**
 * Check if we have enough information to provide assessment
 * Permissive mode: onset + severity + at least 1 additional detail = ready
 */
export const shouldProvideAssessment = (session) => {
  const onset = session.getData("symptomOnset");
  const severity = session.getData("symptomSeverity");
  
  if (!onset || !severity) {
    return false;
  }

  // Require at least 1 extra detail for assessment (more permissive)
  const extraDetails = [
    session.getData("symptomLocation"),
    session.getData("symptomType"),
    session.getData("symptomTriggers"),
    session.getData("associatedSymptoms"),
  ].filter(x => x && x.toString().trim().length > 0).length;
  
  return extraDetails >= 1;
};

/**
 * Build emergency response
 */
export const buildEmergencyResponse = (userName = "User") => {
  const hour = new Date().getHours();
  const greeting = 
    hour < 12
      ? `Good morning, ${userName}! 👋`
      : hour < 18
      ? `Good afternoon, ${userName}! 👋`
      : `Good evening, ${userName}! 👋`;

  return `${greeting}

🚨 **EMERGENCY DETECTED** 🚨

Your symptoms require **immediate medical attention**!

**Please do one of the following immediately:**
• Call emergency services: **911** (USA), **112** (Europe), **999** (UK)
• Go to the nearest emergency room
• Call your doctor immediately if you can't reach emergency services

**This is NOT a substitute for professional medical care.**
Medical emergencies require immediate professional intervention.`;
};

/**
 * Build assessment response with medical guidance
 * Provides causes, solutions, and warnings for a symptom
 */
export const buildAssessmentResponse = (symptom, summary, medicalData) => {
  const possibleCauses = (medicalData && medicalData.possibleCauses) || [];
  const solutions = (medicalData && (medicalData.suggestions || medicalData.homeCare || [])) || [];
  const warnings = (medicalData && medicalData.warningSigns) || [];

  return buildMedicalResponse({
    acknowledgment: `Acknowledged.`,
    summary: `Assessment Summary\n${summary || `Symptom: ${symptom}`}`,
    possibleCauses,
    solutions,
    warnings,
    nextStep: 'assessment',
  });
};
