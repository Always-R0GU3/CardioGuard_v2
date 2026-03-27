// src/ml/scaler.ts
import scalerParams from '../../assets/ml_model/scaler.json';
// scaler_params.json should look like:
// { "mean_": [0.12, 0.34, ...], "scale_": [0.56, 0.78, ...] }
// Both arrays must have exactly 187 elements.
// Export from Python with:
//   import json
//   params = {"mean_": scaler.mean_.tolist(), "scale_": scaler.scale_.tolist()}
//   with open("scaler_params.json", "w") as f: json.dump(params, f)

const MEAN: number[] = scalerParams.mean_;
const SCALE: number[] = scalerParams.scale_;

/**
 * Applies StandardScaler normalization: z = (x - mean) / scale
 * Returns a Float32Array of length 187, ready for TFLite input.
 */
export function applyScaler(rawSignal: number[]): Float32Array {
  if (rawSignal.length !== 187) {
    throw new Error(
      `[Scaler] Expected input length 187, got ${rawSignal.length}`
    );
  }

  const scaled = new Float32Array(187);
  for (let i = 0; i < 187; i++) {
    scaled[i] = (rawSignal[i] - MEAN[i]) / SCALE[i];
  }
  return scaled;
}
