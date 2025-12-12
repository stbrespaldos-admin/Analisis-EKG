export interface ECGMeasurement {
  heartRate: number; // bpm
  prInterval: number; // ms
  qrsDuration: number; // ms
  qtInterval: number; // ms
  qtcInterval: number; // ms
  axis: number; // degrees
}

export interface ECGFinding {
  category: 'Rhythm' | 'Conduction' | 'Repolarization' | 'Other';
  description: string;
  severity: 'normal' | 'warning' | 'critical';
}

export interface ECGAnalysisResult {
  id: string; // Unique identifier for history
  timestamp: number; // Date of analysis
  measurements: ECGMeasurement;
  findings: ECGFinding[];
  interpretation: string;
  confidenceScore: number;
  simulatedDigitalSignal: { time: number; voltage: number }[]; // For visualization
}

export enum AppState {
  UPLOAD = 'UPLOAD',
  ANALYZING = 'ANALYZING',
  RESULTS = 'RESULTS',
  ERROR = 'ERROR'
}

export interface PatientContext {
  age?: number;
  sex?: 'male' | 'female';
  symptoms?: string;
}