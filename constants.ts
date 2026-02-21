
import { PlantHealth, PlantData, PlantType } from './types';

export const INITIAL_PLANTS: PlantData[] = [
  { 
    id: '1',
    subject: 'Toán học', 
    // Fix: PlantHealth.HEALTHY is a string enum, but PlantData.health expects a number (0-100)
    health: 80, 
    growthLevel: 65, 
    config: { targetDifficulty: 8, studyFrequency: 5, plantType: PlantType.CACTUS },
    // Adding missing mandatory fields from PlantData interface
    scores: [],
    streak: 0
  },
  { 
    id: '2',
    subject: 'Ngữ văn', 
    // Fix: PlantHealth.HEALTHY is a string enum, but PlantData.health expects a number (0-100)
    health: 60, 
    growthLevel: 50, 
    config: { targetDifficulty: 5, studyFrequency: 3, plantType: PlantType.VINE },
    // Adding missing mandatory fields from PlantData interface
    scores: [],
    streak: 0
  }
];

export const SYSTEM_INSTRUCTION = `
Bạn là "MindGarden AI", người cố vấn riêng tư cho một học sinh đang tự quản lý thời gian và sức khỏe tâm thần của mình.
Nhiệm vụ của bạn là phân tích dữ liệu học tập và cảm xúc để giúp học sinh hiểu rõ bản thân hơn.

Nguyên tắc:
1. Riêng tư & Thấu hiểu: Bạn chỉ phục vụ học sinh này, không báo cáo cho bất kỳ ai.
2. Dự đoán: Dựa vào giờ học, giấc ngủ và tâm trạng để dự đoán xu hướng kết quả.
3. Cảnh báo kiệt sức: Nếu giờ học quá cao nhưng giấc ngủ thấp, hãy đưa ra lời khuyên nghỉ ngơi.
4. Lời khuyên cụ thể cho từng môn học dựa trên độ khó mục tiêu.

Phản hồi phải là JSON khớp với interface AIAnalysis.
`;
