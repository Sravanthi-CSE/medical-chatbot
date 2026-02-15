import { memo } from "react";

/**
 * SmartSuggestions component - Shows intelligent follow-up suggestions
 * based on the current symptom being discussed
 */
function SmartSuggestions({ currentSymptom, onSelectSuggestion }) {
  // Map symptoms to their intelligent follow-up suggestions
  const suggestionMap = {
    fever: [
      "When did the fever start?",
      "What's your current temperature?",
      "Do you have chills or sweating?"
    ],
    cough: [
      "Is it a dry cough or productive?",
      "How long have you had it?",
      "Does it get worse at night?"
    ],
    headache: [
      "Where is the pain located?",
      "What does the pain feel like?",
      "Have you had this before?"
    ],
    "stomach pain": [
      "Where exactly is the pain?",
      "Did it start after eating?",
      "Any vomiting or diarrhea?"
    ],
    cold: [
      "Is your nose runny or stuffy?",
      "Do you have a sore throat?",
      "How long has this been going on?"
    ],
    vomiting: [
      "How many times have you vomited?",
      "Do you have abdominal pain?",
      "Any diarrhea or fever?"
    ],
    "body ache": [
      "Where are you hurting the most?",
      "Is it all over or specific spots?",
      "Do you have a fever?"
    ],
    diarrhea: [
      "How many times today?",
      "Is there blood or mucus?",
      "Do you have abdominal cramps?"
    ],
    sore_throat: [
      "Is swallowing painful?",
      "Do you have a fever?",
      "Any white spots in your throat?"
    ],
    fatigue: [
      "How long have you felt tired?",
      "Is this unusual for you?",
      "Any other symptoms?"
    ],
    insomnia: [
      "For how long can't you sleep?",
      "Do you feel stressed or anxious?",
      "What keeps you awake?"
    ],
    rash: [
      "Where is the rash located?",
      "Is it itchy or painful?",
      "When did it appear?"
    ],
    dizziness: [
      "Is the room spinning?",
      "Do you feel lightheaded?",
      "Any nausea with this?"
    ],
    joint_pain: [
      "Which joints hurt?",
      "Is it worse during activity?",
      "Any swelling or redness?"
    ],
    anxiety: [
      "What triggers your anxiety?",
      "How do you usually cope?",
      "Does it affect your daily life?"
    ],
    stress: [
      "What's causing the stress?",
      "How long has this been going on?",
      "How is it affecting you?"
    ],
    depression: [
      "How long have you felt this way?",
      "Do you lose interest in things?",
      "Any thoughts of harming yourself?"
    ],
    allergies: [
      "What triggers your allergies?",
      "Is it seasonal or year-round?",
      "Any respiratory symptoms?"
    ],
    digestive: [
      "When did this start?",
      "What foods trigger it?",
      "Any other digestive issues?"
    ],
    nosebleed: [
      "How much are you bleeding?",
      "How often does this happen?",
      "Any recent head injuries?"
    ],
    low_back_pain: [
      "When did it start?",
      "What makes it better or worse?",
      "Is it sharp or dull?"
    ]
  };

  if (!currentSymptom) {
    return null;
  }

  const suggestions = suggestionMap[currentSymptom.toLowerCase()] || 
                      suggestionMap[currentSymptom.toLowerCase().replace(" ", "_")] ||
                      null;

  if (!suggestions || suggestions.length === 0) {
    return null;
  }

  return (
    <div className="mb-4 bg-gradient-to-r from-cyan-500/10 to-blue-500/10 dark:from-cyan-900/20 dark:to-blue-900/20 border border-cyan-200 dark:border-cyan-700 rounded-lg p-3 md:p-4">
      <p className="text-xs md:text-sm font-semibold text-gray-700 dark:text-cyan-300 mb-2">
        💡 Quick Questions:
      </p>
      <div className="flex flex-col gap-2">
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            onClick={() => onSelectSuggestion(suggestion)}
            className="text-left text-xs md:text-sm bg-white dark:bg-[#0f1b2a] hover:bg-cyan-50 dark:hover:bg-[#132c42] border border-cyan-200 dark:border-[#213047] rounded px-3 py-2 transition-colors text-gray-700 dark:text-cyan-300 hover:text-cyan-700 dark:hover:text-cyan-200 truncate"
          >
            → {suggestion}
          </button>
        ))}
      </div>
    </div>
  );
}

export default memo(SmartSuggestions, (prevProps, nextProps) => {
  return (
    prevProps.currentSymptom === nextProps.currentSymptom &&
    prevProps.onSelectSuggestion === nextProps.onSelectSuggestion
  );
});
