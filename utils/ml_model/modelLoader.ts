// src/ml/modelLoader.ts
import { loadTensorflowModel, TensorflowModel } from 'react-native-fast-tflite';

let _model: TensorflowModel | null = null;

export async function getModel(): Promise<TensorflowModel> {
  if (_model) return _model;

  console.log('[ECGModel] Loading TFLite model...');

  // ✅ Adjust this path to be correct relative to THIS file's location.
  // If modelLoader.ts is at src/ml/modelLoader.ts and the model is at
  // assets/ml_model/ecg_model_reactnative.tflite, the path is:
  _model = await loadTensorflowModel(
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require('../../assets/ml_model/ecg_model_reactnative.tflite')
  );

  console.log('[ECGModel] Model loaded successfully.');
  console.log('[ECGModel] Inputs:', _model.inputs);
  console.log('[ECGModel] Outputs:', _model.outputs);
  return _model;
}
