
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisReport } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const analyzeAudio = async (file: File): Promise<AnalysisReport> => {
  const modelId = "gemini-2.5-flash";

  const base64Data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });

  const prompt = `
    Ti si World-Class Audio Mixing Inženjer. Tvoj zadatak je da preslušaš ovaj audio fajl (vokalni stem) i detektuješ specifične probleme.

    Analiziraj fajl tražeći SLEDEĆE PROBLEME (Strictly use these keys):
    1. Boomy (80–150 Hz)
    2. Muddy (150–300 Hz)
    3. Boxy (250–500 Hz)
    4. Honky (500–1.2 kHz)
    5. Nasal (800 Hz–1.5 kHz)
    6. Harsh (2–5 kHz)
    7. Sibilant (5–8 kHz)
    8. Airy (10+ kHz)
    9. Plosive (Sub bass pops)
    10. Thin (Lack of body)
    11. Overcompressed (No dynamics)
    12. Undercompressed (Inconsistent levels)
    13. Room (Bad reverb/acoustics)
    14. Clicks (Mouth noise/artifacts)

    Jezik odgovora: SRPSKI.
    Stručni termini: Zadrži engleske nazive (EQ, Compressor, Threshold, Ratio, Q-Factor).

    Generiši JSON odgovor. Ključno je polje 'issues' koje mora biti niz objekata.
    Za svaki detektovani problem, moraš navesti:
    - name: Jedan od gore navedenih naziva (npr. "Muddy").
    - description: Kratak opis šta se čuje.
    - solution: KONKRETNO REŠENJE. Napiši tačne postavke. 
      Primer za EQ: "Wide Cut -3dB na 250Hz (Q=1.0)". 
      Primer za Kompresiju: "Brzi Attack (10ms), Ratio 4:1, 3dB redukcije".
      Primer za De-esser: "Threshold -20dB na 7kHz".

    Ostala polja:
    1. 'fileName': Ime fajla.
    2. 'duration': Trajanje.
    3. 'detectedKey': Tonalitet.
    4. 'summary': Profesionalni rezime miksa.
    5. 'mixScore': Ocena kvaliteta od 0 do 100 (gde je 100 savršen miks).
    6. 'mixGrade': Slovna ocena ('S', 'A', 'B', 'C', 'D', 'F') na osnovu skora.
    7. 'lufs': Procenjeni Integrated LUFS.
    8. 'truePeak': Procenjeni True Peak u dB.
    9. 'stereoWidth': 0-150%.
    10. 'correlation': -1 do 1.
    11. 'dynamicRange': LU.
    12. 'transientScore': 0-100.
    13. 'tonalBalance': (low, lowMid, highMid, high) 0-100.
    14. 'frequencyData': Niz 20 tačaka (freq, amp, isProblematic).
  `;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type || "audio/mp3",
              data: base64Data
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            fileName: { type: Type.STRING },
            duration: { type: Type.STRING },
            detectedKey: { type: Type.STRING },
            summary: { type: Type.STRING },
            mixScore: { type: Type.NUMBER },
            mixGrade: { type: Type.STRING, enum: ['S', 'A', 'B', 'C', 'D', 'F'] },
            issues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  solution: { type: Type.STRING }
                }
              }
            },
            recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            lufs: { type: Type.NUMBER },
            truePeak: { type: Type.NUMBER },
            stereoWidth: { type: Type.NUMBER },
            correlation: { type: Type.NUMBER },
            dynamicRange: { type: Type.NUMBER },
            transientScore: { type: Type.NUMBER },
            tonalBalance: {
              type: Type.OBJECT,
              properties: {
                low: { type: Type.NUMBER },
                lowMid: { type: Type.NUMBER },
                highMid: { type: Type.NUMBER },
                high: { type: Type.NUMBER },
              }
            },
            frequencyData: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  frequency: { type: Type.STRING },
                  amplitude: { type: Type.NUMBER },
                  isProblematic: { type: Type.BOOLEAN }
                }
              }
            }
          }
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AnalysisReport;
    }
    throw new Error("Analysis engine returned no data.");
  } catch (error) {
    console.error("Analysis failed:", error);
    throw new Error("Error during signal processing. Please check file format.");
  }
};
