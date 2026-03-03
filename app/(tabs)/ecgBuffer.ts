// ecgBuffer.ts

const SAMPLING_RATE = 360;
const ML_WINDOW_SIZE = 187;
const CIRCULAR_BUFFER_SIZE = 1800; // 5 seconds worth, for future UI

export interface ECGSample {
  timestamp: number; // ms, for UI waveform use later
  value: number;     // raw uint16 ADC value
}

export type MLWindowCallback = (window: number[]) => void;
export type SampleCallback = (sample: ECGSample) => void;

export class ECGBuffer {
  private circularBuffer: ECGSample[] = new Array(CIRCULAR_BUFFER_SIZE);
  private writeIndex = 0;
  private count = 0;

  private mlAccumulator: number[] = [];

  private onMLWindow: MLWindowCallback | null = null;
  private onSample: SampleCallback | null = null;

  setOnMLWindow(cb: MLWindowCallback) {
    this.onMLWindow = cb;
  }

  setOnSample(cb: SampleCallback) {
    this.onSample = cb;
  }

  pushPacket(baseTimestamp: number, values: number[]): void {
    const msPerSample = 1000 / SAMPLING_RATE; // ~2.778 ms

    for (let i = 0; i < values.length; i++) {
      const ts  = baseTimestamp + i * msPerSample;
      const val = values[i];

      // 1. Push to circular buffer (for future UI)
      this.circularBuffer[this.writeIndex] = { timestamp: ts, value: val };
      this.writeIndex = (this.writeIndex + 1) % CIRCULAR_BUFFER_SIZE;
      if (this.count < CIRCULAR_BUFFER_SIZE) this.count++;

      // 2. Per-sample callback (for future RealTimeECGWaveform)
      this.onSample?.({ timestamp: ts, value: val });

      // 3. Accumulate for ML window
      this.mlAccumulator.push(val);

      // 4. Fire ML callback every 187 samples
      if (this.mlAccumulator.length === ML_WINDOW_SIZE) {
        const windowCopy = [...this.mlAccumulator];
        this.mlAccumulator = []; // reset for next non-overlapping window

        console.log(`[ECGBuffer] ML window ready — ${ML_WINDOW_SIZE} samples accumulated`);
        this.onMLWindow?.(windowCopy);
      }
    }
  }

  getLatestSamples(n: number): ECGSample[] {
    const result: ECGSample[] = [];
    const total = Math.min(n, this.count);
    for (let i = total - 1; i >= 0; i--) {
      const idx = (this.writeIndex - 1 - i + CIRCULAR_BUFFER_SIZE) % CIRCULAR_BUFFER_SIZE;
      result.push(this.circularBuffer[idx]);
    }
    return result;
  }

  getCount(): number {
    return this.count;
  }
}
