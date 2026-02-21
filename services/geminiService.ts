
import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysis, StudentStats, PlantData, StudyPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function analyzeMindGarden(
  stats: StudentStats,
  plants: PlantData[]
): Promise<AIAnalysis> {
  const prompt = `
    Phân tích dữ liệu học sinh và dự đoán tương lai 14 ngày:
    - Chỉ số: ${JSON.stringify(stats)} (studyHours, sleepHours, moodScore)
    - Môn học & Điểm hiện tại: ${JSON.stringify(plants.map(p => ({
      name: p.subject,
      health: p.health,
      scores: p.scores.map(s => s.value),
      avgScore: p.scores.length ? p.scores.reduce((a,b)=>a+b.value,0)/p.scores.length : 'Chưa có điểm'
    })))}
    
    Yêu cầu quan trọng cho predictedGradeTrend:
    - Trả về mảng 14 con số (0-100) đại diện cho phong độ học tập dự kiến mỗi ngày trong 2 tuần tới.
    - Xu hướng phải dựa trên sự cân bằng giữa studyHours và sleepHours (Ví dụ: học nhiều nhưng ngủ ít -> điểm tăng lúc đầu nhưng giảm mạnh do burnout).
    - RadarData bao gồm 5 yếu tố: Học tập, Nghỉ ngơi, Tâm trạng, Nhất quán, Sức khỏe não.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "Bạn là MindGarden AI. Bạn chuyên nghiệp, thấu hiểu và phân tích dữ liệu cực kỳ chính xác. Luôn trả về JSON hợp lệ.",
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          predictedGradeTrend: { 
            type: Type.ARRAY, 
            items: { type: Type.NUMBER },
            description: "Mảng chính xác 14 giá trị dự đoán (0-100)"
          },
          burnoutRisk: { type: Type.NUMBER },
          confidenceScore: { type: Type.NUMBER },
          explanation: { type: Type.STRING },
          recoveryPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
          emotionalWeather: { 
            type: Type.STRING,
            description: "sunny, cloudy, stormy, windy"
          },
          radarData: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                factor: { type: Type.STRING },
                score: { type: Type.NUMBER }
              }
            }
          }
        },
        required: ["burnoutRisk", "explanation", "radarData", "emotionalWeather", "predictedGradeTrend"]
      }
    }
  });

  return JSON.parse(response.text.trim());
}

export async function generateStudyPlan(plants: PlantData[]): Promise<StudyPlan> {
  const prompt = `Lập kế hoạch học tập chi tiết, thực tế cho 4 tuần cho các môn: ${plants.map(p => p.subject).join(", ")}. Hãy đưa ra các đầu mục công việc cụ thể.`;
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction: "Bạn là chuyên gia tư vấn giáo dục. Trả về JSON StudyPlan (overview, weeks).",
      responseMimeType: "application/json"
    }
  });
  return JSON.parse(response.text.trim());
}
