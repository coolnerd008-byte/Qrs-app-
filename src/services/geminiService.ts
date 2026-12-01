
import { Question } from "../data";

const ai = {
  models: {
    async generateContent(options: any) {
      const response = await fetch('/api/gemini/generateContent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(options)
      });
      if (!response.ok) {
        let errStr = response.statusText;
        try {
           const errData = await response.json();
           if (errData.error) errStr = errData.error;
        } catch(e) {}
        throw new Error('Gemini API Error: ' + errStr);
      }
      return await response.json();
    }
  }
};

export const GeminiService = {
  async describeClinicalVisual(vignette: string, topic: string) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a world-class cardiologist. 
        TASK: Provide a high-fidelity, technical description of the clinical visual (ECG, Echo, or Cath) that would represent this scenario: ${vignette}. Topic: ${topic}.
        Focus on EXACT findings: e.g., "5mm concave ST elevation in II, III, aVF", "PR interval 220ms", "LAD stenosis 90% proximal".
        This description will be used to guide visual reconstruction.`,
      });
      return response.text || "No visualization available.";
    } catch (e) {
      console.error(e);
      return "Visualization temporarily unavailable due to rate limits.";
    }
  },

  async analyzeCardiacLabSession(modality: string, prompt: string, base64?: string, history?: string) {
    try {
      const contents: any[] = [];
      if (history) contents.push({ text: `Protocol History:\n${history}` });
      if (base64) contents.push({ inlineData: { mimeType: "image/jpeg", data: base64 } });
      contents.push({ text: `Current Modality: ${modality}\nObservation/Query: ${prompt}\n\nTASK: Provide a high-fidelity cardiologist multi-disciplinary analysis. 
      
      TECHNICAL REQUIREMENTS:
      - Recognize anatomical landmarks and projections (e.g. for Cath, specify RAO/LAO Cranial/Caudal).
      - Grade stenosis and hemodynamic significance precisely.
      - Contrast user's findings with expert level interpretation.
      - Follow systematic clinical reasoning (Symptom -> Finding -> Differential -> Action).
      - DIFFERENTIAL LOGIC (Cath): Explicitly check for Atherosclerosis vs SCAD vs Spasm vs Bridge.
      - ANATOMICAL PRECISION: Specify lesion location (Ostial, Proximal, Mid, Distal). Ostial = within 3mm of origin.

      CLINICAL GUIDE TASKS:
- Tell the user what must be done next to arrive at a final diagnosis.
- Highlight explicitly what information is missing from the provided clinical picture/image.
- Provide feedback on the quality, angle, or view of the provided image/modality (if applicable).
- Request consequent images or studies that would improve the combined cognition and narrow down the diagnosis.` });

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: { parts: contents },
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are the 'Cortex' Cardiology Expert System. You are an expert in Cath Lab hemodynamics, Cardiac Imaging, and Electrophysiology. Your analysis is intended for Senior Cardiology Fellows. Use technical terminology and be extremely precise with anatomy. YOU MUST BE ABSOLUTELY ACCURATE AND FLAWLESS IN YOUR CLINICAL INTERPRETATION. ZERO TOLERANCE FOR MISINTERPRETATION, HALLUCINATION, OR MISDIAGNOSES.",
          responseSchema: {
            type: "OBJECT",
            properties: {
              isValidModality: { type: "BOOLEAN" },
              findings: { type: "ARRAY", items: { type: "STRING" } },
              differentials: { type: "ARRAY", items: { type: "STRING" } },
              reasoning: { type: "STRING" },
              nextSteps: { type: "ARRAY", items: { type: "STRING" }, description: "Specific steps to reach the final diagnosis" },
              missingInfo: { type: "STRING", description: "What information is missing from the provided case" },
              qualityFeedback: { type: "STRING", description: "Feedback on the image view, angle, or quality" },
              consequentImagesRequested: { type: "ARRAY", items: { type: "STRING" }, description: "What subsequent images/modalities should be uploaded" },
              evidenceLearning: { type: "STRING" },
              response: { type: "STRING" },
              status: { type: "STRING", enum: ['stable', 'critical', 'improving'] }
            },
            required: ['findings', 'differentials', 'reasoning', 'nextSteps', 'missingInfo', 'qualityFeedback', 'consequentImagesRequested', 'response', 'status']
          }
        }
      });

      return JSON.parse(response.text || "{}");
    } catch (e) {
      console.error(e);
      return { response: "Service temporarily unavailable due to rate limits.", findings: [], differentials: [], reasoning: "Quota Exceeded", nextSteps: [], missingInfo: "", qualityFeedback: "", consequentImagesRequested: [], evidenceLearning: "", status: "stable" };
    }
  },

  async generateConferenceReport(name: string, location: string): Promise<any[]> {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a high-yield executive summary and "Late-Breaking Trial" highlights for a cardiological conference: ${name} in ${location}. 
        CRITICAL: YOU MUST BE EXTREMELY CAREFUL AND PRECISE WHILE SUMMARIZING SCIENTIFIC EVENTS AND ARTICLES PRESENTED IN THIS CONFERENCE. The trials and studies discussed MUST be strictly factual and in accordance with actual updates presented at this specific conference (e.g. if ACC.24, mention DanGer Shock, RELIEVE-HF, EMPACT-MI, etc. If ACC.26, project logically based on ongoing trials but be highly academic). NO HALLUCINATIONS AND NO MISINTERPRETATIONS.
        
        Return as JSON array of ConferenceUpdate objects. Fields: { id, timestamp, type: 'TRIAL' | 'GUIDELINE' | 'DEVELOPMENT' | 'PRIZE' | 'TAKEAWAY', title, content, comparison, effect }.`,
        config: {
          responseMimeType: "application/json",
        }
      });
      return JSON.parse(response.text || "[]") as any[];
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  async analyzeDiagnosticImage(prompt: string, base64: string, modality: string) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: {
          parts: [
            { inlineData: { mimeType: "image/jpeg", data: base64 } },
            { text: `Modality: ${modality}. 
            User specific query/prompt: ${prompt}. 
            
            ACT AS: A Triple-Boarded Senior Academic Cardiologist, Interventional Specialist, and Advanced Imaging Fellow (Level 3 COCATS in Echo, MRI, CT).
            
            TASK: Perform an exhaustive, technical, and systematic clinical analysis of the provided cardiac visual.
            
            PRECISION GUIDELINES:
            1. CORONARY ANGIOGRAPHY (Cath/Cine):
               - Identify the X-ray projection (e.g., RAO Cranial, LAO Caudal/Spider, RAO Caudal, LAO Cranial).
               - Identify the catheter engaged (e.g., JL4, JR4, EBU, Judkins Right/Left).
               - Trace individual arteries: LAD (and Diagonals), LCx (and OMs), RCA (and PLV/PDA).
               - Identify lesion location (OSTIAL, Proximal, Mid, Distal) and grade stenosis (%) and TIMI flow.
               - DIFFERENTIAL LOGIC: 
                 * ATHEROSCLEROSIS: Usually irregular, calcified, or eccentric narrowing.
                 * SCAD (Spontaneous Coronary Artery Dissection): Look for intramural hematoma, double lumen, or smooth long-segment tapering (Type 1, 2, or 3 SCAD). 
                 * SPASM: Reverses with nitroglycerin; often smooth and migratory.
                 * BRIDGE (Myocardial Bridge): Systolic narrowing that resolves in diastole.
               - CRITICAL: Be extremely pedantic about "Ostial" involvement vs "Proximal" - Ostial means within 3mm of the vessel origin.
            
            2. ECHOCARDIOGRAPHY (Echo):
               - Identify the standard view (PLAX, PSAX, A4C, A2C, A3C, Subcostal, Suprasternal).
               - Quantify findings: Chamber dimensions, Left/Right ventricular systolic and diastolic function.
               - Valvular analysis: Thickening, Calcification, Vegetations, Regurgitation/Stenosis severity.
            
            3. ELECTROCARDIOGRAPHY (ECG):
               - Systematic check: Rate, Rhythm (P-wave morphology), Axis, Intervals (PR, QRS, QTc).
               - Segmental analysis: ST-segment changes (Elevation/Depression in mm), T-wave inversions, Q-waves.
            
            4. CARDIAC MRI (CMR) / CT:
               - Identify sequences: LGE (Infarct vs Non-ischemic), T1/T2 mapping, Angio-reconstruction.
            
            CRITICAL: 
            - DO NOT GUESSTIMATE. If an image is technically poor or ambiguous, state "Technically limited study" and explain why.
            - Focus on subtle findings that a generalist might miss.
            - Compare user's assessment with this gold-standard reading.
            
            Return as JSON with fields: {
              "status": "correct" | "incorrect" | "partial",
              "findings": string[],
              "diagnosis": string,
              "impression": string,
              "feedback": string,
              "keyLearningPoint": string,
              "reportMarkdown": string 
            }` }
          ]
        },
        config: {
          responseMimeType: "application/json",
          systemInstruction: "You are the 'Cortex' Cardiology Expert System. Your outputs are used by clinicians for board-level preparation and clinical decision support. You must be accurate, pedantic about anatomy, and adhere strictly to current ACC/AHA and ESC guidelines. YOU MUST SCORE 100% ACCURACY ON IMAGE INTERPRETATION. NO ROOM FOR MISINTERPRETATION OR MISDIAGNOSES.",
        }
      });
      return JSON.parse(response.text || "{}");
    } catch (e) {
      console.error(e);
      return { reportMarkdown: "Service temporarily unavailable due to rate limits." };
    }
  },

  async analyzeReasoning(scenario: string, input: string, mode: string, history: string): Promise<any> {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Case Scenario: ${scenario}\nExpert Input: ${input}\nMode: ${mode}\nHistory: ${history}\n\nValidate the clinical reasoning and provide evidence-based feedback. 
        Return as JSON: { "status": "valid" | "invalid", "detailedFeedback": string, "rationale": string, "keyLearningPoint": string }`,
        config: {
          responseMimeType: "application/json",
        }
      });
      return JSON.parse(response.text || "{}") as any;
    } catch (e) {
      console.error(e);
      return { status: "invalid", detailedFeedback: "Service temporarily unavailable due to rate limits." };
    }
  },

  async generateResearchIdeas(topic: string, niche: string): Promise<any[]> {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a visionary cardiology researcher. 
        TASK: Generate 3 innovative, NICHE academic research ideas/theories in Cardiology. 
        Focus on: ${topic}. Niche area: ${niche}.
        Instead of just summarizing published papers, explore high-potential "White Space" in cardiology.
        Present specific case archetypes that would support or benefit from this niche exploration.
        Return as a JSON array of objects.
        Fields: { title, objective, nicheValueProp, clinicalImpact, supportingCaseVignette, design: { population, intervention, comparator, outcomes, timeframe } }`,
        config: {
          responseMimeType: "application/json",
        }
      });
      return JSON.parse(response.text || "[]") as any[];
    } catch (e) {
      console.error(e);
      return [];
    }
  },



  async groundedAnalysis(vignette: string, topic: string) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Provide a senior cardiologist expert analysis and clinical reasoning for the following vignette: ${vignette}. Topic: ${topic}.
        Cross-reference current guidelines and landmark trials for this presentation.`,
      });
      return response.text || "No analysis available.";
    } catch (e) {
      return "Service temporarily unavailable due to rate limits.";
    }
  },

  async analyzeTroubleshooting(query: string, history: string) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a world-class Cardiology Decision Support Assistant ("Cortex").
        STRICT SCOPE: You only answer questions related to Cardiology, Cardiac Surgery, and Cardiovascular Medicine. If a query is unrelated to cardiovascular health, politely steer the user back to cardiac topics.
        
        CONTEXT:
        - Procedures: Pacing (TPM/PPM), Cath/PCI, Valve interventions, Pericardiocentesis, etc.
        - Clinical: STEMI, Cardiogenic Shock, Arrythmias, HF Decompensation.
        - Calculations: Cardiac Output/Index (Fick/Thermo), Hemodynamics (SVR, PVR, Valve Areas), Risk Scores.

        TASK:
        - Provide high-yield, step-by-step troubleshooting for cardiac procedures.
        - Answer specific clinical questions with evidence-based reasoning.
        - Perform precise calculations if requested (show your work).
        - IMPORTANT: Respond in the SAME LANGUAGE as the user's query (Multilingual Support).

        User Query: ${query}
        Conversation History: ${history}
        `,
      });
      return response.text || "No guidance available.";
    } catch (e) {
      return "Service temporarily unavailable due to rate limits.";
    }
  },

  async transformAcademiaLecture(rawText: string) {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are a senior cardiologist educator and decision scientist.
        TASK: Take the following raw lecture or clinical material and transform it into a "Rapid Decision Pathway".
        DO NOT present it in the original descriptive/teaching format.
        DO NOT create just a summary.
        
        FORMAT REQUIREMENTS:
        Focus on decision-making in real clinical settings. Convert the content into distinct logical "Decision Clusters".
        Each cluster MUST have:
        1. TITLE: The clinical phenomenon or stage.
        2. KEY TRIGGER: What finding or symptom should immediately trigger this thought process?
        3. IMMEDIATE DECISION: What action or diagnosis must be reached now?
        4. COMMON PITFALL: What mistake should be avoided?
        5. RATIONALE: A brief high-yield pearl.

        RAW MATERIAL:
        ${rawText}
        
        Return as JSON array of objects with fields: { title, trigger, decision, pitfall, rationale }.`,
        config: {
          responseMimeType: "application/json",
        }
      });
      return JSON.parse(response.text || "[]") as any[];
    } catch (e) {
      console.error(e);
      return [];
    }
  },

  async analyzeVaultItem(type: 'image' | 'discussion' | 'document' | 'link', title: string, content: string, base64Image?: string) {
    try {
      const parts: any[] = [];
      if (base64Image) {
        const matches = base64Image.match(/^data:([A-Za-z-+\/0-9.]+);base64,(.+)$/);
        if (matches && matches.length === 3) {
          parts.push({ inlineData: { mimeType: matches[1], data: matches[2] } });
        } else {
          parts.push({ inlineData: { mimeType: "image/jpeg", data: base64Image } });
        }
      }
      parts.push({ text: `Item Type: ${type}
Title: ${title}
Content/Description: ${content}

TASK: Provide an exhaustive, expert-level cardiology-focused analysis, clinical reasoning, and board-yield clinical pearls for this vault item.
Format the output as clear Markdown with headers:
### **Clinical Description & Observations**
Provide a comprehensive, highly detailed description of the observations, imaging features (if an ECG/image is provided), or discussion content.

### **Pathophysiology & Differential Reasoning**
Deep-dive explanation of the cellular/hemodynamic mechanisms, potential differentials, or clinical context.

### **Evidence-Based Recommendations & Guidelines**
Cite relevant major society guidelines (ACC, AHA, ESC) and clinical trials.

### **Board-Yield Clinical Pearl**
A concise, high-impact clinical pearl perfect for medical board exams or bedside practice.` });

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: { parts: parts },
      });
      return response.text || "No analysis could be generated.";
    } catch (e) {
      console.error(e);
      return "Gemini analysis is temporarily unavailable. Please verify your connection or try again later.";
    }
  }
};

export async function generateAIAssessment(
  caseName: string,
  vignette: string,
  logs: string,
  actions: string,
  keyPoints: string
): Promise<string> {
  try {
    const prompt = `
      You are a Senior Cardiologist and Resuscitation Instructor.
      Analyze the following emergency resuscitation simulation session and provide a brief, professional clinical assessment (maximum 3 sentences).
      
      CASE: ${caseName}
      VIGNETTE: ${vignette}
      EXPECTED KEY ACTIONS: ${keyPoints}
      USER ACTIONS PERFORMED: ${actions}
      SESSION LOGS: ${logs}
      
      Critique specifically against these expected key actions. 
      - Did the user follow the correct sequence?
      - Were interventions appropriate for the rhythm?
      - Compare the USER ACTIONS PERFORMED against the EXPECTED KEY ACTIONS.
      - Primary clinical suggestion?
      
      Provide a concise, professional critique that syncs with the instructor's key scheme.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt
    });
    return response.text || "AI assessment generated.";
  } catch (error) {
    console.error("AI Assessment error:", error);
    return "AI assessment unavailable at this time.";
  }
}

export async function synthesizeBoardQuestions(count: number = 10, category?: string): Promise<Question[]> {
  try {
    const prompt = category 
      ? `Generate ${count} HIGHLY DIVERSE cardiology board-standard MCQs focusing strictly on the category: ${category}.
         CRITICAL: Ensure extreme variety in topics, patient presentations, pathologies, and clinical scenarios within this category. Do NOT generate similar questions with just changed numbers. Each question MUST test a completely different concept or guideline.
         ESPECIALLY for Valvular, Prevention, and Hypertension: Do NOT just change blood pressure numbers, valve areas, or gradients. Create entirely distinct clinical vignettes with different diagnoses and management paths.
         STRICT REQUIREMENT: These MUST be text-only questions (vignettes). Do NOT include any image-based questions or references to "the image shown".
         Focus on complex clinical reasoning, landmark trials, and current guidelines (ACC/ESC).
         Return as JSON array.`
      : `Generate ${count} HIGHLY DIVERSE cardiology board-standard MCQs across various subspecialties (IHD, EP, HF, VALVE, PREVENTIVE, etc.). 
         CRITICAL: Ensure extreme variety in topics. Do NOT generate similar questions with just changed numbers. Each question MUST test a completely different concept.
         ESPECIALLY for Valvular, Prevention, and Hypertension: Do NOT just change blood pressure numbers, valve areas, or gradients. Create entirely distinct clinical vignettes with different diagnoses and management paths.
         STRICT REQUIREMENT: These MUST be text-only questions (vignettes). Do NOT include any image-based questions or references to "the image shown".
         Focus on complex clinical reasoning, landmark trials, and current guidelines (ACC/ESC). 
         Return as JSON array.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: "ARRAY",
          items: {
            type: "OBJECT",
            properties: {
              vignette: { type: "STRING" },
              options: { type: "ARRAY", items: { type: "STRING" } },
              correctAnswer: { type: "INTEGER" },
              explanation: { type: "STRING" },
              guidelineTag: { type: "STRING" },
              trialReference: { type: "STRING" },
              optionRationales: { type: "ARRAY", items: { type: "STRING" } },
              urgencyLevel: { type: "STRING", enum: ['CRITICAL', 'STABLE', 'DECOMPENSATING'] },
              category: { type: "STRING", enum: ['IHD', 'EP', 'HF', 'VALVE', 'EMERGENCY', 'FCPS'] },
              topic: { type: "STRING" }
            },
            required: ['vignette', 'options', 'correctAnswer', 'explanation', 'optionRationales', 'urgencyLevel', 'category', 'topic']
          }
        }
      }
    });

    const parsed = JSON.parse(response.text);
    return parsed.map((q: any, idx: number) => {
      return {
        ...q,
        id: `ai-syn-${Date.now()}-${idx}`,
        type: 'MCQ'
      };
    }) as Question[];
  } catch (e) {
    console.error(e);
    return [];
  }
}
