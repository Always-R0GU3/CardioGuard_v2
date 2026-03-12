// src/ml/inference.ts
import { getModel } from './modelLoader';
import { applyScaler } from './scaler';
import metadata from '../../assets/ml_model/metadata.json';
import { PredictionResult, ECGClassName } from './types';

const CLASS_NAMES = metadata.class_names as Record<string, ECGClassName>;
// { "0": "Normal", "1": "Supraventricular", "2": "Ventricular",
//   "3": "Fusion", "4": "Unknown" }

/**
 * Full pipeline: raw ECG signal → prediction
 * Input:  number[] of length 187 (raw amplitude values)
 * Output: PredictionResult with class + confidence
 */
export async function predictECG(rawSignal: number[]): Promise<PredictionResult> {
  const model = await getModel();

  // 1. Normalize using StandardScaler → returns Float32Array(187)
  // const scaledInput: Float32Array = applyScaler(rawSignal);

  const scaledRaw = applyScaler(rawSignal);
  const scaledInput = new Float32Array(scaledRaw); // always a fresh, zero-offset copy

  // 2. react-native-fast-tflite expects ArrayBuffer inputs.
  //    Model input shape is (1, 187, 1) but we pass the flat Float32Array(187).
  //    The library reads the shape from .tflite metadata internally.
  const outputs = await model.run([scaledInput]);

  // 3. Output is a Float32Array of 5 softmax probabilities
  const probabilities = Array.from(outputs[0] as Float32Array);

  if (probabilities.length !== 5) {
    throw new Error(
      `[ECGModel] Unexpected output length: ${probabilities.length}. Expected 5.`
    );
  }

  // 4. Argmax → pick the class with highest probability
  const classIndex = probabilities.reduce(
    (maxIdx, val, idx, arr) => (val > arr[maxIdx] ? idx : maxIdx),
    0
  );

  return {
    classIndex,
    className: CLASS_NAMES[String(classIndex)],
    confidence: probabilities[classIndex],
    allProbabilities: probabilities,
  };
}
