"""
╔══════════════════════════════════════════════════════════════════════════════╗
║     MEDISCAN AI — Disease Detector + Medicine Recommender                    ║
║     Ensemble Model: Decision Tree + Random Forest + Gradient Boosting        ║
║     26 Diseases · 100 Symptoms · Full Medicine Database                      ║
╚══════════════════════════════════════════════════════════════════════════════╝

Install:  pip install scikit-learn pandas numpy matplotlib tabulate
Run:      python disease_detector_model.py
"""

import numpy as np
import pandas as pd
import warnings
warnings.filterwarnings('ignore')

from sklearn.tree import DecisionTreeClassifier, plot_tree
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier, VotingClassifier
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import accuracy_score, classification_report
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

# ══════════════════════════════════════════════════════════════════════════════
#  1. DISEASE-SYMPTOM DATABASE  (100 symptoms, unique signatures per disease)
# ══════════════════════════════════════════════════════════════════════════════

DISEASE_DB = {
    # ─── 🦠 INFECTIOUS ─────────────────────────────────────────────────────────
    "Influenza": {
        "symptoms":  ["fever","cough","sore_throat","body_pain","fatigue","chills","headache"],
        "unique":    ["sore_throat","body_pain"],
        "category":  "Infectious"
    },
    "COVID-19": {
        "symptoms":  ["fever","cough","breathing_difficulty","loss_of_smell","fatigue","headache","chills"],
        "unique":    ["loss_of_smell"],
        "category":  "Infectious"
    },
    "Tuberculosis": {
        "symptoms":  ["long_cough","chest_pain","weight_loss","night_sweats","fatigue","coughing_blood"],
        "unique":    ["long_cough","coughing_blood","night_sweats"],
        "category":  "Infectious"
    },
    "Malaria": {
        "symptoms":  ["fever","chills","sweating","headache","nausea","vomiting"],
        "unique":    ["chills","sweating"],
        "category":  "Infectious"
    },
    "Dengue Fever": {
        "symptoms":  ["high_fever","severe_headache","joint_pain","rash","eye_pain","nausea"],
        "unique":    ["severe_headache","eye_pain"],
        "category":  "Infectious"
    },
    "Cholera": {
        "symptoms":  ["diarrhea","dehydration","vomiting","leg_cramps","watery_stool"],
        "unique":    ["watery_stool","leg_cramps","dehydration"],
        "category":  "Infectious"
    },
    "Typhoid Fever": {
        "symptoms":  ["high_fever","weakness","stomach_pain","headache","constipation","rose_spots"],
        "unique":    ["rose_spots","constipation"],
        "category":  "Infectious"
    },
    "Chickenpox": {
        "symptoms":  ["itchy_rash","fever","tiredness","fluid_blisters","red_spots"],
        "unique":    ["fluid_blisters","itchy_rash","red_spots"],
        "category":  "Infectious"
    },
    "Measles": {
        "symptoms":  ["rash","fever","cough","red_eyes","runny_nose","koplik_spots"],
        "unique":    ["koplik_spots","runny_nose"],
        "category":  "Infectious"
    },
    "Rabies": {
        "symptoms":  ["fever","confusion","difficulty_swallowing","hydrophobia","agitation"],
        "unique":    ["hydrophobia","difficulty_swallowing","agitation"],
        "category":  "Infectious"
    },
    # ─── ❤️ NON-COMMUNICABLE ───────────────────────────────────────────────────
    "Diabetes": {
        "symptoms":  ["frequent_urination","thirst","fatigue","blurred_vision","slow_healing","weight_loss"],
        "unique":    ["frequent_urination","slow_healing"],
        "category":  "Non-Communicable"
    },
    "Hypertension": {
        "symptoms":  ["headache","dizziness","nosebleeds","chest_pain","shortness_of_breath"],
        "unique":    ["nosebleeds"],
        "category":  "Non-Communicable"
    },
    "Heart Disease": {
        "symptoms":  ["chest_pain","shortness_of_breath","fatigue","palpitations","swelling"],
        "unique":    ["palpitations","chest_pain"],
        "category":  "Non-Communicable"
    },
    "Asthma": {
        "symptoms":  ["wheezing","coughing","breathing_difficulty","chest_tightness","shortness_of_breath"],
        "unique":    ["wheezing","chest_tightness"],
        "category":  "Non-Communicable"
    },
    "Stroke": {
        "symptoms":  ["sudden_weakness","confusion","speech_problems","facial_droop","vision_changes"],
        "unique":    ["facial_droop","sudden_weakness","speech_problems"],
        "category":  "Non-Communicable"
    },
    "Arthritis": {
        "symptoms":  ["joint_pain","swelling","stiffness","reduced_range","warmth_in_joints"],
        "unique":    ["joint_pain","warmth_in_joints","reduced_range"],
        "category":  "Non-Communicable"
    },
    "Cancer": {
        "symptoms":  ["unusual_lumps","weight_loss","fatigue","persistent_pain","night_sweats"],
        "unique":    ["unusual_lumps","persistent_pain"],
        "category":  "Non-Communicable"
    },
    # ─── 🧬 GENETIC ────────────────────────────────────────────────────────────
    "Sickle Cell Disease": {
        "symptoms":  ["severe_pain","anemia","fatigue","swollen_hands","jaundice"],
        "unique":    ["severe_pain","swollen_hands","jaundice"],
        "category":  "Genetic"
    },
    "Down Syndrome": {
        "symptoms":  ["learning_difficulties","distinctive_facial_features","low_muscle_tone","short_stature"],
        "unique":    ["distinctive_facial_features","low_muscle_tone"],
        "category":  "Genetic"
    },
    "Hemophilia": {
        "symptoms":  ["excessive_bleeding","easy_bruising","joint_bleeding","prolonged_bleeding"],
        "unique":    ["joint_bleeding","prolonged_bleeding","excessive_bleeding"],
        "category":  "Genetic"
    },
    "Thalassemia": {
        "symptoms":  ["fatigue","pale_skin","slow_growth","abdominal_swelling","bone_deformity"],
        "unique":    ["bone_deformity","abdominal_swelling","pale_skin"],
        "category":  "Genetic"
    },
    # ─── 🧠 MENTAL / NEUROLOGICAL ──────────────────────────────────────────────
    "Depression": {
        "symptoms":  ["sadness","loss_of_interest","sleep_problems","fatigue","appetite_change","hopelessness"],
        "unique":    ["hopelessness","loss_of_interest"],
        "category":  "Mental/Neurological"
    },
    "Anxiety Disorder": {
        "symptoms":  ["fear","nervousness","sweating","rapid_heartbeat","restlessness"],
        "unique":    ["restlessness","rapid_heartbeat","fear"],
        "category":  "Mental/Neurological"
    },
    "Schizophrenia": {
        "symptoms":  ["hallucinations","confused_thinking","delusions","social_withdrawal","flat_affect"],
        "unique":    ["hallucinations","delusions","flat_affect"],
        "category":  "Mental/Neurological"
    },
    "Epilepsy": {
        "symptoms":  ["seizures","sudden_loss_of_awareness","convulsions","staring_spells","confusion"],
        "unique":    ["seizures","convulsions","staring_spells"],
        "category":  "Mental/Neurological"
    },
    "Parkinson's Disease": {
        "symptoms":  ["tremors","slow_movement","stiffness","balance_problems","small_handwriting"],
        "unique":    ["tremors","small_handwriting","balance_problems"],
        "category":  "Mental/Neurological"
    },
}

# ══════════════════════════════════════════════════════════════════════════════
#  2. MEDICINE DATABASE
# ══════════════════════════════════════════════════════════════════════════════

MEDICINE_DB = {
    "Influenza": {
        "first_line": [
            {"name": "Oseltamivir (Tamiflu)", "dose": "75 mg twice daily × 5 days", "type": "Rx", "note": "Start within 48 hrs of symptoms"},
            {"name": "Zanamivir (Relenza)",   "dose": "10 mg inhaled twice daily × 5 days", "type": "Rx", "note": "For ages ≥7 years"},
        ],
        "supportive": [
            {"name": "Paracetamol / Acetaminophen", "dose": "500–1000 mg every 4–6 hrs", "type": "OTC", "note": "For fever and body pain"},
            {"name": "Ibuprofen",                   "dose": "400 mg every 6–8 hrs",       "type": "OTC", "note": "Anti-inflammatory, avoid in children <12"},
            {"name": "Dextromethorphan (cough syrup)","dose": "10–20 mg every 4 hrs",     "type": "OTC", "note": "Cough suppression"},
        ],
        "avoid":     ["Aspirin in children (Reye's syndrome risk)"],
        "see_doctor": "Immediately if breathing difficulty, confusion or chest pain occurs",
    },
    "COVID-19": {
        "first_line": [
            {"name": "Nirmatrelvir/Ritonavir (Paxlovid)", "dose": "300/100 mg twice daily × 5 days", "type": "Rx", "note": "Within 5 days of symptom onset"},
            {"name": "Remdesivir",                         "dose": "200 mg IV day 1, then 100 mg × 4 days", "type": "Rx", "note": "Hospital use for severe cases"},
            {"name": "Molnupiravir",                       "dose": "800 mg twice daily × 5 days", "type": "Rx", "note": "Alternative antiviral"},
        ],
        "supportive": [
            {"name": "Paracetamol",    "dose": "500–1000 mg every 6 hrs", "type": "OTC", "note": "Fever & pain management"},
            {"name": "Dexamethasone",  "dose": "6 mg once daily × 10 days", "type": "Rx",  "note": "For oxygen-requiring patients only"},
            {"name": "Vitamin D3",     "dose": "1000–2000 IU daily", "type": "SUP", "note": "Immune support supplement"},
            {"name": "Zinc",           "dose": "50 mg daily",         "type": "SUP", "note": "Immune support supplement"},
        ],
        "avoid":     ["Hydroxychloroquine (not proven effective)", "Antibiotics unless bacterial co-infection confirmed"],
        "see_doctor": "Immediately if SpO2 < 94%, breathing difficulty or persistent chest pain",
    },
    "Tuberculosis": {
        "first_line": [
            {"name": "Isoniazid (H)",   "dose": "5 mg/kg/day (max 300 mg)", "type": "Rx", "note": "6-month regimen — NEVER stop early"},
            {"name": "Rifampicin (R)",  "dose": "10 mg/kg/day (max 600 mg)","type": "Rx", "note": "6-month regimen"},
            {"name": "Pyrazinamide (Z)","dose": "25 mg/kg/day",              "type": "Rx", "note": "First 2 months only"},
            {"name": "Ethambutol (E)",  "dose": "15–20 mg/kg/day",           "type": "Rx", "note": "First 2 months only"},
        ],
        "supportive": [
            {"name": "Pyridoxine (Vit B6)", "dose": "25–50 mg daily", "type": "SUP", "note": "Prevents Isoniazid-induced neuropathy"},
            {"name": "Paracetamol",          "dose": "500 mg every 6 hrs", "type": "OTC", "note": "Fever & pain relief"},
        ],
        "avoid":     ["Rifampicin with oral contraceptives (reduces efficacy)", "Alcohol — increases liver toxicity"],
        "see_doctor": "Must be treated under DOTS (Directly Observed Therapy) program",
    },
    "Malaria": {
        "first_line": [
            {"name": "Artemether-Lumefantrine (Coartem)", "dose": "4 tablets twice daily × 3 days", "type": "Rx", "note": "1st line for P. falciparum"},
            {"name": "Chloroquine",                       "dose": "600 mg then 300 mg at 6, 24, 48 hrs", "type": "Rx", "note": "For P. vivax/ovale/malariae"},
            {"name": "Quinine + Doxycycline",             "dose": "Quinine 650 mg every 8 hrs × 7 days", "type": "Rx", "note": "Alternative or resistant cases"},
        ],
        "supportive": [
            {"name": "Paracetamol",  "dose": "500–1000 mg every 6 hrs", "type": "OTC", "note": "Fever control"},
            {"name": "ORS (Oral Rehydration Salts)", "dose": "As needed", "type": "OTC", "note": "Rehydration for vomiting/sweating"},
        ],
        "avoid":     ["Ibuprofen in severe malaria", "Starting treatment without malaria test (RDT/smear)"],
        "see_doctor": "Same day — malaria can become fatal within 24 hours if untreated",
    },
    "Dengue Fever": {
        "first_line": [
            {"name": "No specific antiviral — supportive care only", "dose": "—", "type": "OTC", "note": "No approved antiviral exists"},
        ],
        "supportive": [
            {"name": "Paracetamol",            "dose": "500–1000 mg every 6 hrs", "type": "OTC", "note": "ONLY fever reducer for dengue"},
            {"name": "ORS / IV Fluids",        "dose": "2–3 liters/day oral or IV", "type": "OTC", "note": "Critical — prevents shock"},
            {"name": "Platelet transfusion",   "dose": "When platelets < 20,000",   "type": "Rx",  "note": "Hospital procedure"},
        ],
        "avoid":     ["Aspirin", "Ibuprofen / NSAIDs", "Steroids — all increase bleeding risk"],
        "see_doctor": "Immediately if bleeding gums, blood in urine/stool, severe abdominal pain",
    },
    "Cholera": {
        "first_line": [
            {"name": "ORS (Oral Rehydration Salts)", "dose": "200–400 mL after each loose stool", "type": "OTC", "note": "PRIMARY treatment — prevents death"},
            {"name": "Doxycycline",                  "dose": "300 mg single dose (adults)", "type": "Rx", "note": "Antibiotic — reduces duration"},
            {"name": "Azithromycin",                 "dose": "1 g single dose",              "type": "Rx", "note": "For children or pregnant women"},
        ],
        "supportive": [
            {"name": "IV Ringer's Lactate", "dose": "As per severity", "type": "Rx", "note": "For severe dehydration — hospital"},
            {"name": "Zinc",                "dose": "20 mg/day × 10 days (children)", "type": "SUP", "note": "Reduces diarrhea severity in children"},
        ],
        "avoid":     ["Anti-motility drugs (Loperamide) — may worsen illness"],
        "see_doctor": "Immediately — severe cholera kills within hours from dehydration",
    },
    "Typhoid Fever": {
        "first_line": [
            {"name": "Azithromycin",  "dose": "500 mg once daily × 7 days", "type": "Rx", "note": "1st choice in uncomplicated typhoid"},
            {"name": "Ceftriaxone",   "dose": "2 g IV/IM once daily × 7–14 days", "type": "Rx", "note": "Severe or complicated cases"},
            {"name": "Ciprofloxacin", "dose": "500 mg twice daily × 7–10 days",    "type": "Rx", "note": "Where susceptible"},
        ],
        "supportive": [
            {"name": "Paracetamol", "dose": "500–1000 mg every 6 hrs", "type": "OTC", "note": "Fever management"},
            {"name": "ORS",         "dose": "As needed",                "type": "OTC", "note": "Hydration maintenance"},
        ],
        "avoid":     ["Aspirin", "NSAIDs — risk of intestinal bleeding"],
        "see_doctor": "Must be confirmed with Widal test or blood culture before antibiotics",
    },
    "Chickenpox": {
        "first_line": [
            {"name": "Acyclovir",        "dose": "800 mg 5×/day × 5–7 days (adults)", "type": "Rx", "note": "Start within 24 hrs of rash — reduces severity"},
            {"name": "Varicella Vaccine","dose": "2 doses (preventive)", "type": "Rx", "note": "Post-exposure prophylaxis within 3–5 days"},
        ],
        "supportive": [
            {"name": "Calamine Lotion",          "dose": "Apply to rash 3–4× daily", "type": "OTC", "note": "Relieves itching"},
            {"name": "Diphenhydramine (Benadryl)","dose": "25–50 mg every 4–6 hrs",  "type": "OTC", "note": "Antihistamine for itch"},
            {"name": "Paracetamol",               "dose": "500 mg every 6 hrs",       "type": "OTC", "note": "Fever — do NOT use aspirin"},
            {"name": "Oatmeal bath",              "dose": "Once or twice daily",       "type": "OTC", "note": "Soothes itching significantly"},
        ],
        "avoid":     ["Aspirin (Reye's syndrome in children)", "Scratching blisters (causes scarring/infection)"],
        "see_doctor": "If immunocompromised, pregnant, or pneumonia/encephalitis develops",
    },
    "Measles": {
        "first_line": [
            {"name": "Vitamin A",        "dose": "200,000 IU for 2 days",    "type": "SUP", "note": "Reduces complications and mortality significantly"},
            {"name": "MMR Vaccine",      "dose": "2 doses (preventive)",      "type": "Rx",  "note": "Best prevention — given at 9 and 15 months"},
        ],
        "supportive": [
            {"name": "Paracetamol",    "dose": "500–1000 mg every 6 hrs", "type": "OTC", "note": "Fever management"},
            {"name": "ORS",            "dose": "As needed",                "type": "OTC", "note": "Hydration"},
            {"name": "Eye drops (saline)", "dose": "2–3 drops every 4 hrs","type": "OTC", "note": "For red eyes/conjunctivitis"},
        ],
        "avoid":     ["Aspirin in children", "Antibiotics unless bacterial superinfection confirmed"],
        "see_doctor": "Immediately if child develops encephalitis, severe pneumonia or croup",
    },
    "Rabies": {
        "first_line": [
            {"name": "Rabies Post-Exposure Prophylaxis (PEP)", "dose": "4 doses on days 0,3,7,14", "type": "Rx", "note": "⚠️ LIFE-SAVING — start immediately after bite"},
            {"name": "Rabies Immunoglobulin (RIG)", "dose": "20 IU/kg around wound", "type": "Rx", "note": "Given with 1st vaccine dose"},
            {"name": "Wound wash",                  "dose": "15 min soap/water wash", "type": "OTC","note": "First step — do immediately after bite"},
        ],
        "supportive": [
            {"name": "Sedatives / Palliative care", "dose": "Once symptomatic", "type": "Rx", "note": "Symptomatic rabies has near 100% fatality — palliative only"},
        ],
        "avoid":     ["Delaying PEP even by a few hours"],
        "see_doctor": "EMERGENCY — go to hospital IMMEDIATELY after any animal bite",
    },
    "Diabetes": {
        "first_line": [
            {"name": "Metformin",           "dose": "500–2000 mg daily (with food)", "type": "Rx", "note": "1st line for Type 2 diabetes"},
            {"name": "Insulin (various)",   "dose": "As per blood glucose monitoring","type": "Rx", "note": "Type 1 diabetes — mandatory"},
            {"name": "Glipizide / Gliclazide","dose": "5–20 mg daily",               "type": "Rx", "note": "Sulfonylurea — Type 2"},
            {"name": "Sitagliptin (Januvia)","dose": "100 mg once daily",             "type": "Rx", "note": "DPP-4 inhibitor — Type 2"},
        ],
        "supportive": [
            {"name": "Aspirin (low-dose)",  "dose": "75–100 mg daily", "type": "OTC", "note": "Cardiovascular protection"},
            {"name": "ACE inhibitors",      "dose": "As prescribed",    "type": "Rx",  "note": "Kidney protection"},
        ],
        "avoid":     ["Excess sugar, white rice, refined carbs", "Missing medication doses"],
        "see_doctor": "Regular HbA1c every 3 months. Emergency if blood sugar >400 or <70 mg/dL",
    },
    "Hypertension": {
        "first_line": [
            {"name": "Amlodipine",           "dose": "5–10 mg once daily", "type": "Rx", "note": "Calcium channel blocker — 1st line"},
            {"name": "Losartan / Telmisartan","dose": "50–100 mg once daily","type": "Rx", "note": "ARB — good for diabetic patients"},
            {"name": "Enalapril / Lisinopril","dose": "5–40 mg once daily", "type": "Rx", "note": "ACE inhibitor"},
            {"name": "Hydrochlorothiazide",   "dose": "12.5–25 mg daily",   "type": "Rx", "note": "Diuretic — often combined"},
        ],
        "supportive": [
            {"name": "Dietary changes",  "dose": "DASH diet — low sodium (<2g/day)", "type": "SUP", "note": "Reduces BP by 8–14 mmHg"},
            {"name": "Regular exercise", "dose": "30 min/day, 5 days/week",           "type": "SUP", "note": "Reduces BP by 4–9 mmHg"},
        ],
        "avoid":     ["NSAIDs (raise BP)", "Excess salt", "Liquorice"],
        "see_doctor": "Immediately if BP >180/120 mmHg (hypertensive crisis)",
    },
    "Heart Disease": {
        "first_line": [
            {"name": "Aspirin",         "dose": "75–100 mg daily",        "type": "OTC","note": "Antiplatelet — prevents clots"},
            {"name": "Atorvastatin",    "dose": "10–80 mg at night",       "type": "Rx", "note": "Statin — lowers cholesterol"},
            {"name": "Beta-blockers (Metoprolol/Atenolol)", "dose": "25–200 mg daily", "type": "Rx", "note": "Reduces heart workload"},
            {"name": "Clopidogrel (Plavix)", "dose": "75 mg daily",        "type": "Rx", "note": "Antiplatelet — post stent/ACS"},
            {"name": "Nitroglycerin",    "dose": "0.4 mg sublingual PRN",  "type": "Rx", "note": "For acute chest pain/angina"},
        ],
        "supportive": [
            {"name": "Omega-3 fatty acids", "dose": "1–4 g daily", "type": "SUP", "note": "Triglyceride reduction"},
        ],
        "avoid":     ["NSAIDs long-term", "Smoking", "High saturated fat diet"],
        "see_doctor": "EMERGENCY if chest pain > 20 min, sweating, jaw/arm pain — possible heart attack",
    },
    "Asthma": {
        "first_line": [
            {"name": "Salbutamol / Albuterol (inhaler)", "dose": "100–200 mcg (1–2 puffs) PRN", "type": "Rx", "note": "Reliever — use during attacks"},
            {"name": "Budesonide (inhaled corticosteroid)","dose": "200–400 mcg twice daily",     "type": "Rx", "note": "Controller — prevents attacks"},
            {"name": "Montelukast (Singulair)",           "dose": "10 mg once daily at night",    "type": "Rx", "note": "Leukotriene antagonist"},
            {"name": "Formoterol/Salmeterol (LABA)",      "dose": "12 mcg twice daily",           "type": "Rx", "note": "Long-acting — add-on therapy"},
        ],
        "supportive": [
            {"name": "Prednisolone (oral)", "dose": "30–40 mg × 5–7 days", "type": "Rx", "note": "For acute exacerbations"},
        ],
        "avoid":     ["Aspirin / NSAIDs (can trigger asthma)", "Beta-blockers", "Smoke and dust triggers"],
        "see_doctor": "EMERGENCY if peak flow <50% or severe breathing difficulty not relieved by inhaler",
    },
    "Stroke": {
        "first_line": [
            {"name": "tPA (Alteplase) — IV Thrombolysis", "dose": "0.9 mg/kg IV within 4.5 hrs", "type": "Rx", "note": "⚠️ ONLY for ischemic stroke — hospital only"},
            {"name": "Aspirin",         "dose": "300 mg immediately then 75 mg daily", "type": "OTC","note": "Anti-platelet — after CT scan confirms no bleed"},
            {"name": "Clopidogrel",     "dose": "75 mg daily",                         "type": "Rx", "note": "Secondary stroke prevention"},
            {"name": "Atorvastatin",    "dose": "40–80 mg daily",                      "type": "Rx", "note": "Cholesterol management"},
        ],
        "supportive": [
            {"name": "Blood pressure control", "dose": "Aim BP < 140/90 long-term","type": "Rx", "note": "Critical for recovery"},
            {"name": "Physiotherapy",           "dose": "Daily rehabilitation",       "type": "SUP","note": "Restores function and mobility"},
        ],
        "avoid":     ["Anticoagulants in hemorrhagic stroke", "Delaying hospital visit — 'Time is Brain'"],
        "see_doctor": "⚠️ CALL EMERGENCY IMMEDIATELY — F.A.S.T. (Face droop, Arm weak, Speech, Time)",
    },
    "Arthritis": {
        "first_line": [
            {"name": "Ibuprofen / Naproxen",  "dose": "400–800 mg every 8 hrs with food", "type": "OTC","note": "NSAIDs — pain and inflammation"},
            {"name": "Methotrexate",           "dose": "7.5–25 mg once weekly",             "type": "Rx", "note": "DMARD — for rheumatoid arthritis"},
            {"name": "Hydroxychloroquine",     "dose": "200–400 mg daily",                  "type": "Rx", "note": "DMARD — reduces inflammation"},
            {"name": "Prednisone",             "dose": "5–20 mg daily (short courses)",     "type": "Rx", "note": "Corticosteroid — acute flares"},
        ],
        "supportive": [
            {"name": "Glucosamine + Chondroitin", "dose": "1500 mg + 1200 mg daily", "type": "SUP", "note": "Joint cartilage support"},
            {"name": "Diclofenac gel",            "dose": "Apply 3–4× daily",         "type": "OTC", "note": "Local pain relief"},
        ],
        "avoid":     ["High-impact exercise during flares", "Prolonged steroid use without monitoring"],
        "see_doctor": "If joints are severely swollen/red/hot — may need steroid injection or DMARDs",
    },
    "Cancer": {
        "first_line": [
            {"name": "Chemotherapy (various regimens)", "dose": "Depends on cancer type/stage", "type": "Rx", "note": "Hospital oncology team only"},
            {"name": "Radiation Therapy",               "dose": "Depends on cancer type",       "type": "Rx", "note": "Targeted radiation — specialist"},
            {"name": "Immunotherapy (Pembrolizumab etc)","dose": "200 mg IV every 3 weeks",     "type": "Rx", "note": "For certain cancer types"},
            {"name": "Targeted therapy (Imatinib etc)", "dose": "400–800 mg daily",              "type": "Rx", "note": "For specific cancer mutations"},
        ],
        "supportive": [
            {"name": "Ondansetron",     "dose": "8 mg every 8 hrs",  "type": "Rx", "note": "Anti-nausea during chemo"},
            {"name": "Dexamethasone",   "dose": "4–8 mg daily",      "type": "Rx", "note": "Reduces chemo side effects"},
            {"name": "Morphine / Opioids","dose": "As prescribed",   "type": "Rx", "note": "Pain management"},
            {"name": "Multivitamins",   "dose": "Daily",             "type": "SUP","note": "Nutritional support"},
        ],
        "avoid":     ["Self-medicating without oncologist guidance", "Delaying diagnosis"],
        "see_doctor": "Urgently for biopsy and staging — early detection dramatically improves outcomes",
    },
    "Sickle Cell Disease": {
        "first_line": [
            {"name": "Hydroxyurea",       "dose": "15–35 mg/kg/day",           "type": "Rx", "note": "Reduces crises frequency — mainstay therapy"},
            {"name": "Voxelotor (Oxbryta)","dose": "1500 mg once daily",       "type": "Rx", "note": "Increases hemoglobin, reduces sickling"},
            {"name": "Crizanlizumab",     "dose": "5 mg/kg IV every 4 weeks", "type": "Rx", "note": "Reduces pain crises"},
            {"name": "Folic Acid",        "dose": "5 mg daily",                "type": "SUP","note": "Supports new red blood cell production"},
        ],
        "supportive": [
            {"name": "Opioid analgesics (Morphine)","dose": "During pain crises", "type": "Rx", "note": "Crisis pain management"},
            {"name": "Paracetamol + Ibuprofen",     "dose": "As needed",          "type": "OTC","note": "Mild-moderate pain"},
            {"name": "Blood transfusion",           "dose": "As clinically needed","type": "Rx", "note": "For severe anemia/chest syndrome"},
            {"name": "Prophylactic Penicillin V",   "dose": "250 mg twice daily (children)", "type": "Rx", "note": "Prevents infections"},
        ],
        "avoid":     ["Dehydration", "Extreme cold/heat", "High altitudes", "Overexertion"],
        "see_doctor": "Immediately for fever >38.5°C, acute chest syndrome, stroke symptoms",
    },
    "Down Syndrome": {
        "first_line": [
            {"name": "No specific drug treatment", "dose": "—", "type": "SUP", "note": "Management is supportive, not curative"},
        ],
        "supportive": [
            {"name": "Thyroid hormone (Levothyroxine)", "dose": "As per thyroid levels",     "type": "Rx",  "note": "Hypothyroidism is common in Down syndrome"},
            {"name": "Speech therapy",                  "dose": "Regular sessions",           "type": "SUP", "note": "Improves communication"},
            {"name": "Occupational therapy",            "dose": "Regular sessions",           "type": "SUP", "note": "Motor skill development"},
            {"name": "Heart surgery if needed",         "dose": "For congenital heart defects","type": "Rx", "note": "40% have cardiac defects"},
        ],
        "avoid":     ["Unmonitored thyroid levels", "Missing developmental checkups"],
        "see_doctor": "Regular echocardiograms, thyroid tests, hearing and vision checks",
    },
    "Hemophilia": {
        "first_line": [
            {"name": "Factor VIII Concentrate",         "dose": "As per severity and body weight", "type": "Rx", "note": "Hemophilia A — replace clotting factor"},
            {"name": "Factor IX Concentrate",           "dose": "As per severity",                  "type": "Rx", "note": "Hemophilia B"},
            {"name": "Desmopressin (DDAVP)",            "dose": "0.3 mcg/kg IV",                    "type": "Rx", "note": "Mild Hemophilia A — releases Factor VIII"},
            {"name": "Emicizumab (Hemlibra)",           "dose": "1.5 mg/kg/week SC",                "type": "Rx", "note": "Prophylaxis — Hemophilia A with inhibitors"},
        ],
        "supportive": [
            {"name": "Tranexamic Acid", "dose": "1g every 8 hrs",    "type": "Rx", "note": "Antifibrinolytic — controls minor bleeds"},
            {"name": "Ice packs",       "dose": "20 min on/off",      "type": "OTC","note": "First aid for joint/muscle bleeds"},
        ],
        "avoid":     ["Aspirin", "NSAIDs", "IM injections", "Contact sports without protection"],
        "see_doctor": "Immediately for head trauma, neck/throat bleeding, or large joint bleeding",
    },
    "Thalassemia": {
        "first_line": [
            {"name": "Regular blood transfusions", "dose": "Every 2–4 weeks",          "type": "Rx", "note": "Maintains hemoglobin in thalassemia major"},
            {"name": "Deferasirox (Exjade)",       "dose": "20–40 mg/kg daily",         "type": "Rx", "note": "Iron chelation — removes excess iron"},
            {"name": "Deferoxamine",               "dose": "20–40 mg/kg/day SC infusion","type": "Rx", "note": "Iron chelation — older standard therapy"},
            {"name": "Bone marrow transplant",     "dose": "One-time curative procedure","type": "Rx", "note": "Only cure for thalassemia major"},
        ],
        "supportive": [
            {"name": "Folic Acid",  "dose": "5 mg daily",        "type": "SUP", "note": "Supports red blood cell production"},
            {"name": "Vitamin D3",  "dose": "1000 IU daily",     "type": "SUP", "note": "Bone health"},
        ],
        "avoid":     ["Iron supplements (dangerous — leads to overload)", "Excess Vitamin C without medical advice"],
        "see_doctor": "Regular hemoglobin, serum ferritin, liver function monitoring",
    },
    "Depression": {
        "first_line": [
            {"name": "Sertraline (Zoloft)",    "dose": "50–200 mg daily",   "type": "Rx", "note": "SSRI — most commonly prescribed"},
            {"name": "Escitalopram (Lexapro)", "dose": "10–20 mg daily",    "type": "Rx", "note": "SSRI — well tolerated"},
            {"name": "Fluoxetine (Prozac)",    "dose": "20–60 mg daily",    "type": "Rx", "note": "SSRI — first choice for many"},
            {"name": "Venlafaxine (Effexor)",  "dose": "75–225 mg daily",   "type": "Rx", "note": "SNRI — for mixed anxiety-depression"},
        ],
        "supportive": [
            {"name": "Cognitive Behavioral Therapy (CBT)", "dose": "Weekly sessions", "type": "SUP", "note": "Most effective non-drug treatment"},
            {"name": "Omega-3 (EPA + DHA)",               "dose": "1–2 g EPA daily", "type": "SUP", "note": "Supportive — adjunct to medication"},
            {"name": "Regular exercise",                   "dose": "30 min, 3–5×/week","type": "SUP","note": "As effective as medication in mild depression"},
        ],
        "avoid":     ["Alcohol and recreational drugs", "Stopping antidepressants abruptly"],
        "see_doctor": "Immediately if suicidal thoughts — call emergency services",
    },
    "Anxiety Disorder": {
        "first_line": [
            {"name": "Sertraline / Escitalopram",  "dose": "50–200 mg / 10–20 mg daily", "type": "Rx", "note": "SSRI — first-line for anxiety"},
            {"name": "Buspirone",                  "dose": "15–60 mg daily",               "type": "Rx", "note": "Non-habit forming anxiolytic"},
            {"name": "Pregabalin",                 "dose": "150–600 mg daily",             "type": "Rx", "note": "Generalized anxiety disorder"},
            {"name": "Alprazolam / Diazepam",      "dose": "Short-term use only",          "type": "Rx", "note": "Benzodiazepine — risk of dependence"},
        ],
        "supportive": [
            {"name": "CBT (Cognitive Behavioral Therapy)","dose": "Weekly sessions", "type": "SUP", "note": "Most effective long-term treatment"},
            {"name": "Magnesium glycinate",               "dose": "300–400 mg daily","type": "SUP", "note": "Calming supplement"},
            {"name": "Mindfulness / breathing exercises", "dose": "Daily practice",  "type": "SUP", "note": "Reduces physiological anxiety response"},
        ],
        "avoid":     ["Caffeine excess", "Alcohol (worsens anxiety rebound)", "Long-term benzodiazepines"],
        "see_doctor": "For medication prescription and to rule out physical causes (thyroid, cardiac)",
    },
    "Schizophrenia": {
        "first_line": [
            {"name": "Risperidone",          "dose": "2–8 mg daily",           "type": "Rx", "note": "Atypical antipsychotic — 1st line"},
            {"name": "Olanzapine (Zyprexa)", "dose": "5–20 mg daily",          "type": "Rx", "note": "Effective for positive/negative symptoms"},
            {"name": "Aripiprazole (Abilify)","dose": "10–30 mg daily",        "type": "Rx", "note": "Fewer metabolic side effects"},
            {"name": "Clozapine",            "dose": "200–450 mg daily",       "type": "Rx", "note": "Treatment-resistant schizophrenia only"},
        ],
        "supportive": [
            {"name": "Psychosocial therapy",   "dose": "Regular sessions",     "type": "SUP", "note": "Social skills, family therapy"},
            {"name": "Benztropine",            "dose": "1–2 mg daily",         "type": "Rx",  "note": "For extrapyramidal side effects of antipsychotics"},
        ],
        "avoid":     ["Cannabis and stimulants (trigger psychosis)", "Stopping medication abruptly"],
        "see_doctor": "Urgent psychiatric evaluation required — never self-medicate schizophrenia",
    },
    "Epilepsy": {
        "first_line": [
            {"name": "Sodium Valproate",   "dose": "500–2000 mg daily",       "type": "Rx", "note": "Broad spectrum — most seizure types"},
            {"name": "Levetiracetam (Keppra)","dose": "500–3000 mg daily",    "type": "Rx", "note": "Well-tolerated, minimal drug interactions"},
            {"name": "Carbamazepine",      "dose": "200–1600 mg daily",       "type": "Rx", "note": "Focal/partial seizures"},
            {"name": "Lamotrigine",        "dose": "100–500 mg daily",        "type": "Rx", "note": "Good for absence and focal seizures"},
        ],
        "supportive": [
            {"name": "Diazepam rectal gel / Midazolam nasal","dose": "0.3 mg/kg PR or 10 mg nasal","type": "Rx","note": "Emergency rescue — prolonged seizure >5 min"},
        ],
        "avoid":     ["Alcohol (lowers seizure threshold)", "Sleep deprivation", "Flashing lights if photosensitive", "Driving until seizure-free 1 year"],
        "see_doctor": "Immediately for first seizure, status epilepticus (>5 min), or injury during seizure",
    },
    "Parkinson's Disease": {
        "first_line": [
            {"name": "Levodopa/Carbidopa (Sinemet)", "dose": "25/100 mg 3× daily", "type": "Rx", "note": "Gold standard — most effective"},
            {"name": "Pramipexole (Mirapex)",        "dose": "0.5–1.5 mg 3× daily","type": "Rx", "note": "Dopamine agonist — younger patients"},
            {"name": "Ropinirole",                   "dose": "3–24 mg daily",       "type": "Rx", "note": "Dopamine agonist"},
            {"name": "Rasagiline / Selegiline",      "dose": "1 mg daily",          "type": "Rx", "note": "MAO-B inhibitor — neuroprotective"},
            {"name": "Entacapone",                   "dose": "200 mg with each Levodopa dose","type": "Rx","note": "COMT inhibitor — extends Levodopa effect"},
        ],
        "supportive": [
            {"name": "Physiotherapy",       "dose": "Regular sessions",  "type": "SUP", "note": "Balance, gait, flexibility"},
            {"name": "Speech therapy",      "dose": "As needed",         "type": "SUP", "note": "For dysarthria and swallowing"},
            {"name": "Coenzyme Q10",        "dose": "1200 mg daily",     "type": "SUP", "note": "Antioxidant support"},
        ],
        "avoid":     ["Antipsychotics (block dopamine)", "Metoclopramide", "Protein-heavy meals around Levodopa dose"],
        "see_doctor": "Neurologist for optimal medication titration and DBS (Deep Brain Stimulation) assessment",
    },
}

# ══════════════════════════════════════════════════════════════════════════════
#  3. BUILD DATASET
# ══════════════════════════════════════════════════════════════════════════════

ALL_SYMPTOMS = sorted(set(s for d in DISEASE_DB.values() for s in d["symptoms"]))
DISEASES = list(DISEASE_DB.keys())
print(f"\n📋 Symptoms : {len(ALL_SYMPTOMS)}")
print(f"🦠 Diseases : {len(DISEASES)}")

np.random.seed(42)

def make_row(disease):
    info = DISEASE_DB[disease]
    syms, unique = info["symptoms"], info["unique"]
    row = [0] * len(ALL_SYMPTOMS)
    # Always include signature symptoms
    for u in unique:
        row[ALL_SYMPTOMS.index(u)] = 1
    # Include other symptoms probabilistically
    for s in [x for x in syms if x not in unique]:
        if np.random.random() > 0.18:
            row[ALL_SYMPTOMS.index(s)] = 1
    # Small chance of noise
    if np.random.random() < 0.08:
        row[np.random.randint(len(ALL_SYMPTOMS))] = 1
    return row

rows, labels = [], []
for disease in DISEASES:
    for _ in range(150):
        rows.append(make_row(disease))
        labels.append(disease)

X, y = np.array(rows), np.array(labels)
print(f"📊 Dataset  : {X.shape[0]} samples × {X.shape[1]} features\n")

# ══════════════════════════════════════════════════════════════════════════════
#  4. TRAIN ENSEMBLE
# ══════════════════════════════════════════════════════════════════════════════

X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

dt = DecisionTreeClassifier(max_depth=25, min_samples_split=2, random_state=42)
rf = RandomForestClassifier(n_estimators=200, random_state=42, n_jobs=-1)
gb = GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, max_depth=6, random_state=42)

ensemble = VotingClassifier([('dt', dt), ('rf', rf), ('gb', gb)], voting='soft')
ensemble.fit(X_train, y_train)

y_pred = ensemble.predict(X_test)
acc = accuracy_score(y_test, y_pred)
cv  = cross_val_score(ensemble, X, y, cv=5)

print("═"*60)
print(f"  ✅ Test Accuracy     : {acc*100:.1f}%")
print(f"  📈 Cross-Val (5-fold): {cv.mean()*100:.1f}% ± {cv.std()*100:.1f}%")
print("═"*60)
print("\n" + classification_report(y_test, y_pred, zero_division=0))

# ══════════════════════════════════════════════════════════════════════════════
#  5. PREDICT + RECOMMEND MEDICINE
# ══════════════════════════════════════════════════════════════════════════════

def predict_and_recommend(symptoms_input: list) -> dict:
    """
    Predict disease AND recommend medicines.

    Parameters:
        symptoms_input : list of symptom strings

    Returns:
        dict with disease, confidence, matched symptoms, medicines
    """
    clean = [s.lower().strip().replace(" ", "_") for s in symptoms_input]
    row   = [1 if s in clean else 0 for s in ALL_SYMPTOMS]

    pred    = ensemble.predict([row])[0]
    probas  = ensemble.predict_proba([row])[0]
    conf    = max(probas) * 100

    classes  = ensemble.classes_
    top3_idx = np.argsort(probas)[::-1][:3]
    top3     = [{"disease": classes[i], "confidence": round(probas[i]*100, 1)} for i in top3_idx]

    matched  = [s for s in DISEASE_DB[pred]["symptoms"] if s in clean]
    missing  = [s for s in DISEASE_DB[pred]["symptoms"] if s not in clean]
    meds     = MEDICINE_DB.get(pred, {})

    return {
        "predicted_disease" : pred,
        "category"          : DISEASE_DB[pred]["category"],
        "confidence"        : round(conf, 1),
        "matched_symptoms"  : matched,
        "missing_symptoms"  : missing,
        "top3_predictions"  : top3,
        "medicines"         : {
            "first_line" : meds.get("first_line", []),
            "supportive" : meds.get("supportive", []),
            "avoid"      : meds.get("avoid", []),
            "see_doctor" : meds.get("see_doctor", "Consult a healthcare professional"),
        }
    }

# ══════════════════════════════════════════════════════════════════════════════
#  6. SAMPLE PREDICTIONS WITH MEDICINE OUTPUT
# ══════════════════════════════════════════════════════════════════════════════

test_cases = [
    (["fever", "chills", "sweating", "headache", "nausea"],            "Malaria"),
    (["frequent_urination", "thirst", "fatigue", "blurred_vision"],    "Diabetes"),
    (["wheezing", "chest_tightness", "breathing_difficulty"],          "Asthma"),
    (["sadness", "loss_of_interest", "hopelessness", "sleep_problems"],"Depression"),
    (["chest_pain", "palpitations", "shortness_of_breath"],            "Heart Disease"),
    (["tremors", "slow_movement", "balance_problems"],                 "Parkinson's Disease"),
    (["fluid_blisters", "itchy_rash", "fever", "red_spots"],           "Chickenpox"),
    (["rash", "red_eyes", "koplik_spots", "fever"],                    "Measles"),
    (["seizures", "convulsions", "confusion"],                         "Epilepsy"),
    (["long_cough", "night_sweats", "coughing_blood", "weight_loss"],  "Tuberculosis"),
]

correct = 0
print("\n" + "═"*70)
print("  🔬 DISEASE PREDICTION + MEDICINE RECOMMENDATIONS")
print("═"*70)

for symptoms, expected in test_cases:
    result = predict_and_recommend(symptoms)
    pred   = result["predicted_disease"]
    ok     = pred == expected
    if ok: correct += 1

    print(f"\n{'✅' if ok else '❌'} Input Symptoms : {', '.join(s.replace('_',' ') for s in symptoms)}")
    print(f"   Predicted      : {pred} ({result['confidence']:.0f}% confidence)")
    print(f"   Category       : {result['category']}")
    print(f"   Expected       : {expected}")

    meds = result["medicines"]
    if meds["first_line"]:
        print(f"\n   💊 FIRST-LINE MEDICINES:")
        for m in meds["first_line"][:3]:
            tag = f"[{m['type']}]"
            print(f"      {tag:6s} {m['name']}")
            print(f"             Dose : {m['dose']}")
            print(f"             Note : {m['note']}")
    if meds["supportive"][:2]:
        print(f"   🩹 SUPPORTIVE:")
        for m in meds["supportive"][:2]:
            print(f"      [{m['type']:3s}]  {m['name']} — {m['dose']}")
    if meds["avoid"]:
        print(f"   ⚠️  AVOID    : {', '.join(meds['avoid'][:2])}")
    print(f"   🏥 SEE DOCTOR: {meds['see_doctor']}")
    print("   " + "─"*60)

print(f"\n📊 Final Sample Accuracy: {correct}/{len(test_cases)} = {correct/len(test_cases)*100:.0f}%")

# ══════════════════════════════════════════════════════════════════════════════
#  7. VISUALIZE DECISION TREE
# ══════════════════════════════════════════════════════════════════════════════

print("\n🌳 Saving decision tree visualization...")
dt_single = DecisionTreeClassifier(max_depth=20, min_samples_split=2, random_state=42)
dt_single.fit(X_train, y_train)

fig, ax = plt.subplots(figsize=(30, 12))
fig.patch.set_facecolor('#050a14')
ax.set_facecolor('#050a14')
plot_tree(dt_single, feature_names=[s.replace("_"," ") for s in ALL_SYMPTOMS],
          class_names=DISEASES, filled=True, rounded=True,
          max_depth=3, fontsize=6, ax=ax, impurity=False)
ax.set_title("MediScan AI — Decision Tree (Top 3 levels of 20)",
             color='white', fontsize=14, fontweight='bold', pad=14)
plt.tight_layout()
plt.savefig("decision_tree.png", dpi=100, bbox_inches='tight', facecolor='#050a14')
print("✅ decision_tree.png saved")

# Feature importance chart
importances = pd.Series(dt_single.feature_importances_, index=ALL_SYMPTOMS).sort_values(ascending=False)
fig2, ax2 = plt.subplots(figsize=(13, 7))
fig2.patch.set_facecolor('#0b1628')
ax2.set_facecolor('#0b1628')
top_f = importances.head(20)
colors = plt.cm.plasma(np.linspace(0.2, 0.85, len(top_f)))
ax2.barh(range(len(top_f)), top_f.values[::-1], color=colors[::-1])
ax2.set_yticks(range(len(top_f)))
ax2.set_yticklabels([s.replace("_"," ") for s in top_f.index[::-1]], color='white', fontsize=10)
ax2.set_xlabel("Feature Importance", color='white')
ax2.set_title("Top 20 Most Discriminative Symptoms", color='white', fontweight='bold', fontsize=12)
ax2.tick_params(colors='white')
for sp in ax2.spines.values(): sp.set_color('#1e3a5f')
ax2.grid(axis='x', color='#1e3a5f', alpha=0.5)
plt.tight_layout()
plt.savefig("symptom_importance.png", dpi=110, bbox_inches='tight', facecolor='#0b1628')
print("✅ symptom_importance.png saved")

print("\n✅ All done! Run the HTML file for the interactive web app.\n")
