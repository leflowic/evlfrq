
export enum UserRole {
  ADMIN = 'ADMIN',
  PRODUCER = 'PRODUCER',
}

export interface AccessControl {
  hasAccess: boolean;
  accessType?: '30_DAYS' | 'LIFETIME';
  expiresAt?: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  access: AccessControl;
}

export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
}

// Settings Types
export interface AudioSettings {
  fftSize: 2048 | 4096 | 8192;
  refreshSpeed: 'fast' | 'medium' | 'slow';
  scale: 'log' | 'linear';
  windowing: 'Hann' | 'Blackman' | 'Rectangular';
  lufsStandard: 'EBU R128' | 'ITU-R BS.1770';
}

export interface DisplaySettings {
  theme: 'dark' | 'light';
  spectrumTheme: 'color' | 'heatmap' | 'classic';
  showGrid: boolean;
  defaultView: 'mono' | 'stereo';
}

export interface IssueItem {
  name: string;        // e.g. "Muddy"
  description: string; // e.g. "Previše energije na 250Hz"
  solution: string;    // e.g. "EQ Cut 250Hz -3dB, Q=1.0"
}

export interface AnalysisReport {
  fileName: string;
  duration: string;
  detectedKey: string;
  summary: string;
  mixScore: number; // 0-100
  mixGrade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
  issues: IssueItem[]; 
  recommendations: string[];
  // DSP Specific Metrics
  lufs: number;
  truePeak: number;
  stereoWidth: number; // 0-100
  correlation: number; // -1 to 1
  dynamicRange: number;
  transientScore: number; // 0-100 (Punch)
  tonalBalance: {
    low: number;
    lowMid: number;
    highMid: number;
    high: number;
  };
  frequencyData: {
    frequency: string;
    amplitude: number;
    isProblematic: boolean;
  }[];
}
