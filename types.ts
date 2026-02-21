
export enum PlantHealth {
  HEALTHY = 'HEALTHY',
  BLOOMING = 'BLOOMING',
  WILTING = 'WILTING',
  DORMANT = 'DORMANT'
}

export enum PlantType {
  FLOWER = 'Flower',
  CACTUS = 'Cactus',
  VINE = 'Vine',
  TREE = 'Tree',
  MUSHROOM = 'Mushroom',
  BAMBOO = 'Bamboo'
}

export interface ScoreRecord {
  value: number;
  date: string;
  note: string;
}

export interface PlantConfig {
  targetDifficulty: number;
  studyFrequency: number;
  plantType: PlantType;
}

export interface PlantData {
  id: string;
  subject: string;
  health: number; // 0-100
  growthLevel: number;
  config: PlantConfig;
  scores: ScoreRecord[];
  streak: number;
}

export interface StudentStats {
  studyHours: number;
  sleepHours: number;
  moodScore: number;
  restMinutes: number;
}

export interface AIAnalysis {
  predictedGradeTrend: number[];
  burnoutRisk: number;
  confidenceScore: number;
  explanation: string;
  recoveryPlan: string[];
  emotionalWeather: 'sunny' | 'cloudy' | 'stormy' | 'windy';
  radarData: { factor: string; score: number }[];
}

export interface StudyPlan {
  overview: string;
  weeks: {
    week: number;
    theme: string;
    tasks: string[];
  }[];
}
