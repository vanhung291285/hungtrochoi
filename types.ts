
export interface PlayerImage {
  id: string;
  url: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[]; // Array of 4 strings
  correctIndex: number; // 0-3
}

export interface LeaderboardEntry extends PlayerImage {
  score: number;
  timestamp: number;
}

export enum GameState {
  IDLE = 'IDLE',
  SPINNING = 'SPINNING',
  STOPPING = 'STOPPING',
  RESULT = 'RESULT',
}

// Added ClassData interface to resolve error in AdminPanel.tsx where it's imported but not defined here
export interface ClassData {
  id: string;
  name: string;
  studentsRaw: string;
  questionsRaw: string;
  answersRaw: string;
}
