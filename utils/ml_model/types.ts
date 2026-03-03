export type ECGClassName =
  | 'Normal'
  | 'Supraventricular'
  | 'Ventricular'
  | 'Fusion'
  | 'Unknown';

export interface PredictionResult {
  classIndex: number;
  className: ECGClassName;
  confidence: number;           // 0.0 – 1.0
  allProbabilities: number[];   // length 5
}
