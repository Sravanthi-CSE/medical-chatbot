/**
 * Medical Logic Service - ENHANCED
 * Provides AI-powered medical consultation responses with 20+ symptoms
 * DISCLAIMER: This is for educational purposes only
 */

// Track analytics internally
export const analyticsTracker = {
  chats: [],
  addChat: (symptom, response) => {
    analyticsTracker.chats.push({
      symptom,
      timestamp: new Date().toISOString(),
      responseType: response && response.type ? response.type : "unknown"
    });
  },
  getAnalytics: () => {
    const symptomCounts = {};
    analyticsTracker.chats.forEach(chat => {
      symptomCounts[chat.symptom] = (symptomCounts[chat.symptom] || 0) + 1;
    });
    return {
      totalChats: analyticsTracker.chats.length,
      uniqueSymptoms: Object.keys(symptomCounts).length,
      symptomFrequency: symptomCounts,
      chats: analyticsTracker.chats
    };
  }
};

// Helper: Return time-based greeting with user's name
const getTimeGreeting = (userName = "User") => {
  try {
    const hour = new Date().getHours();
    const name = userName ? userName.split(" ")[0] : "User";
    let greeting = "";
    if (hour < 12) greeting = `Good morning, ${name}! 👋`;
    else if (hour < 18) greeting = `Good afternoon, ${name}! 👋`;
    else greeting = `Good evening, ${name}! 👋`;
    
    return `${greeting}\nHow are you feeling today?`;
  } catch (e) {
    return `Hello, ${userName || "User"}! 👋\nHow are you feeling today?`;
  }
};

const medicalDatabase = {
  fever: {
    title: "Fever",
    description: "Elevated body temperature above 98.6°F (37°C)",
    possibleCauses: [
      "Common cold or flu",
      "Bacterial infection (strep throat, UTI)",
      "Viral infection (COVID-19, mumps)",
      "Urinary tract infection",
      "Pneumonia",
      "Measles or chickenpox",
      "Tuberculosis",
      "Malaria"
    ],
    suggestions: [
      "Rest in a cool environment",
      "Drink plenty of fluids (water, electrolyte drinks)",
      "Use fever-reducing home remedies (warm compresses)",
      "Keep room cool and humid with a humidifier",
      "Avoid heavy meals; eat light nutrient-rich food",
      "Monitor temperature regularly",
      "Stay hydrated with coconut water or ORS"
    ],
    otcMedicine: [
      "Paracetamol/Acetaminophen (500mg) - Every 4-6 hours",
      "Ibuprofen (200-400mg) - Every 6-8 hours",
      "Aspirin (500mg) - For adults only",
      "Multivitamins with Zinc - To boost immunity"
    ],
    warningSigns: [
      "Fever above 103°F (39.4°C) - High risk",
      "Fever lasting more than 5-7 days",
      "Severe headache or stiff neck",
      "Difficulty breathing or chest pain",
      "Confusion or unusual behavior",
      "Purple rash on body",
      "Seizures or convulsions"
    ],
    followUpQuestions: [
      "How high is your fever (in Fahrenheit)?",
      "How long have you had the fever?",
      "Any body ache or chills?",
      "Recent travel or exposure?",
      "Any underlying health conditions?"
    ]
  },

  cough: {
    title: "Cough",
    description: "Involuntary expulsion of air from lungs",
    possibleCauses: [
      "Common cold or flu",
      "Allergies (pollen, dust)",
      "Asthma or reactive airway",
      "Bronchitis or acute bronchiolitis",
      "Pneumonia",
      "GERD (acid reflux)",
      "Whooping cough (pertussis)",
      "Tuberculosis",
      "Smoking or secondhand smoke",
      "Environmental irritants"
    ],
    suggestions: [
      "Stay hydrated - drink warm water, herbal tea, honey",
      "Use honey (1-2 teaspoons) to soothe throat",
      "Gargle with salt water (1/2 teaspoon in warm water)",
      "Use a humidifier or steam inhalation",
      "Avoid smoking and smoke exposure",
      "Get adequate rest (7-9 hours)",
      "Avoid cold foods and cold drinks",
      "Try ginger or turmeric milk"
    ],
    otcMedicine: [
      "Cough suppressants (Dextromethorphan 10-20mg)",
      "Expectorants (Guaifenesin 200mg) - Helps clear mucus",
      "Throat lozenges with menthol",
      "Honey-based cough syrup",
      "Antihistamines (for allergy-related cough)"
    ],
    warningSigns: [
      "Cough lasting more than 3 weeks",
      "Coughing up blood or bloody mucus",
      "Severe shortness of breath",
      "Chest pain while coughing",
      "High fever (above 101°F) with cough",
      "Wheezing sounds or difficulty breathing",
      "Weight loss with persistent cough"
    ],
    followUpQuestions: [
      "Is it a dry cough or does it produce mucus?",
      "What color is the mucus if any (clear, yellow, green)?",
      "How long have you had this cough?",
      "Any fever or body ache?",
      "Do you have asthma or allergies?"
    ]
  },

  headache: {
    title: "Headache",
    description: "Pain or discomfort in the head or scalp",
    possibleCauses: [
      "Stress and anxiety",
      "Tension headache (muscle tension)",
      "Migraine (throbbing pain)",
      "Dehydration (most common cause)",
      "Eye strain from screens",
      "Poor posture",
      "Lack of sleep",
      "Sinus infection or sinusitis",
      "High blood pressure",
      "Caffeine withdrawal",
      "Weather changes",
      "Hormonal changes (menstrual cycle)"
    ],
    suggestions: [
      "Drink plenty of water (dehydration is common cause)",
      "Rest in a quiet, dark room for 20-30 minutes",
      "Apply warm or cold compress to head/neck",
      "Do relaxation exercises or meditation",
      "Avoid screen time for extended periods",
      "Take regular breaks during work (20-20-20 rule)",
      "Massage neck and shoulders gently",
      "Get 7-9 hours of sleep",
      "Manage stress with yoga or deep breathing"
    ],
    otcMedicine: [
      "Paracetamol (500mg) - For general headaches",
      "Ibuprofen (200-400mg) - For inflammation",
      "Aspirin (500mg) - For adults",
      "Migraine-specific medications (triptans)",
      "Caffeine-based pain relievers"
    ],
    warningSigns: [
      "Sudden severe headache (worst pain of your life)",
      "Headache with high fever (above 103°F)",
      "Stiff neck accompanied by headache",
      "Vision changes or blurred vision",
      "Confusion or difficulty speaking",
      "Weakness in arms or legs",
      "Headache after head injury",
      "Persistent headache for more than a week"
    ],
    followUpQuestions: [
      "Where is the headache located (front, back, sides)?",
      "Is it throbbing, pressure-like, sharp, or dull?",
      "When did it start and how often occurs?",
      "Have you had similar headaches before?",
      "Any known triggers (stress, food, weather)?",
      "Do you have nausea, vision changes, or sensitivity to light?"
    ]
  },

  chest_pain: {
    title: "Chest Pain",
    description: "Pain or discomfort in the chest area",
    possibleCauses: [
      "Muscle strain or chest wall tension",
      "Acid reflux or heartburn",
      "Anxiety or panic attacks",
      "Pleurisy (lung inflammation)",
      "Bronchitis or respiratory infection",
      "Pneumonia",
      "Pericarditis (heart membrane inflammation)",
      "Angina (heart-related chest pain)",
      "Heart attack (requires emergency care)",
      "Pulmonary embolism (blood clot in lung)"
    ],
    suggestions: [
      "Rest in a comfortable position",
      "Try to relax and practice deep breathing",
      "Apply heat or cold therapy to chest area",
      "Avoid strenuous activities",
      "Elevate head with pillows while resting",
      "Drink plenty of water to stay hydrated",
      "Avoid caffeine and stimulants",
      "Manage stress with gentle stretching or meditation",
      "Try antacids if heartburn-related"
    ],
    otcMedicine: [
      "Acetaminophen or ibuprofen - For muscle pain",
      "Antacids (Tums, Rolaids) - If acid reflux related",
      "H2 blockers - For heartburn",
      "Aspirin - ONLY if directed by healthcare provider"
    ],
    warningSigns: [
      "Severe chest pain or pressure",
      "Pain radiating to arm, jaw, or back",
      "Shortness of breath or difficulty breathing",
      "Chest pain with sweating or nausea",
      "Chest pain occurring at rest",
      "Chest pain lasting more than 15 minutes",
      "Dizziness or loss of consciousness",
      "Sudden onset of chest pain with severe intensity"
    ],
    followUpQuestions: [
      "Is it sharp pain, pressure, or aching?",
      "Does it radiate to your arm, shoulder, jaw, or back?",
      "When did it start and how long has it lasted?",
      "Do you have shortness of breath?",
      "Any sweating, nausea, or dizziness with it?",
      "Does rest or activity make it better or worse?",
      "Any recent cough, fever, or respiratory symptoms?"
    ]
  },

  "stomach pain": {
    title: "Stomach Pain / Abdominal Pain",
    description: "Discomfort or pain in the abdominal area",
    possibleCauses: [
      "Gastritis (stomach inflammation)",
      "Food poisoning",
      "Indigestion or heartburn",
      "Stomach ulcer",
      "Lactose intolerance",
      "Food allergy",
      "Irritable bowel syndrome (IBS)",
      "Appendicitis",
      "Kidney stones",
      "Crohn's disease",
      "Inflammatory bowel disease",
      "Constipation or gas"
    ],
    suggestions: [
      "Drink warm water or ginger/turmeric tea",
      "Eat light bland foods (rice, bread, bananas)",
      "Avoid spicy, oily, and heavy foods",
      "Get rest and avoid stress",
      "Use heating pad on stomach (helps muscle tension)",
      "Drink buttermilk or yogurt (if lactose tolerant)",
      "Avoid caffeine and alcohol",
      "Try peppermint tea for gas relief",
      "Eat fiber-rich foods for constipation"
    ],
    otcMedicine: [
      "Antacids (Tums, Rolaids) - For acidity",
      "H2 blockers (Ranitidine, Famotidine) - Reduce acid",
      "Proton pump inhibitors - Long-term acid reduction",
      "Anti-spasmodics (Dicyclomine) - For cramping",
      "Ginger supplements - Natural aid"
    ],
    warningSigns: [
      "Severe abdominal pain (unbearable)",
      "Vomiting blood or black material",
      "Black/tarry stools or bloody stools",
      "Pain lasting more than 24 hours",
      "Abdominal bloating and rigidity",
      "High fever (above 102°F) with pain",
      "Inability to eat or drink anything",
      "Sudden onset of severe pain"
    ],
    followUpQuestions: [
      "Exactly where is the pain (upper, lower, left, right)?",
      "On a scale of 1-10, how severe is the pain?",
      "Did it start after eating? What did you eat?",
      "Any vomiting, diarrhea, or constipation?",
      "How long has this been happening?",
      "Any recent changes in diet?"
    ]
  },

  cold: {
    title: "Common Cold",
    description: "Upper respiratory infection usually viral",
    possibleCauses: [
      "Rhinovirus infection (most common)",
      "Coronavirus (COVID-19, others)",
      "Adenovirus",
      "Respiratory syncytial virus (RSV)",
      "Direct contact with infected person",
      "Airborne contamination",
      "Weak immune system",
      "Seasonal changes"
    ],
    suggestions: [
      "Stay home and rest for 2-3 days",
      "Drink warm fluids (water, tea, broth)",
      "Use saline nasal drops or spray",
      "Gargle with warm salt water",
      "Use honey for throat soothing",
      "Avoid spreading to others (cover mouth)",
      "Wash hands frequently and properly",
      "Use tissues and dispose immediately",
      "Elevate head while sleeping"
    ],
    otcMedicine: [
      "Decongestants (pseudoephedrine) - For nasal congestion",
      "Antihistamines (cetirizine) - For sneezing",
      "Pain relievers (acetaminophen, ibuprofen)",
      "Cough medicine - For persistent cough",
      "Vitamin C supplements",
      "Zinc lozenges - May shorten duration"
    ],
    warningSigns: [
      "Fever above 100.4°F lasting more than 3 days",
      "Symptoms lasting more than 10 days",
      "Difficulty breathing or wheezing",
      "Blue lips or face",
      "Severe or worsening symptoms",
      "Chest pain or pressure",
      "Persistent high fever",
      "Signs of pneumonia (yellow/green sputum)"
    ],
    followUpQuestions: [
      "Do you have fever? If yes, how high?",
      "Any difficulty breathing?",
      "How long have you had these symptoms?",
      "Have you been in contact with sick people?",
      "Do you have underlying health conditions?",
      "Are you vaccinated against COVID-19 or flu?"
    ]
  },

  vomiting: {
    title: "Vomiting / Nausea",
    description: "Forceful expulsion of stomach contents",
    possibleCauses: [
      "Gastroenteritis (stomach flu)",
      "Food poisoning",
      "Migraine",
      "Motion sickness",
      "Medication side effects",
      "Pregnancy",
      "Inner ear disorder (vertigo)",
      "Viral or bacterial infection",
      "Appendicitis",
      "Concussion or head injury"
    ],
    suggestions: [
      "Rest and avoid food initially (fast for 4-6 hours)",
      "Sip clear fluids slowly (water, electrolytes)",
      "Once better, eat bland foods (crackers, toast)",
      "Avoid dairy and spicy foods",
      "Keep bedroom cool and dark",
      "Breathe fresh air to prevent nausea",
      "Ginger tea can help settle stomach",
      "Avoid strong smells",
      "Keep head elevated"
    ],
    otcMedicine: [
      "Anti-nausea medication (ginger-based)",
      "Bismuth subsalicylate (Pepto-Bismol)",
      "Dimenhydrinate (Dramamine)",
      "Electrolyte solutions (ORS)",
      "Peppermint tea"
    ],
    warningSigns: [
      "Severe dehydration signs (dark urine, dizziness)",
      "Vomiting for more than 24 hours",
      "Vomiting blood or coffee-ground material",
      "Severe abdominal pain",
      "Unable to keep any liquids down",
      "Rapid heartbeat above 100 bpm",
      "Fainting or confusion",
      "Signs of shock"
    ],
    followUpQuestions: [
      "Have you eaten recently? What did you eat?",
      "Any fever or body ache?",
      "How long has this been happening?",
      "Any history of migraines?",
      "Is anyone else sick at home?",
      "Any recent travel?"
    ]
  },

  "body ache": {
    title: "Body Ache / Muscle Pain / Myalgia",
    description: "Generalized pain or soreness in muscles",
    possibleCauses: [
      "Flu or viral infection",
      "Muscle strain from over-exercise",
      "Poor posture or repetitive motion",
      "Fibromyalgia",
      "Rheumatoid arthritis",
      "Lupus or autoimmune conditions",
      "Dehydration",
      "Lack of physical activity",
      "Lyme disease",
      "Chronic fatigue syndrome"
    ],
    suggestions: [
      "Get adequate rest (7-9 hours minimum)",
      "Apply warm compress or heating pad (15-20 min)",
      "Do gentle stretching exercises",
      "Massage affected areas gently",
      "Stay hydrated with 8-10 glasses water",
      "Take warm baths with Epsom salt",
      "Light walking or gentle yoga",
      "Maintain good posture throughout day",
      "Avoid overexertion"
    ],
    otcMedicine: [
      "Ibuprofen (200-400mg) - Anti-inflammatory",
      "Naproxen (220mg) - Longer lasting",
      "Paracetamol (500mg) - Pain relief",
      "Muscle relaxants (cyclobenzaprine)",
      "Topical pain relief creams"
    ],
    warningSigns: [
      "Severe pain limiting movement completely",
      "Muscle swelling or redness",
      "Severe weakness or paralysis",
      "Fever (above 100°F) with body ache",
      "Pain after trauma or injury",
      "Numbness or tingling sensations",
      "Pain lasting more than 2 weeks",
      "Difficulty breathing or chest pain"
    ],
    followUpQuestions: [
      "Which specific areas are affected?",
      "Did you exercise or strain recently?",
      "Any fever? If yes, how high?",
      "How severe is pain (1-10 scale)?",
      "Any swelling or redness?",
      "Any recent injuries or accidents?"
    ]
  },

  diarrhea: {
    title: "Diarrhea",
    description: "Frequent loose or watery bowel movements",
    possibleCauses: [
      "Viral gastroenteritis",
      "Bacterial infection (Salmonella, E. coli)",
      "Food intolerance (lactose)",
      "Medications (antibiotics)",
      "Inflammatory bowel disease",
      "Irritable bowel syndrome (IBS)",
      "Contaminated water or food",
      "Malabsorption syndrome",
      "Traveler's diarrhea"
    ],
    suggestions: [
      "Stay hydrated with oral rehydration solutions",
      "Eat bland foods (rice, bananas, crackers)",
      "Avoid dairy, fats, and high-fiber foods",
      "Get proper rest",
      "Use oral rehydration salts (ORS)",
      "Avoid caffeine and alcohol",
      "Gradually return to normal diet",
      "Eat small frequent meals",
      "Avoid spicy and oily foods"
    ],
    otcMedicine: [
      "Loperamide (Imodium) - Use if no fever",
      "Bismuth subsalicylate (Pepto-Bismol)",
      "Oral rehydration solutions",
      "Probiotics - Can help restore gut bacteria"
    ],
    warningSigns: [
      "Severe dehydration signs",
      "Bloody or black diarrhea",
      "High fever (above 102°F)",
      "Severe abdominal cramps",
      "Diarrhea lasting more than 3 days",
      "Dizziness or fainting",
      "In children: >6 hrs without urination",
      "Signs of dehydration in infants"
    ],
    followUpQuestions: [
      "How many times per day?",
      "Any blood or mucus?",
      "Recent food or travel?",
      "Any fever?",
      "Abdominal pain severity?",
      "Recent antibiotic use?"
    ]
  },

  sore_throat: {
    title: "Sore Throat / Pharyngitis",
    description: "Throat pain or discomfort",
    possibleCauses: [
      "Strep throat (bacterial)",
      "Viral pharyngitis",
      "Common cold",
      "Influenza",
      "Mononucleosis",
      "Allergies",
      "Dry air",
      "Smoking or smoke exposure",
      "Acid reflux",
      "Epiglottitis"
    ],
    suggestions: [
      "Gargle with warm salt water (4-6 times daily)",
      "Drink warm liquids (tea with honey)",
      "Use throat lozenges",
      "Apply warm compress to throat",
      "Get plenty of rest",
      "Use humidifier to add moisture",
      "Avoid cold and acidic foods",
      "Drink plenty of water"
    ],
    otcMedicine: [
      "Throat lozenges with menthol or zinc",
      "Paracetamol (500mg) - For pain",
      "Ibuprofen (200-400mg) - Anti-inflammatory",
      "Cough syrups with numbing agents",
      "Vitamin C supplements"
    ],
    warningSigns: [
      "Severe throat pain preventing swallowing",
      "Difficulty breathing",
      "Drooling excessively",
      "High fever (above 103°F)",
      "Swollen glands or nodes",
      "Rash along with sore throat",
      "Symptoms persisting beyond 1 week",
      "White patches on tonsils"
    ],
    followUpQuestions: [
      "How severe is the pain (1-10)?",
      "Any fever?",
      "Difficulty swallowing?",
      "White patches on throat?",
      "Swollen glands?",
      "Any cough?"
    ]
  },

  fatigue: {
    title: "Fatigue / Exhaustion",
    description: "Persistent tiredness or lack of energy",
    possibleCauses: [
      "Sleep deprivation",
      "Viral infections",
      "Thyroid disorders",
      "Anemia (low iron)",
      "Diabetes",
      "Depression or anxiety",
      "Chronic fatigue syndrome",
      "Heart disease",
      "Medication side effects",
      "Poor nutrition",
      "Stress and overwork"
    ],
    suggestions: [
      "Get 7-9 hours of quality sleep nightly",
      "Maintain consistent sleep schedule",
      "Exercise regularly (30 mins, 5 days/week)",
      "Eat balanced meals with iron-rich foods",
      "Stay hydrated throughout the day",
      "Manage stress with meditation/yoga",
      "Limit caffeine intake",
      "Spend time outdoors in sunlight",
      "Reduce screen time before bed"
    ],
    otcMedicine: [
      "Multivitamins - Daily nutrition",
      "Iron supplements (if anemic)",
      "Vitamin B12 supplements",
      "Vitamin D supplements - If deficient",
      "Ginseng or other natural tonics"
    ],
    warningSigns: [
      "Fatigue lasting more than 2 weeks",
      "Unexplained weight loss",
      "Fever with fatigue",
      "Shortness of breath",
      "Chest pain",
      "Suicidal thoughts",
      "Unable to perform daily tasks",
      "Joint pain or other symptoms"
    ],
    followUpQuestions: [
      "How long have you been fatigued?",
      "How many hours of sleep do you get?",
      "Any recent stress or life changes?",
      "Weight changes recently?",
      "Any other symptoms?",
      "Any underlying health conditions?"
    ]
  },

  insomnia: {
    title: "Insomnia / Sleep Problems",
    description: "Difficulty falling or staying asleep",
    possibleCauses: [
      "Stress and anxiety",
      "Depression",
      "Poor sleep hygiene",
      "Screen time before bed",
      "Caffeine consumption",
      "Irregular sleep schedule",
      "Sleep apnea",
      "Restless leg syndrome",
      "Hormonal changes",
      "Medical conditions",
      "Medication side effects"
    ],
    suggestions: [
      "Establish consistent sleep-wake schedule",
      "Create dark, quiet, cool bedroom",
      "Avoid screens 1 hour before bed",
      "No caffeine after 3 PM",
      "Exercise regularly but not before bed",
      "Practice relaxation techniques (breathing)",
      "Keep bedroom temperature around 65-68°F",
      "Read or listen to calming music",
      "Avoid large meals before bedtime"
    ],
    otcMedicine: [
      "Melatonin supplements - Natural sleep aid",
      "Antihistamines - Sleep-inducing",
      "Valerian root - Herbal remedy",
      "Chamomile tea - Natural relaxant"
    ],
    warningSigns: [
      "Insomnia lasting more than 1 month",
      "Inability to function due to sleep loss",
      "Suicidal thoughts",
      "Hallucinations or confusion",
      "Sleep apnea (gasping during sleep)",
      "Severe daytime impairment",
      "Associated with depression"
    ],
    followUpQuestions: [
      "How long has this been happening?",
      "Can't fall asleep or can't stay asleep?",
      "How many hours of sleep per night?",
      "Any stress or anxiety?",
      "Screen time before bed?",
      "Caffeine consumption?"
    ]
  },

  rash: {
    title: "Rash / Skin Irritation",
    description: "Irregular inflammatory changes in skin appearance",
    possibleCauses: [
      "Allergic reactions",
      "Contact dermatitis",
      "Atopic dermatitis (eczema)",
      "Psoriasis",
      "Fungal infections",
      "Bacterial infection",
      "Viral infections (chicken pox, measles)",
      "Heat rash",
      "Urticaria (hives)",
      "Medication side effects"
    ],
    suggestions: [
      "Avoid scratching the affected area",
      "Keep skin clean and dry",
      "Use fragrance-free moisturizer",
      "Wear soft, breathable clothing",
      "Avoid harsh soaps or detergents",
      "Apply cool compresses",
      "Take lukewarm (not hot) showers",
      "Identify and avoid triggers",
      "Use hypoallergenic products"
    ],
    otcMedicine: [
      "Hydrocortisone cream (1%) - For inflammation",
      "Antihistamine creams - For itching",
      "Calamine lotion - For cooling effect",
      "Oral antihistamines (cetirizine) - For itching",
      "Moisturizing lotions"
    ],
    warningSigns: [
      "Rash with fever above 101°F",
      "Rash spreading rapidly (>50% body)",
      "Severe itching affecting sleep",
      "Signs of infection (pus, warmth)",
      "Difficulty breathing or throat tightness",
      "Rash with purple/black dots",
      "Rash covering face or genitals",
      "Severe swelling"
    ],
    followUpQuestions: [
      "When did the rash appear?",
      "Where is it located?",
      "Is it itchy, painful, or both?",
      "Any recent exposure to new substances?",
      "Any fever or other symptoms?",
      "How is it spreading?"
    ]
  },

  dizziness: {
    title: "Dizziness / Vertigo",
    description: "Feeling of spinning or lightheadedness",
    possibleCauses: [
      "Inner ear disorder (BPPV)",
      "Vestibular neuritis",
      "Meniere's disease",
      "Low blood pressure",
      "Anemia",
      "Dehydration",
      "Anxiety or panic attacks",
      "Medication side effects",
      "Heart conditions",
      "Blood sugar issues"
    ],
    suggestions: [
      "Sit or lie down immediately if dizzy",
      "Move slowly and carefully",
      "Stay hydrated with water",
      "Eat regular meals to maintain blood sugar",
      "Limit caffeine and alcohol",
      "Practice balance exercises",
      "Get adequate sleep",
      "Manage stress effectively",
      "Check blood pressure regularly"
    ],
    otcMedicine: [
      "Antihistamines (meclizine) - For motion",
      "Ginger supplements - Can help",
      "Multivitamins - If deficient",
      "Iron supplements - If anemic"
    ],
    warningSigns: [
      "Dizziness with chest pain",
      "Severe headache with dizziness",
      "Loss of consciousness",
      "Difficulty speaking or vision changes",
      "Weakness on one side",
      "Fainting episodes",
      "Dizziness lasting more than 1 week",
      "Associated with confusion"
    ],
    followUpQuestions: [
      "Is it spinning (vertigo) or lightheaded?",
      "How long does each episode last?",
      "When did it start?",
      "Associated symptoms?",
      "Any recent head injury?",
      "Any hearing problems?"
    ]
  },

  joint_pain: {
    title: "Joint Pain / Arthritis",
    description: "Pain, stiffness, or swelling in joints",
    possibleCauses: [
      "Osteoarthritis (wear and tear)",
      "Rheumatoid arthritis (RA)",
      "Gout",
      "Lupus",
      "Injury or strain",
      "Bursitis",
      "Tendinitis",
      "Lyme disease",
      "Viral infections"
    ],
    suggestions: [
      "Rest the affected joint",
      "Apply ice for acute pain (15-20 min)",
      "Use compression wrap for support",
      "Elevate joint when possible",
      "Gentle stretching and movement",
      "Maintain healthy weight",
      "Low-impact exercises (swimming)",
      "Use assistive devices if needed",
      "Apply heat for chronic pain"
    ],
    otcMedicine: [
      "Ibuprofen (200-400mg) - Anti-inflammatory",
      "Naproxen (220mg) - Longer lasting",
      "Glucosamine/Chondroitin - For cartilage",
      "Topical pain relief creams"
    ],
    warningSigns: [
      "Sudden severe joint pain",
      "Joint deformity",
      "Unable to move joint",
      "Swelling with redness and warmth",
      "Fever with joint pain",
      "Multiple joints affected suddenly",
      "Symptoms not improving after 6 weeks"
    ],
    followUpQuestions: [
      "Which joint(s) are affected?",
      "When did the pain start?",
      "Pain severity (1-10)?",
      "Swelling or redness?",
      "Recent injury?",
      "Any underlying arthritis?"
    ]
  },

  anxiety: {
    title: "Anxiety / Panic Attack",
    description: "Intense worry, fear, or panic sensations",
    possibleCauses: [
      "Stress and pressure",
      "Panic disorder",
      "Generalized anxiety disorder",
      "Social anxiety",
      "Caffeine overuse",
      "Sleep deprivation",
      "Medical conditions (thyroid)",
      "Medication side effects",
      "Trauma or PTSD"
    ],
    suggestions: [
      "Practice deep breathing exercises",
      "Progressive muscle relaxation",
      "Mindfulness meditation",
      "Regular exercise (aerobic)",
      "Limit caffeine and alcohol",
      "Get 7-9 hours sleep",
      "Maintain social connections",
      "Spend time in nature",
      "Keep a worry journal"
    ],
    otcMedicine: [
      "Magnesium supplements - Calming effect",
      "L-theanine - Amino acid for relaxation",
      "Lavender aromatherapy",
      "Chamomile tea - Natural relaxant"
    ],
    warningSigns: [
      "Panic attacks becoming more frequent",
      "Anxiety affecting daily functioning",
      "Suicidal thoughts",
      "Severe chest pain with anxiety",
      "Difficulty breathing (shortness)",
      "Severe panic lasting hours",
      "Inability to work or socialize"
    ],
    followUpQuestions: [
      "When did anxiety start?",
      "How often do panic attacks occur?",
      "Physical symptoms during episodes?",
      "Known triggers?",
      "Impact on daily life?",
      "Any recent major life changes?"
    ]
  },

  nosebleed: {
    title: "Nosebleed / Epistaxis",
    description: "Bleeding from the nasal passages",
    possibleCauses: [
      "Dry air or low humidity",
      "Nasal trauma",
      "High blood pressure",
      "Clotting disorders",
      "Nasal polyps",
      "Anticoagulant medications",
      "Nasal infections or allergies",
      "Excessive nose picking",
      "Extreme altitude"
    ],
    suggestions: [
      "Sit upright or lean forward slightly",
      "Pinch nose firmly for 10 minutes",
      "Apply ice to bridge of nose",
      "Don't lie flat",
      "Use saline nasal spray",
      "Use humidifier for dry air",
      "Avoid picking or blowing nose",
      "Keep room temperature moderate",
      "Avoid hot foods or drinks"
    ],
    otcMedicine: [
      "Nasal decongestants - Reduce bleeding",
      "Hydrogen peroxide solution (3%)",
      "Saline nasal spray",
      "Vitamin K supplements - For clotting"
    ],
    warningSigns: [
      "Nosebleed lasting more than 20 minutes",
      "Heavy bleeding from both nostrils",
      "Nosebleeds occurring frequently",
      "Bleeding with signs of clotting disorder",
      "Difficulty breathing",
      "Fainting or severe dizziness",
      "Blood in vomit or stools"
    ],
    followUpQuestions: [
      "How long has it been bleeding?",
      "Bleeding from both sides?",
      "Has this happened before?",
      "Any head trauma recently?",
      "On any blood thinners?",
      "Any high blood pressure?"
    ]
  },

  low_back_pain: {
    title: "Low Back Pain / Lumbar Pain",
    description: "Pain in the lower back region",
    possibleCauses: [
      "Muscle strain",
      "Herniated disc",
      "Sciatica",
      "Osteoarthritis",
      "Poor posture",
      "Sedentary lifestyle",
      "Lifting heavy objects incorrectly",
      "Kidney stones",
      "Fibromyalgia"
    ],
    suggestions: [
      "Rest but don't completely immobilize",
      "Apply heat for muscle relaxation",
      "Apply ice for acute inflammation",
      "Practice good posture",
      "Strengthen core muscles",
      "Stretch hamstrings and hip flexors",
      "Sleep on firm mattress",
      "Avoid prolonged sitting",
      "Use proper lifting techniques"
    ],
    otcMedicine: [
      "Ibuprofen (200-400mg) - Anti-inflammatory",
      "Naproxen (220mg) - Longer lasting",
      "Muscle relaxants (cyclobenzaprine)",
      "Topical pain relief patches"
    ],
    warningSigns: [
      "Sudden severe back pain after injury",
      "Pain radiating down leg",
      "Numbness or tingling in legs",
      "Loss of bladder/bowel control",
      "Fever with back pain",
      "Unexplained weight loss",
      "Pain at night preventing sleep",
      "Pain spreading to chest"
    ],
    followUpQuestions: [
      "Did pain start after injury?",
      "Severity on 1-10 scale?",
      "Does pain radiate anywhere?",
      "Numbness or tingling?",
      "How long has this lasted?",
      "Any activity that makes it worse?"
    ]
  },

  regular_checkup: {
    title: "Health Information / Regular Checkup",
    description: "General health-related query",
    possibleCauses: ["Routine health maintenance"],
    suggestions: [
      "Schedule annual health checkup with primary care doctor",
      "Get preventive vaccinations updated",
      "Maintain healthy diet and exercise",
      "Get regular blood pressure checks",
      "Monitor BMI and weight",
      "Get recommended cancer screenings",
      "Dental checkups every 6 months",
      "Eye checkups annually"
    ],
    otcMedicine: ["Multivitamins for general health"],
    warningSigns: ["See doctor regularly for prevention"],
    followUpQuestions: [
      "When was your last checkup?",
      "Any family health history?",
      "Current medications?",
      "Any health concerns?"
    ]
  }
};

// ===== Additional symptom entries (added programmatically) =====
medicalDatabase.palpitations = {
  title: "Palpitations",
  description: "Sensation of rapid, strong, or irregular heartbeat",
  possibleCauses: [
    "Anxiety or panic attacks",
    "Excess caffeine or stimulant use",
    "Arrhythmia (irregular heartbeat)",
    "Thyroid overactivity (hyperthyroidism)",
    "Electrolyte imbalance",
    "Dehydration",
    "Medication side effects"
  ],
  suggestions: [
    "Sit or lie down and breathe slowly",
    "Avoid caffeine, nicotine, and stimulants",
    "Stay hydrated and rest",
    "Practice relaxation (deep breathing) to reduce anxiety-driven palpitations"
  ],
  otcMedicine: [
    "Avoid OTC stimulants (decongestants) until evaluated",
    "Electrolyte solutions if dehydrated"
  ],
  warningSigns: [
    "Chest pain or pressure",
    "Fainting or near-fainting",
    "Shortness of breath",
    "Very rapid or irregular heartbeat lasting several minutes"
  ],
  followUpQuestions: [
    "When did the palpitations start and how long do they last?",
    "Do you feel lightheaded, short of breath, or have chest pain?",
    "Any known heart disease or thyroid issues?",
    "Any new medications or stimulants (caffeine, energy drinks)?"
  ]
};

medicalDatabase.blurred_vision = {
  title: "Blurred Vision / Visual Disturbance",
  description: "Any vision change including blurring, double vision, or loss of detail",
  possibleCauses: [
    "Refractive errors (need for glasses)",
    "Acute migraine aura",
    "High or low blood sugar (diabetic effects)",
    "Transient ischemic attack or stroke (urgent)",
    "Eye infection or inflammation",
    "Medication side effects"
  ],
  suggestions: [
    "Stop driving or operating machinery until vision is clear",
    "Rest and avoid straining your eyes",
    "Ensure good lighting and avoid screens briefly",
    "Check blood sugar if diabetic"
  ],
  otcMedicine: [
    "Artificial tears for dry-eye related blurring",
    "Avoid OTC eye drops with vasoconstrictors for prolonged use"
  ],
  warningSigns: [
    "Sudden vision loss or double vision",
    "Drooping of face or weakness on one side",
    "Severe headache with vision change",
    "New slurred speech or confusion"
  ],
  followUpQuestions: [
    "Is the visual change sudden or gradual?",
    "Is it in one eye or both?",
    "Any headache, weakness, or difficulty speaking?",
    "Do you have diabetes or recent head injury?"
  ]
};

medicalDatabase.urinary_frequency = {
  title: "Increased Urination / Urinary Frequency",
  description: "Needing to pass urine more often than usual",
  possibleCauses: [
    "Urinary tract infection (UTI)",
    "High fluid intake or diuretics",
    "Diabetes mellitus (high blood sugar)",
    "Overactive bladder",
    "Pregnancy",
    "Prostate enlargement (in men)"
  ],
  suggestions: [
    "Maintain hydration but avoid excessive fluids before bedtime",
    "Empty bladder fully when urinating",
    "Avoid bladder irritants (caffeine, alcohol) until evaluated",
    "Consider a urine test if burning, blood, or fever present"
  ],
  otcMedicine: [
    "Phenazopyridine (for symptomatic relief of dysuria) - short term",
    "Cranberry supplement (limited evidence)"
  ],
  warningSigns: [
    "Fever or chills with urinary symptoms",
    "Blood in urine",
    "Severe flank pain or vomiting",
    "Inability to pass urine"
  ],
  followUpQuestions: [
    "Do you have pain or burning when you urinate?",
    "Any blood in the urine or cloudy urine?",
    "How long have you had increased frequency?",
    "Any fever, back pain, or nausea?"
  ]
};

medicalDatabase.leg_swelling = {
  title: "Leg Swelling / Edema",
  description: "Swelling of one or both legs due to fluid accumulation",
  possibleCauses: [
    "Injury or localized inflammation",
    "Venous insufficiency or varicose veins",
    "Deep vein thrombosis (DVT) - unilateral swelling",
    "Heart failure (both legs, worse at end of day)",
    "Kidney or liver disease",
    "Medication side effects (calcium channel blockers)"
  ],
  suggestions: [
    "Elevate legs when resting",
    "Avoid prolonged standing and wear compression stockings if advised",
    "Reduce salt intake",
    "Move regularly and perform gentle leg exercises"
  ],
  otcMedicine: [
    "Compression stockings (over-the-counter) for chronic venous swelling",
    "NSAIDs for inflammatory pain if appropriate"
  ],
  warningSigns: [
    "Sudden unilateral leg swelling with pain (possible DVT)",
    "Shortness of breath or chest pain (possible pulmonary embolus)",
    "Skin redness, warmth, or severe tenderness",
    "Rapidly worsening swelling"
  ],
  followUpQuestions: [
    "Is the swelling in one leg or both?",
    "Any pain, redness, or warmth?",
    "Any recent immobilization, surgery, or long travel?",
    "Do you have heart, kidney, or liver disease?"
  ]
};

/**
 * AI Fallback for Unsupported Symptoms
 * Generates intelligent responses based on symptom keywords
 */
/**
 * Session tracker for follow-up questions
 * @type {Object}
 */
export const sessionTracker = {
  currentSymptom: null,
  responses: {},
  questionIndex: 0,
  history: [],

  reset: () => {
    sessionTracker.currentSymptom = null;
    sessionTracker.responses = {};
    sessionTracker.questionIndex = 0;
  },

  setSymptom: (symptom) => {
    sessionTracker.currentSymptom = symptom;
    sessionTracker.questionIndex = 0;
    sessionTracker.responses = {};
  },

  addResponse: (question, answer) => {
    sessionTracker.responses[question] = answer;
  },

  getNextQuestion: (medicalInfo) => {
    if (!medicalInfo || !medicalInfo.followUpQuestions) return null;

    if (sessionTracker.questionIndex < medicalInfo.followUpQuestions.length) {
      const question = medicalInfo.followUpQuestions[sessionTracker.questionIndex];
      sessionTracker.questionIndex++;
      return question;
    }
    return null;
  }
};

/**
 * Consultation session tracker - Implements proper doctor consultation flow
 * NO data persists beyond current chat session (resets on chat clear/logout)
 */
export const consultationSession = {
  // Session state
  isActive: false,
  greetingProvided: false,  // Track if greeting was already sent
  primarySymptom: null,
  step: "initial", // initial, symptom_details, associated_symptoms, medical_history, assessment
  collectedInfo: {
    symptomDetails: {},
    associatedSymptoms: {},
    medicalHistory: {}
  },
  questionsAskedInStep: 0,  // Track how many questions asked in current step
  
  // ENHANCED: Track question categories that have been asked
  questionsAskedCategories: {
    symptomOnset: false,        // "When did it start?"
    symptomDuration: false,     // "How long have you had it?"
    symptomTiming: false,       // "Specific times it happens?"
    symptomSeverity: false,     // "1-10 scale?"
    symptomType: false,         // "Dry vs productive, etc?"
    symptomContext: false,      // "After eating, with fever, etc?"
    associatedCough: false,     // "Any cough with this?"
    associatedFever: false,     // "Any fever?"
    associatedChills: false,    // "Any chills or sweating?"
    medicalHistory: false,      // "Any chronic conditions?"
    medications: false,         // "What medications?"
    allergies: false            // "Any allergies?"
  },

  // ENHANCED: Store user's provided answers
  userResponses: {},
  
  // Initialize consultation (first symptom reported)
  start: (symptom) => {
    consultationSession.isActive = true;
    consultationSession.primarySymptom = symptom;
    consultationSession.step = "initial";
    consultationSession.greetingProvided = false;
    consultationSession.questionsAskedInStep = 0;
    consultationSession.collectedInfo = {
      symptomDetails: {},
      associatedSymptoms: {},
      medicalHistory: {}
    };
    // NEW: Reset question tracking for new symptom
    Object.keys(consultationSession.questionsAskedCategories).forEach(key => {
      consultationSession.questionsAskedCategories[key] = false;
    });
    consultationSession.userResponses = {};
  },

  // Mark greeting as provided (do not repeat)
  markGreetingProvided: () => {
    consultationSession.greetingProvided = true;
  },

  // Check if greeting already provided in this session
  hasGreetingProvided: () => {
    return consultationSession.greetingProvided;
  },

  // NEW: Mark a question category as asked
  markQuestionAsked: (category) => {
    if (consultationSession.questionsAskedCategories.hasOwnProperty(category)) {
      consultationSession.questionsAskedCategories[category] = true;
    }
  },

  // NEW: Check if a question category was already asked
  wasQuestionAsked: (category) => {
    return consultationSession.questionsAskedCategories[category] === true;
  },

  // NEW: Store user's answer
  storeAnswer: (category, answer) => {
    consultationSession.userResponses[category] = answer;
  },

  // NEW: Get stored answer
  getAnswer: (category) => {
    return consultationSession.userResponses[category] || null;
  },

  // NEW: Check what information we're missing
  getMissingInfo: () => {
    const missing = [];
    const onsetAsked = consultationSession.wasQuestionAsked("symptomOnset");
    const severityAsked = consultationSession.wasQuestionAsked("symptomSeverity");
    const typeAsked = consultationSession.wasQuestionAsked("symptomType");
    
    if (!onsetAsked) missing.push("onset");
    if (!severityAsked) missing.push("severity");
    if (!typeAsked) missing.push("type");
    
    return missing;
  },

  // NEW: Get summary of collected info for user acknowledgment
  getSummary: () => {
    const summary = [];
    if (Object.keys(consultationSession.collectedInfo.symptomDetails).length > 0) {
      summary.push(...Object.values(consultationSession.collectedInfo.symptomDetails));
    }
    if (Object.keys(consultationSession.collectedInfo.associatedSymptoms).length > 0) {
      summary.push(...Object.values(consultationSession.collectedInfo.associatedSymptoms));
    }
    return summary;
  },

  // Move to next step
  nextStep: () => {
    const steps = ["initial", "symptom_details", "associated_symptoms", "medical_history", "assessment"];
    const currentIndex = steps.indexOf(consultationSession.step);
    if (currentIndex < steps.length - 1) {
      consultationSession.step = steps[currentIndex + 1];
      consultationSession.questionsAskedInStep = 0;  // Reset for new step
    }
  },

  // Increment questions asked in current step
  incrementQuestionsInStep: () => {
    consultationSession.questionsAskedInStep++;
  },

  // Add collected information
  addInfo: (category, key, value) => {
    if (category === "symptomDetails") {
      consultationSession.collectedInfo.symptomDetails[key] = value;
    } else if (category === "medicalHistory") {
      consultationSession.collectedInfo.medicalHistory[key] = value;
    } else if (category === "associatedSymptoms") {
      consultationSession.collectedInfo.associatedSymptoms[key] = value;
    }
  },

  // Check if enough info collected to move on
  hasEnoughInfo: () => {
    const details = Object.keys(consultationSession.collectedInfo.symptomDetails).length;
    const associated = Object.keys(consultationSession.collectedInfo.associatedSymptoms).length;
    const history = Object.keys(consultationSession.collectedInfo.medicalHistory).length;
    
    // Should have at least some info from each step
    return details >= 2 && associated >= 1 && history >= 1;
  },

  // Reset for new consultation
  reset: () => {
    consultationSession.isActive = false;
    consultationSession.greetingProvided = false;
    consultationSession.primarySymptom = null;
    consultationSession.step = "initial";
    consultationSession.questionsAskedInStep = 0;
    consultationSession.collectedInfo = {
      symptomDetails: {},
      associatedSymptoms: {},
      medicalHistory: {}
    };
    // Reset question tracking
    Object.keys(consultationSession.questionsAskedCategories).forEach(key => {
      consultationSession.questionsAskedCategories[key] = false;
    });
    consultationSession.userResponses = {};
  }
};

/**
 * NEW: Analyze user message to detect what information they provided
 * Automatically marks question categories as answered
 */
const analyzeUserResponse = (userMessage) => {
  const message = (userMessage || "").toLowerCase();
  
  // Check for time/onset indicators
  if (message.match(/\b(yesterday|today|this morning|last night|week|month|day|hour|started|began|came on|noticed)\b/i)) {
    consultationSession.markQuestionAsked("symptomOnset");
    consultationSession.storeAnswer("symptomOnset", userMessage);
  }
  
  // Check for duration indicators
  if (message.match(/\b(for|during|hours|days|weeks|months|year|constant|all day|sometimes)\b/i)) {
    consultationSession.markQuestionAsked("symptomDuration");
    consultationSession.storeAnswer("symptomDuration", userMessage);
  }
  
  // Check for severity indicators
  if (message.match(/\b(severe|mild|moderate|bad|awful|unbearable|okay|fine|\d\d?|scale|10|9|8|7|6|5|4|3|2|1)\b/i)) {
    consultationSession.markQuestionAsked("symptomSeverity");
    consultationSession.storeAnswer("symptomSeverity", userMessage);
  }
  
  // Check for symptom type/nature indicators
  if (message.match(/\b(dry|wet|productive|thick|thin|phlegm|mucus|sharp|dull|throbbing|aching|pressure|burning|itchy)\b/i)) {
    consultationSession.markQuestionAsked("symptomType");
    consultationSession.storeAnswer("symptomType", userMessage);
  }
  
  // Check for context/trigger indicators
  if (message.match(/\b(after|before|when|eating|food|lying|morning|night|exercise|activity|activity)\b/i)) {
    consultationSession.markQuestionAsked("symptomContext");
    consultationSession.storeAnswer("symptomContext", userMessage);
  }
  
  // Check for associated symptoms
  if (message.match(/\b(fever|cough|cold|sore|pain|ache|nausea|vomit)\b/i)) {
    consultationSession.markQuestionAsked("associatedCough");
    consultationSession.markQuestionAsked("associatedFever");
    consultationSession.markQuestionAsked("associatedChills");
  }
  
  // Check for medical history mentions
  if (message.match(/\b(diabetes|diabetes|blood pressure|heart|asthma|condition|disease|disorder|thyroid|kidney|liver|cancer)\b/i)) {
    consultationSession.markQuestionAsked("medicalHistory");
    consultationSession.storeAnswer("medicalHistory", userMessage);
  }
  
  // Check for medication mentions
  if (message.match(/\b(taking|medicine|medication|pill|tablet|drug|supplement|vitamin|aspirin|ibuprofen|paracetamol|tylenol)\b/i)) {
    consultationSession.markQuestionAsked("medications");
    consultationSession.storeAnswer("medications", userMessage);
  }
  
  // Check for allergy mentions
  if (message.match(/\b(allerg|allergic|sensitivity|sensitive|intolerant|reaction|rash)\b/i)) {
    consultationSession.markQuestionAsked("allergies");
    consultationSession.storeAnswer("allergies", userMessage);
  }
};

/**
 * NEW: Get next smart question that hasn't been asked yet
 * Avoids repeating questions the user already answered
 */
const getNextSmartQuestion = (symptom) => {
  const notAsked = [];
  
  // Priority question list - ask these first if not yet asked
  const priorityQuestions = [
    { category: "symptomOnset", question: "When did this start?" },
    { category: "symptomDuration", question: "How long have you been experiencing this?" },
    { category: "symptomSeverity", question: "On a scale of 1-10, how severe is it?" },
    { category: "symptomType", question: "Can you describe more about what it feels like?" },
    { category: "symptomContext", question: "Is there anything specific that triggers it or makes it worse?" }
  ];
  
  priorityQuestions.forEach(item => {
    if (!consultationSession.wasQuestionAsked(item.category)) {
      notAsked.push(item.question);
    }
  });
  
  // If we have unanswered priority questions, return the first one
  return notAsked.length > 0 ? notAsked[0] : null;
};

/**
 * NEW: Create acknowledgment that summarizes what we learned
 */
const createContextAwareSummary = () => {
  const summary = [];
  
  const onsetAnswer = consultationSession.getAnswer("symptomOnset");
  const severityAnswer = consultationSession.getAnswer("symptomSeverity");
  const typeAnswer = consultationSession.getAnswer("symptomType");
  
  if (onsetAnswer) summary.push(`Started: ${onsetAnswer.substring(0, 40)}...`);
  if (severityAnswer) summary.push(`Severity: ${severityAnswer.substring(0, 40)}...`);
  if (typeAnswer) summary.push(`Type: ${typeAnswer.substring(0, 40)}...`);
  
  return summary.length > 0 ? `So, based on what you've told me: ${summary.join(", ")}` : null;
};

/**
 * Generate comprehensive follow-up questions based on symptom
 * @param {Object} medicalInfo - Medical information for symptom
 * @returns {string} - Formatted questions string
 */
const formatFollowUpQuestions = (medicalInfo) => {
  if (!medicalInfo || !medicalInfo.followUpQuestions) return "";

  let questions = "";
  medicalInfo.followUpQuestions.forEach((q, i) => {
    questions += `${i + 1}. ${q}\n`;
  });
  return questions;
};

/**
 * Analyze user's answers to follow-up questions
 * @param {string} answer - User's response
 * @param {string} question - The question being answered
 * @returns {Object} - Analysis of response
 */
const analyzeFollowUpResponse = (answer, medicalInfo) => {
  const lowerAnswer = answer.toLowerCase();
  let severity = "moderate";
  let urgency = "routine";

  // Check for severe indicators
  if (
    lowerAnswer.includes("severe") ||
    lowerAnswer.includes("worst") ||
    lowerAnswer.includes("unbearable") ||
    lowerAnswer.includes("emergency") ||
    lowerAnswer.includes("can't breathe") ||
    lowerAnswer.includes("chest pain") ||
    lowerAnswer.includes("blood") ||
    lowerAnswer.includes("dying")
  ) {
    severity = "severe";
    urgency = "emergency";
  } else if (
    lowerAnswer.includes("moderate") ||
    lowerAnswer.includes("bad") ||
    lowerAnswer.includes("worse") ||
    lowerAnswer.includes("high")
  ) {
    severity = "moderate-to-severe";
    urgency = "urgent";
  }

  // Analyze duration
  let duration = "short-term";
  if (
    lowerAnswer.includes("day") ||
    lowerAnswer.includes("week") ||
    lowerAnswer.includes("month") ||
    lowerAnswer.includes("year")
  ) {
    if (lowerAnswer.includes("week") || lowerAnswer.includes("month")) {
      duration = "long-term";
      urgency = urgency === "emergency" ? "emergency" : "important";
    }
  }

  return { severity, urgency, duration };
};

/**
 * Generate enhanced response with severity assessment
 * @param {Object} medicalInfo - Medical information
 * @param {Object} analysis - Analysis of responses
 * @returns {string} - Enhanced response
 */
const generateEnhancedResponse = (medicalInfo, analysis = {}) => {
  let response = `🏥 **${medicalInfo.title.toUpperCase()}**\n`;
  response += `_${medicalInfo.description}_\n\n`;

  // Add urgency indicator
  if (analysis.urgency === "emergency") {
    response += `🚨 **URGENT - SEEK MEDICAL ATTENTION IMMEDIATELY**\n`;
    response += `Please call emergency services or visit the nearest hospital.\n\n`;
  } else if (analysis.urgency === "urgent") {
    response += `⚠️ **IMPORTANT - Schedule a doctor's appointment soon**\n\n`;
  }

  // Add disclaimer
  response += `⚠️ **MEDICAL DISCLAIMER**\n`;
  response += `This is for EDUCATIONAL purposes only and is NOT a substitute for professional medical advice.\n`;
  response += `Always consult qualified healthcare professionals for medical concerns.\n\n`;

  // Possible causes
  response += `**📋 Possible Causes** (Most to Least Common):\n`;
  medicalInfo.possibleCauses.slice(0, 6).forEach((cause, i) => {
    response += `${i + 1}. ${cause}\n`;
  });

  // Home remedies
  response += `\n**💊 Suggested Home Remedies & Care:**\n`;
  medicalInfo.suggestions.slice(0, 5).forEach((suggestion, i) => {
    response += `${i + 1}. ${suggestion}\n`;
  });

  // OTC medicines
  response += `\n**🔬 Over-the-Counter Options** (Use as directed):\n`;
  medicalInfo.otcMedicine.slice(0, 4).forEach((medicine, i) => {
    response += `${i + 1}. ${medicine}\n`;
  });

  // Warning signs
  response += `\n**🚨 SEEK IMMEDIATE MEDICAL HELP IF YOU EXPERIENCE:**\n`;
  medicalInfo.warningSigns.slice(0, 5).forEach((sign, i) => {
    response += `${i + 1}. ${sign}\n`;
  });

  return response;
};

const generateAIResponse = (symptoms) => {
  const commonCauses = [
    "Viral or bacterial infection",
    "Environmental reaction",
    "Lifestyle factor"
  ];

  const generalSuggestions = [
    "Consult with a healthcare professional for proper diagnosis",
    "Monitor symptoms for any changes or worsening",
    "Maintain rest and adequate hydration",
    "Document when symptoms occur and potential triggers"
  ];

  return {
    type: "fallback_ai",
    response: `I don't have specific information about this exact symptom, but here's general guidance:\n\n**Possible Related Causes:**\n` +
      commonCauses.map(c => `• ${c}`).join("\n") +
      "\n\n**General Suggestions:**\n" +
      generalSuggestions.map(s => `• ${s}`).join("\n") +
      "\n\nFor unrecognized symptoms, it's best to consult with a healthcare professional who can examine you properly and provide accurate diagnosis.",
    followUpQuestions: [
      "Can you describe the symptom in more detail?",
      "When did this symptom start?",
      "Is it getting better or worse?"
    ]
  };
};

/**
 * IMPROVED: Analyze user symptoms with natural language generation
 */
export const analyzeMedicalQuery = (userMessage, userName = "User") => {
  try {
    // ==================== INPUT VALIDATION ====================
    // Validate input exists and is a string
    if (!userMessage || typeof userMessage !== "string") {
      return {
        type: "error",
        response: `I'm sorry, I didn't catch that. Could you please rephrase?`,
        priority: "normal"
      };
    }

    const message = userMessage.toLowerCase().trim();

    // Check if message is too short to be meaningful
    if (message.length < 2) {
      return {
        type: "empty_input",
        response: `Please tell me more about what you're experiencing.`,
        priority: "normal"
      };
    }

    // Check if message is suspiciously long (potential spam/malicious)
    if (message.length > 5000) {
      return {
        type: "invalid_input",
        response: `That's quite detailed! Let me focus on the most important part. Could you summarize your main symptom?`,
        priority: "normal"
      };
    }

    // Track for analytics
    analyticsTracker.addChat(message, { type: "query" });

    // ==================== EMERGENCY CHECK ====================
    if (checkEmergencySymptoms(userMessage)) {
      return {
        type: "emergency",
        response: generateEmergencyResponse(userName),
        priority: "critical"
      };
    }

    // ==================== GREETING RESPONSES ====================
    const greetingResponses = [
      `Hi there! I'm here to help. What's been bothering you recently?`,
      `Hello! I'm your medical assistant. Tell me, how can I support you today?`,
      `Hey! Thanks for reaching out. What symptoms or concerns can I help with?`
    ];

    if (message === "hi" || message === "hello" || message === "hey" || message === "help") {
      return {
        type: "greeting",
        response: greetingResponses[Math.floor(Math.random() * greetingResponses.length)]
      };
    }

    if (message.includes("thank") || message.includes("thanks")) {
      const thankYouResponses = [
        `You're welcome! Take care of yourself, and don't hesitate to reach out anytime.`,
        `Happy to help! Hope you feel better soon. Reach out whenever you need.`,
        `Glad I could assist! Your health matters. Talk soon! 😊`
      ];
      return {
        type: "acknowledgment",
        response: thankYouResponses[Math.floor(Math.random() * thankYouResponses.length)]
      };
    }

    // ==================== DETECT SYMPTOMS ====================
    let detectedSymptoms = [];
  const symptomKeywords = {
    fever: ["fever", "high temperature", "temp", "hot", "feverish"],
    cough: ["cough", "coughing", "persistent cough", "dry cough"],
    headache: ["headache", "head pain", "migraine", "head ache"],
    "stomach pain": ["stomach pain", "stomach ache", "abdominal pain", "belly pain", "gastric", "stomach issue"],
    cold: ["cold", "running nose", "common cold", "sniffles", "congestion"],
    vomiting: ["vomit", "vomiting", "nausea", "feeling sick", "throwing up", "nauseous"],
    "body ache": ["body ache", "body pain", "muscle ache", "myalgia", "muscle pain"],
    diarrhea: ["diarrhea", "loose motion", "loose stool", "diarrhoea"],
    sore_throat: ["sore throat", "throat pain", "throaty", "throat irritation"],
    fatigue: ["fatigue", "tired", "exhausted", "weakness", "weak"],
    insomnia: ["insomnia", "can't sleep", "sleep problems", "unable to sleep", "cannot sleep"],
    rash: ["rash", "skin rash", "skin irritation", "hives", "skin problem"],
    dizziness: ["dizzy", "dizzy", "vertigo", "lightheaded", "giddy"],
    joint_pain: ["joint pain", "joint ache", "arthritis", "joint issue"],
    anxiety: ["anxiety", "anxious", "panic", "stressed", "nervous"],
    stress: ["stress", "stressed out", "burnout"],
    depression: ["depression", "depressed", "hopeless", "sad"],
    allergies: ["allergy", "allergies", "sneeze", "itchy eyes", "allergic"],
    digestive: ["digestive", "bloating", "constipation", "indigestion", "gas", "acid"],
    nosebleed: ["nosebleed", "nose bleed", "bleeding nose"],
    low_back_pain: ["back pain", "lower back pain", "lumbar", "lower back"]
  };

  for (const [symptom, keywords] of Object.entries(symptomKeywords)) {
    if (keywords.some(keyword => message.includes(keyword))) {
      detectedSymptoms.push(symptom);
    }
  }

  // ==================== NO SYMPTOM DETECTED ====================
  if (detectedSymptoms.length === 0) {
    // NEW: Check if there's already an active consultation
    // User might be providing additional info without repeating the symptom keyword
    if (consultationSession.isActive && consultationSession.primarySymptom) {
      // Continue with the active consultation
      analyzeUserResponse(message);  // Detect what info they provided
      
      // Continue with the consultation flow
      const primarySymptom = consultationSession.primarySymptom;
      const medicalInfo = medicalDatabase[primarySymptom];
      let response = ``;
      const severity = analyzeSymptomSeverity(userMessage);
      const getRandomAcknowledgment = () => {
        const variants = [
          `Thank you for sharing that. `,
          `Got it, I understand. `,
          `I appreciate you sharing those details. `,
          `Thank you—that's helpful to know. `
        ];
        return variants[Math.floor(Math.random() * variants.length)];
      };

      // Check which step we're in
      if (consultationSession.step === "symptom_details") {
        const nextQuestion = getNextSmartQuestion(primarySymptom);
        if (nextQuestion) {
          response = getRandomAcknowledgment() + nextQuestion;
          consultationSession.incrementQuestionsInStep();
        } else {
          consultationSession.nextStep();
          response = getRandomAcknowledgment() + `Now let me ask about any other symptoms you might be experiencing:\\n\\n`;
          response += getAssociatedSymptomQuestions(primarySymptom);
          consultationSession.incrementQuestionsInStep();
        }
      } else if (consultationSession.step === "associated_symptoms") {
        if (consultationSession.questionsAskedInStep >= 1) {
          consultationSession.nextStep();
          const historyQuestions = getMedicalHistoryQuestions();
          response = getRandomAcknowledgment() + `Now, I need to know a bit about your medical history to give you better guidance:\\n\\n`;
          response += historyQuestions.questions;
          consultationSession.incrementQuestionsInStep();
        }
      } else if (consultationSession.step === "medical_history") {
        if (consultationSession.questionsAskedInStep >= 1 || consultationSession.hasEnoughInfo()) {
          consultationSession.nextStep();
          response = generateStructuredGuidance(primarySymptom, medicalInfo, severity);
        }
      } else if (consultationSession.step === "assessment") {
        response = getRandomAcknowledgment();
        response += generateStructuredGuidance(primarySymptom, medicalInfo, severity);
      }

      return {
        type: "consultation_ongoing",
        symptom: primarySymptom,
        response: response
      };
    }

    // If no active consultation, ask for symptoms
    const noSymptomVariants = [
      `I'm here to help! Could you describe what you're experiencing? For example, do you have fever, cough, headache, stomach pain, or something else?`,
      `Tell me more about how you're feeling. What symptoms or concerns brought you here today?`,
      `I want to help—please let me know what you're dealing with. What's bothering you?`
    ];
    
    return {
      type: "no_symptom",
      response: noSymptomVariants[Math.floor(Math.random() * noSymptomVariants.length)]
    };
  }

  // ==================== EXTRACT PRIMARY SYMPTOM ====================
  const primarySymptom = detectedSymptoms[0];
  const medicalInfo = medicalDatabase[primarySymptom];

  // ==================== UNKNOWN/UNCOMMON SYMPTOM ====================
  if (!medicalInfo) {
    const unknownSymptomVariants = [
      `I appreciate you reaching out. For symptoms I'm not familiar with or less common conditions, I'd recommend speaking with a licensed healthcare provider who can properly evaluate it.`,
      `That's a symptom I'm not equipped to fully advise on. A doctor would be the best person to examine you and give a proper assessment.`,
      `Thank you for sharing that. To be honest, for this particular symptom, you'd benefit most from a professional medical consultation.`
    ];
    
    return {
      type: "unknown_symptom",
      response: unknownSymptomVariants[Math.floor(Math.random() * unknownSymptomVariants.length)]
    };
  }

  // ==================== NEW CONSULTATION - FIRST SYMPTOM ====================
  if (!consultationSession.isActive || consultationSession.primarySymptom !== primarySymptom) {
    // Start new consultation
    consultationSession.start(primarySymptom);

    // IMPROVED: Multiple greeting variants for natural conversation
    const greetingVariants = [
      `Hello! I'm your medical assistant. I see you're dealing with ${primarySymptom}. Let me gather some information to better understand what you're experiencing.`,
      `Hi there! So you have ${primarySymptom}—I'm here to help. Let me ask you a few things to get a clearer picture.`,
      `Hey! Thanks for trusting me with this. I understand you have ${primarySymptom}. I'd like to ask you some important questions to understand your situation better.`
    ];

    // Build greeting + acknowledgment + first questions
    let response = ``;

    // Greeting - only once per session
    if (!consultationSession.hasGreetingProvided()) {
      response = greetingVariants[Math.floor(Math.random() * greetingVariants.length)] + `\n\n`;
      consultationSession.markGreetingProvided();
    } else {
      response = `I understand you have ${primarySymptom}. Let me ask you some important questions.\n\n`;
    }

    // Get first set of questions
    const questionSet = getSymptomDetailQuestions(primarySymptom);
    response += questionSet.questions;

    consultationSession.nextStep();
    consultationSession.incrementQuestionsInStep();

    response += `\n\nTake your time—your detail helps me understand better.`;

    return {
      type: "consultation_start",
      symptom: primarySymptom,
      response: response
    };
  }

  // ==================== CONTINUATION - FOLLOW UP QUESTIONS ====================
  
  let response = ``;
  const severity = analyzeSymptomSeverity(userMessage);

  // IMPROVED: Acknowledgment variants for natural flow
  const acknowledgmentVariants = [
    `Thank you for sharing that. `,
    `Got it, I understand. `,
    `I appreciate you sharing those details. `,
    `Thank you—that's helpful to know. `
  ];

  const getRandomAcknowledgment = () => 
    acknowledgmentVariants[Math.floor(Math.random() * acknowledgmentVariants.length)];

  // NEW: Analyze what information the user just provided
  analyzeUserResponse(message);

  // STEP 1: Symptom Details
  if (consultationSession.step === "symptom_details") {
    // NEW: Check if we have unanswered questions in this step
    const nextQuestion = getNextSmartQuestion(primarySymptom);
    
    if (nextQuestion) {
      // Still have questions to ask - ask the next one
      response = getRandomAcknowledgment() + nextQuestion;
      consultationSession.markQuestionAsked("symptomDetails");
      consultationSession.incrementQuestionsInStep();
    } else {
      // All main symptom detail questions answered, move to associated symptoms
      consultationSession.nextStep();
      response = getRandomAcknowledgment() + `Now let me ask about any other symptoms you might be experiencing:\n\n`;
      response += getAssociatedSymptomQuestions(primarySymptom);
      consultationSession.incrementQuestionsInStep();
    }
  }

  // STEP 2: Associated Symptoms
  else if (consultationSession.step === "associated_symptoms") {
    // Move to medical history after gathering info
    if (consultationSession.questionsAskedInStep >= 1) {
      consultationSession.nextStep();
      const historyQuestions = getMedicalHistoryQuestions();
      response = getRandomAcknowledgment() + `Now, I need to know a bit about your medical history to give you better guidance:\n\n`;
      response += historyQuestions.questions;
      consultationSession.incrementQuestionsInStep();
    }
  }

  // STEP 3: Medical History
  else if (consultationSession.step === "medical_history") {
    // Move to assessment after gathering enough info
    if (consultationSession.questionsAskedInStep >= 1 || consultationSession.hasEnoughInfo()) {
      consultationSession.nextStep();
      response = generateStructuredGuidance(primarySymptom, medicalInfo, severity);
    }
  }

  // STEP 4: Provide Assessment and Guidance
  else if (consultationSession.step === "assessment") {
    // Provide guidance if asked about more symptoms
    if (message.length > 3) {
      // User provided additional info
      response = getRandomAcknowledgment();
      response += generateStructuredGuidance(primarySymptom, medicalInfo, severity);
    } else {
      // User asking clarification
      response = generateStructuredGuidance(primarySymptom, medicalInfo, severity);
    }
  }

  // Track for analytics
  analyticsTracker.addChat(primarySymptom, { type: "medical", symptom: primarySymptom });

  return {
    type: "consultation_ongoing",
    symptom: primarySymptom,
    response: response
  };
  } catch (error) {
    // Graceful error handling - return user-friendly error message
    console.error("Error in analyzeMedicalQuery:", error);
    return {
      type: "error",
      response: `I apologize, but I encountered an issue processing your message. Please try again or describe your symptoms differently.`,
      priority: "normal",
      error: error.message
    };
  }
};

/**
 * Generate intelligent follow-up questions based on user input and severity
 */
const generateIntelligentFollowUps = (medicalInfo, userMessage, analysis) => {
  const message = (userMessage || "").toLowerCase();
  let questions = "";

  // Smart question selection based on what the user already told us
  const smartQuestions = [];

  if (medicalInfo && medicalInfo.title) {
    // Ask just 1 key question
    // If duration not provided
    if (!message.match(/\b(day|days|hour|hours|week|weeks|month|months)\b/)) {
      smartQuestions.push(`How long have you had this?`);
    } 
    // Else ask severity
    else if (!message.match(/\b(severe|mild|moderate|1|2|3|4|5|6|7|8|9|10)\b/)) {
      smartQuestions.push("On a scale of 1-10, how severe is it?");
    }
    // Otherwise ask first follow-up from medical info
    else {
      smartQuestions.push(...(medicalInfo.followUpQuestions || []).slice(0, 1));
    }
  }

  // Limit to just 1 question
  const unique = [...new Set(smartQuestions.map(q => q.trim()))].filter(Boolean);
  const selected = unique.slice(0, 1);

  if (selected.length > 0) {
    // Format as single conversational question
    selected.forEach((q) => {
      questions += `${q}`;
    });
  }

  return questions.trim();
};

/**
 * Check for emergency symptoms that require immediate medical attention
 */
const checkEmergencySymptoms = (message) => {
  const emergencyKeywords = [
    "chest pain",
    "can't breathe",
    "difficulty breathing",
    "severe bleeding",
    "unconscious",
    "unresponsive",
    "stroke",
    "severe headache",
    "sudden vision loss",
    "unable to speak",
    "severe poisoning",
    "severe allergic",
    "anaphylaxis"
  ];

  const lowerMessage = (message || "").toLowerCase();
  return emergencyKeywords.some(keyword => lowerMessage.includes(keyword));
};

/**
 * Generate emergency response
 */
const generateEmergencyResponse = (userName) => {
  const greeting = getTimeGreeting(userName);
  return `${greeting}\n\n🚨 **EMERGENCY DETECTED** 🚨\n\nYour symptoms require immediate medical attention!\n\n**Please do one of the following immediately:**\n• Call emergency services (911 in USA, 112 in Europe, 999 in UK)\n• Go to the nearest emergency room\n• Call your doctor immediately\n\nThis is NOT a substitute for professional medical care. Medical emergencies require immediate professional intervention.`;
};

/**
 * Get grouped symptom detail questions (2-3 at a time)
 */
const getSymptomDetailQuestions = (symptom) => {
  // IMPROVED: More natural, doctor-like conversational questions
  const questionVariantsBySymptom = {
    fever: [
      "When exactly did you first notice the fever—do you remember what time or what you were doing?",
      "How long have you been running this fever?",
      "Did it come up suddenly, or did you feel yourself getting warmer gradually?"
    ],
    fever_timing: [
      "Is your temperature staying high all day, or does it go down sometimes?",
      "Does it get worse at certain times—like evenings or after activity?",
      "Is the fever constant, or does it come and go?"
    ],
    cough: [
      "Is this a dry cough where nothing comes up, or are you actually coughing something up?",
      "When you cough, are you producing any mucus or phlegm?",
      "Is it more of a tickly, dry cough or a productive one?"
    ],
    cough_timing: [
      "How long have you had this cough—days, weeks?",
      "Does it happen mostly at night when you lie down, or all day long?",
      "Is it worse at certain times, or pretty constant?"
    ],
    headache: [
      "Where exactly is the pain—just one side of the head, back of the head, or all over?",
      "Can you point to where it hurts the most?",
      "Is the pain focused in one spot or spread across your whole head?"
    ],
    headache_quality: [
      "What does the pain feel like—sharp and stabbing, throbbing like a heartbeat, or more of a dull pressure?",
      "Is it a pounding feeling, or more steady and constant?",
      "How would you describe it—stabbing, aching, or more of a pressure?"
    ],
    stomach: [
      "Can you point to exactly where it hurts—upper part, lower part, or around the middle?",
      "Where in your stomach is the pain located?",
      "Is the pain spread out across your belly, or is it in one specific spot?"
    ],
    stomach_context: [
      "Did this start after you ate something, or came on its own?",
      "When did it start—right after eating, or sometime later?",
      "Can you trace back to when this pain first showed up?"
    ]
  };

  const symptomLower = symptom.toLowerCase();
  const selectRandomVariant = (variants) => variants[Math.floor(Math.random() * variants.length)];
  
  let firstQuestion = "";
  let secondQuestion = "";
  
  // Select questions based on symptom
  if (symptomLower.includes("fever")) {
    firstQuestion = selectRandomVariant(questionVariantsBySymptom.fever);
    secondQuestion = selectRandomVariant(questionVariantsBySymptom.fever_timing);
  } else if (symptomLower.includes("cough")) {
    firstQuestion = selectRandomVariant(questionVariantsBySymptom.cough);
    secondQuestion = selectRandomVariant(questionVariantsBySymptom.cough_timing);
  } else if (symptomLower.includes("headache")) {
    firstQuestion = selectRandomVariant(questionVariantsBySymptom.headache);
    secondQuestion = selectRandomVariant(questionVariantsBySymptom.headache_quality);
  } else if (symptomLower.includes("stomach") || symptomLower.includes("pain")) {
    firstQuestion = selectRandomVariant(questionVariantsBySymptom.stomach);
    secondQuestion = selectRandomVariant(questionVariantsBySymptom.stomach_context);
  } else {
    firstQuestion = "When did this start, and has it been getting better or worse?";
    secondQuestion = "How much is it affecting your daily activities right now?";
  }
  
  return {
    batchNumber: 1,
    questions: `${firstQuestion}\n\n${secondQuestion}`,
    nextBatchAvailable: true
  };
};

/**
 * Get grouped associated symptom questions (2-3 at a time)
 * IMPROVED: Natural conversation flow, doctor-like inquiry
 */
const getAssociatedSymptomQuestions = (primarySymptom) => {
  const associatedVariants = {
    fever: [
      "Along with the fever, do you have a sore throat or cough?",
      "Have you noticed any other symptoms—like a cough or throat pain?",
      "Any sore throat going on with this fever?"
    ],
    secondary_fever: [
      "Any body aches or muscle pain along with this?",
      "How about chills or sweating, especially at night?",
      "Any nausea or feeling sick to your stomach?"
    ],
    cough: [
      "Do you have a fever or chills with this cough?",
      "Is there any fever happening along with the cough?",
      "Have you felt warm or like you might have a temperature?"
    ],
    cough_secondary: [
      "Any trouble breathing or chest pain when you cough?",
      "Does the coughing hurt, or is it uncomfortable in any way?",
      "Any feeling of breathlessness when you cough hard?"
    ],
    headache: [
      "Do you have a fever or feel feverish alongside this headache?",
      "Any fever with this headache?",
      "Is there any heat or warmth that came with the headache?"
    ],
    headache_secondary: [
      "Any neck stiffness, or is moving your neck painful?",
      "Can you move your neck freely, or does it feel stiff?",
      "Any sensitivity to light or sound that makes it worse?"
    ],
    stomach: [
      "Any feeling of nausea or have you thrown up?",
      "Do you feel like you might vomit, or have you already?",
      "Any nausea along with this stomach pain?"
    ],
    stomach_secondary: [
      "How's your bowel movement—anything unusual like diarrhea or constipation?",
      "Any changes in your bowel movements—more or less frequent?",
      "Any diarrhea or constipation happening?"
    ],
    default: [
      "Are you experiencing any fever at all?",
      "Do you have a fever or feel warm?",
      "Any other symptoms you've noticed?"
    ]
  };

  const symptomLower = primarySymptom.toLowerCase();
  const selectRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  let q1 = "";
  let q2 = "";
  
  if (symptomLower.includes("fever")) {
    q1 = selectRandom(associatedVariants.fever);
    q2 = selectRandom(associatedVariants.secondary_fever);
  } else if (symptomLower.includes("cough")) {
    q1 = selectRandom(associatedVariants.cough);
    q2 = selectRandom(associatedVariants.cough_secondary);
  } else if (symptomLower.includes("headache")) {
    q1 = selectRandom(associatedVariants.headache);
    q2 = selectRandom(associatedVariants.headache_secondary);
  } else if (symptomLower.includes("stomach") || symptomLower.includes("pain")) {
    q1 = selectRandom(associatedVariants.stomach);
    q2 = selectRandom(associatedVariants.stomach_secondary);
  } else {
    q1 = selectRandom(associatedVariants.default);
    q2 = "Anything else you'd like me to know about?";
  }
  
  return `${q1}\n\n${q2}`;
};

/**
 * Get grouped medical history questions (2-3 at a time)
 */
const getMedicalHistoryQuestions = () => {
  // IMPROVED: More conversational, doctor-like questions about medical background
  const medicalHistoryVariants = [
    "Do you have any ongoing health conditions like diabetes, high blood pressure, or asthma?",
    "Do you have any chronic conditions I should know about?",
    "Are there any long-term health issues you're managing?"
  ];
  
  const medicationVariants = [
    "Are you currently taking any medications or supplements regularly?",
    "What medications, if any, are you taking on a regular basis?",
    "Any daily medications or vitamins you're on?"
  ];
  
  const allergyVariants = [
    "Do you have any allergies—to medications, foods, or anything else?",
    "Are you allergic to any medications or other things?",
    "Any drug allergies or allergies in general I should know about?"
  ];
  
  const selectRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
  
  const q1 = selectRandom(medicalHistoryVariants);
  const q2 = selectRandom(medicationVariants);
  const q3 = selectRandom(allergyVariants);

  return {
    batchNumber: 1,
    questions: `${q1}\n\n${q2}\n\n${q3}`,
    nextBatchAvailable: true
  };
};

/**
 * Check for emergency or concerning symptoms from user message
 */
const analyzeSymptomSeverity = (userMessage) => {
  const severe = userMessage.match(/\b(severe|unbearable|worst|emergency|can't|cannot|difficulty breathing|chest pain|unconscious|blood|bleeding)\b/i);
  const moderate = userMessage.match(/\b(bad|worse|moderate|significant|concerning)\b/i);
  
  if (severe) return "severe";
  if (moderate) return "moderate";
  return "mild";
};

/**
 * Generate structured clinical guidance (NOT diagnosis)
 * IMPROVED: More natural, empathetic, conversational
 */
const generateStructuredGuidance = (symptom, medicalInfo, severity) => {
  const empathyMessages = {
    mild: "I'm glad it's not too severe. Let's make sure you feel better soon.",
    moderate: "I understand this is uncomfortable for you. Here's what can help.",
    severe: "I'm sorry you're going through this. Let's address it carefully."
  };

  let response = `${empathyMessages[severity] || empathyMessages.mild}\n\n`;
  
  // Possible causes - conversational
  response += `**What this could be:**\n`;
  response += `• ${medicalInfo.possibleCauses[0]}\n`;
  if (medicalInfo.possibleCauses.length > 1) {
    response += `• ${medicalInfo.possibleCauses[1]}\n`;
  }
  
  response += `\n⚠️ **Please note:** This isn't a diagnosis—only your doctor can confirm. I'm just suggesting possibilities based on what you've told me.\n\n`;

  // Home care - practical and friendly
  response += `**Things you can try right now:**\n`;
  const suggestions = medicalInfo.suggestions.slice(0, 3);
  suggestions.forEach((suggestion, i) => {
    response += `${i + 1}. ${suggestion}\n`;
  });

  // OTC options - with caution
  response += `\n**You can safely consider:**\n`;
  const otcOptions = medicalInfo.otcMedicine.slice(0, 2);
  otcOptions.forEach((medicine) => {
    response += `• ${medicine}\n`;
  });

  // General wellness
  response += `\n**Daily wellness tips:**\n`;
  response += `• Drink plenty of water throughout the day\n`;
  response += `• Eat light, nutritious foods when you can\n`;
  response += `• Get proper rest—your body needs it\n`;

  // When to worry
  response += `\n**When to see a doctor immediately:**\n`;
  const warnings = medicalInfo.warningSigns.slice(0, 3);
  warnings.forEach((warning) => {
    response += `⚠️ ${warning}\n`;
  });

  // Engagement - warm closing
  response += `\n**Is there anything else you'd like to tell me about how you're feeling?**`;

  return response;
};

/**
 * Get complete medical disclaimer
 */
export const getMedicalDisclaimer = () => {
  return `⚠️ COMPREHENSIVE MEDICAL DISCLAIMER

This AI Health Assistant is for educational and informational purposes only.

**IT IS NOT:**
- A substitute for professional medical advice
- A diagnostic tool
- A treatment recommendation
- A replacement for seeing a doctor
- Emergency medical service

**IMPORTANT:**
- NEVER delay seeking professional medical care
- In emergencies, call emergency services immediately (911, 112, 999, etc.)
- Always consult qualified healthcare professionals
- Medical needs vary based on individual health conditions
- This data comes from general medical knowledge

**BY USING THIS SERVICE, YOU AGREE:**
- You understand this is educational only
- You won't rely solely on this for medical decisions
- You will seek professional help when needed
- You assume all responsibility for your health decisions

**WHEN TO SEEK IMMEDIATE MEDICAL ATTENTION:**
🚨 Chest pain or pressure
🚨 Difficulty breathing
🚨 Severe bleeding
🚨 Loss of consciousness
🚨 Severe allergic reactions
🚨 Thoughts of self-harm
🚨 Sudden severe symptoms
🚨 Any life-threatening emergency

Your health is important. When in doubt, consult a healthcare professional!`;
};

/**
 * Export analytics function
 */
export const getAnalytics = () => {
  return analyticsTracker.getAnalytics();
};

/**
 * Export medical database for use in other services
 */
export { medicalDatabase };
