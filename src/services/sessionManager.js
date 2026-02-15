/**
 * Session Manager Service
 * Manages per-user consultation sessions with strict data isolation
 * Ensures proper context maintenance and prevents data leakage between users
 */

class ConsultationSession {
  constructor(userId, userEmail) {
    this.userId = userId;
    this.userEmail = userEmail;
    this.isActive = false;
    this.primarySymptom = null;
    this.step = "initial"; // initial → symptom_details → associated_symptoms → medical_history → assessment
    this.questionsAsked = new Set(); // Tracks which questions have been asked
    this.collectedData = {
      symptomOnset: null,      // When did it start?
      symptomDuration: null,   // How long?
      symptomSeverity: null,   // 1-10 scale
      symptomLocation: null,   // Where?
      symptomType: null,       // Dry/wet, sharp/dull, etc?
      symptomTriggers: null,   // What triggers it?
      associatedSymptoms: [],  // Other symptoms
      medicalHistory: null,    // Chronic conditions
      medications: null,       // Current medications
      allergies: null,         // Drug allergies
      temperature: null,       // TRIAGE PROTOCOL: Temperature in Fahrenheit
    };
    this.greetingProvided = false;
    this.createdAt = new Date();
    this.lastUpdated = new Date();
  }

  /**
   * Start a new consultation
   * @param {string} symptom - Primary symptom reported
   */
  start(symptom) {
    if (symptom === this.primarySymptom && this.isActive) {
      // Same symptom, conversation continues
      return;
    }

    // New symptom = reset session but keep structure
    this.isActive = true;
    this.primarySymptom = symptom;
    this.step = "initial";
    this.questionsAsked.clear();
    this.greetingProvided = false;
    this.resetCollectedData();
    this.lastUpdated = new Date();
  }

  /**
   * Mark a question category as asked
   * @param {string} category - e.g., "symptomOnset", "symptomDuration"
   */
  markQuestionAsked(category) {
    this.questionsAsked.add(category);
    this.lastUpdated = new Date();
  }

  /**
   * Check if a question was already asked
   * @param {string} category
   * @returns {boolean}
   */
  wasQuestionAsked(category) {
    return this.questionsAsked.has(category);
  }

  /**
   * Record user-provided data
   * @param {string} key - Data field name
   * @param {any} value - Data value
   */
  recordData(key, value) {
    if (this.collectedData.hasOwnProperty(key)) {
      this.collectedData[key] = value;
      this.markQuestionAsked(key);
      this.lastUpdated = new Date();
    }
  }

  /**
   * Get recorded data
   * @param {string} key
   * @returns {any}
   */
  getData(key) {
    return this.collectedData[key] || null;
  }

  /**
   * Get list of missing critical information
   * @returns {Array} Missing data keys
   */
  getMissingInfo() {
    const missing = [];
    const critical = ["symptomOnset", "symptomSeverity", "associatedSymptoms"];

    critical.forEach(field => {
      if (!this.collectedData[field]) {
        missing.push(field);
      }
    });

    return missing;
  }

  /**
   * Check if we have enough info to provide assessment
   * @returns {boolean}
   */
  hasEnoughInfo() {
    // Need at least: onset, severity, and some idea of associated symptoms
    return (
      this.collectedData.symptomOnset &&
      this.collectedData.symptomSeverity &&
      (this.collectedData.associatedSymptoms.length > 0 || !this.wasQuestionAsked("associatedSymptoms"))
    );
  }

  /**
   * Generate consultation summary for user acknowledgment
   * IMPROVED: Cleaner, more readable format
   * @returns {string}
   */
  generateSummary() {
    const summaryParts = [];

    // Symptom onset
    if (this.collectedData.symptomOnset) {
      summaryParts.push(`**When**: ${this.collectedData.symptomOnset}`);
    }

    // Severity - special formatting 
    if (this.collectedData.symptomSeverity) {
      const severity = this.collectedData.symptomSeverity;
      summaryParts.push(`**Severity**: ${severity}`);
    }

    // Location
    if (this.collectedData.symptomLocation) {
      summaryParts.push(`**Location**: ${this.collectedData.symptomLocation}`);
    }

    // Type
    if (this.collectedData.symptomType) {
      summaryParts.push(`**Type**: ${this.collectedData.symptomType}`);
    }

    // Duration
    if (this.collectedData.symptomDuration) {
      summaryParts.push(`**Duration**: ${this.collectedData.symptomDuration}`);
    }

    // Associated symptoms
    if (this.collectedData.associatedSymptoms && this.collectedData.associatedSymptoms.length > 0) {
      const symptoms = Array.isArray(this.collectedData.associatedSymptoms)
        ? this.collectedData.associatedSymptoms.join(", ")
        : this.collectedData.associatedSymptoms;
      summaryParts.push(`**Other Symptoms**: ${symptoms}`);
    }

    // Triggers
    if (this.collectedData.symptomTriggers) {
      summaryParts.push(`**Triggers**: ${this.collectedData.symptomTriggers}`);
    }

    return summaryParts.length > 0 ? summaryParts.join("\n") : null;
  }

  /**
   * Move to next consultation step
   */
  nextStep() {
    const steps = ["initial", "symptom_details", "associated_symptoms", "medical_history", "assessment"];
    const currentIndex = steps.indexOf(this.step);
    if (currentIndex < steps.length - 1) {
      this.step = steps[currentIndex + 1];
      this.lastUpdated = new Date();
    }
  }

  /**
   * Reset collected data for new symptom
   */
  resetCollectedData() {
    this.collectedData = {
      symptomOnset: null,
      symptomDuration: null,
      symptomSeverity: null,
      symptomLocation: null,
      symptomType: null,
      symptomTriggers: null,
      associatedSymptoms: [],
      medicalHistory: null,
      medications: null,
      allergies: null,
      temperature: null,       // TRIAGE PROTOCOL
    };
  }

  /**
   * End consultation and prepare for export
   */
  end() {
    this.isActive = false;
    this.lastUpdated = new Date();
  }

  /**
   * Reset entire session
   */
  reset() {
    this.isActive = false;
    this.primarySymptom = null;
    this.step = "initial";
    this.questionsAsked.clear();
    this.resetCollectedData();
    this.greetingProvided = false;
    this.lastUpdated = new Date();
  }

  /**
   * Serialize session for storage
   */
  toJSON() {
    return {
      userId: this.userId,
      userEmail: this.userEmail,
      isActive: this.isActive,
      primarySymptom: this.primarySymptom,
      step: this.step,
      questionsAsked: Array.from(this.questionsAsked),
      collectedData: this.collectedData,
      greetingProvided: this.greetingProvided,
      createdAt: this.createdAt,
      lastUpdated: this.lastUpdated,
    };
  }

  /**
   * Restore session from serialized data
   */
  static fromJSON(data) {
    const session = new ConsultationSession(data.userId, data.userEmail);
    session.isActive = data.isActive;
    session.primarySymptom = data.primarySymptom;
    session.step = data.step;
    session.questionsAsked = new Set(data.questionsAsked);
    session.collectedData = data.collectedData;
    session.greetingProvided = data.greetingProvided;
    session.createdAt = new Date(data.createdAt);
    session.lastUpdated = new Date(data.lastUpdated);
    return session;
  }
}

/**
 * Session Storage Manager
 * Handles per-user session persistence with strict isolation
 */
class SessionStorage {
  constructor() {
    this.storageKey = "medicalChatbot_sessions_v2";
    // Detect environment: prefer browser localStorage, otherwise use an in-memory fallback
    try {
      this._hasLocalStorage = typeof localStorage !== 'undefined' && localStorage !== null;
    } catch (e) {
      this._hasLocalStorage = false;
    }
    this._memoryStore = {}; // fallback for non-browser environments (Node tests)
  }

  /**
   * Load session for specific user
   * @param {string} userId
   * @param {string} userEmail
   * @returns {ConsultationSession}
   */
  loadSession(userId, userEmail) {
    // Validate parameters
    if (!userId || !userEmail) {
      console.warn("Invalid userId or userEmail provided");
      return new ConsultationSession(userId, userEmail);
    }

    try {
      const allSessions = this._loadAllSessions();
      const sessionKey = this._generateSessionKey(userId, userEmail);
      const sessionData = allSessions[sessionKey];

      if (sessionData) {
        // Verify data belongs to this user (security check)
        if (sessionData.userEmail !== userEmail || sessionData.userId !== userId) {
          console.error("Session data mismatch - data isolation breach detected");
          return new ConsultationSession(userId, userEmail);
        }
        return ConsultationSession.fromJSON(sessionData);
      }
    } catch (error) {
      console.error("Error loading session:", error);
    }

    return new ConsultationSession(userId, userEmail);
  }

  /**
   * Save session for specific user
   * @param {ConsultationSession} session
   */
  saveSession(session) {
    if (!session || !session.userId || !session.userEmail) {
      console.error("Cannot save invalid session");
      return;
    }

    try {
      const allSessions = this._loadAllSessions();
      const sessionKey = this._generateSessionKey(session.userId, session.userEmail);
      allSessions[sessionKey] = session.toJSON();
      if (this._hasLocalStorage) {
        localStorage.setItem(this.storageKey, JSON.stringify(allSessions));
      } else {
        // in-memory fallback
        this._memoryStore = allSessions;
      }
    } catch (error) {
      console.error("Error saving session:", error);
    }
  }

  /**
   * Clear session for specific user
   * @param {string} userId
   * @param {string} userEmail
   */
  clearSession(userId, userEmail) {
    if (!userId || !userEmail) return;

    try {
      const allSessions = this._loadAllSessions();
      const sessionKey = this._generateSessionKey(userId, userEmail);
      delete allSessions[sessionKey];
      if (this._hasLocalStorage) {
        localStorage.setItem(this.storageKey, JSON.stringify(allSessions));
      } else {
        this._memoryStore = allSessions;
      }
    } catch (error) {
      console.error("Error clearing session:", error);
    }
  }

  /**
   * Verify data isolation - ensure user can only access their own data
   * @param {string} userId
   * @param {string} userEmail
   * @returns {boolean}
   */
  verifyUserOwnership(userId, userEmail) {
    try {
      const session = this.loadSession(userId, userEmail);
      return session.userId === userId && session.userEmail === userEmail;
    } catch {
      return false;
    }
  }

  /**
   * Generate secure session key
   * @private
   */
  _generateSessionKey(userId, userEmail) {
    // Use both userId and email to prevent cross-user access
    return `${userId}::${userEmail}`;
  }

  /**
   * Load all sessions (internal use only)
   * @private
   */
  _loadAllSessions() {
    try {
      if (this._hasLocalStorage) {
        const data = localStorage.getItem(this.storageKey);
        return data ? JSON.parse(data) : {};
      }
      return this._memoryStore || {};
    } catch {
      return {};
    }
  }
}

// Export singletons
export const sessionStorage = new SessionStorage();

export { ConsultationSession, SessionStorage };
