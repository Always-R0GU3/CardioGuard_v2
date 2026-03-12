// heartRateCalculator.ts

const SAMPLING_RATE      = 360;
const REFRACTORY_SAMPLES = Math.round(0.2  * SAMPLING_RATE); // 72 samples = 200 ms min gap between peaks
const MIN_RR_SAMPLES     = Math.round(0.3  * SAMPLING_RATE); // 108 samples → ~200 BPM max
const MAX_RR_SAMPLES     = Math.round(2.0  * SAMPLING_RATE); // 720 samples → ~30 BPM min
const THRESHOLD_WINDOW   = 2 * SAMPLING_RATE;                // 720-sample rolling window for adaptive threshold
const RR_HISTORY_SIZE    = 5;                                 // average last 5 RR intervals for stable BPM

export type HeartRateCallback = (bpm: number) => void;

export class HeartRateCalculator {
  private rollingWindow: number[]  = [];
  private rrIntervals:   number[]  = [];
  private samplesSinceLastPeak     = 0;
  private onHeartRate: HeartRateCallback | null = null;

  setOnHeartRate(cb: HeartRateCallback) {
    this.onHeartRate = cb;
  }

  push(value: number): void {
    // 1. Maintain rolling window for adaptive threshold
    this.rollingWindow.push(value);
    if (this.rollingWindow.length > THRESHOLD_WINDOW) {
      this.rollingWindow.shift();
    }

    this.samplesSinceLastPeak++;

    // 2. Enforce refractory period — no detection within 200 ms of last peak
    if (this.samplesSinceLastPeak < REFRACTORY_SAMPLES) return;

    const n = this.rollingWindow.length;
    if (n < 3) return;

    // 3. Adaptive threshold: mean + 60% of (max - mean) over rolling window
    const max  = Math.max(...this.rollingWindow);
    const mean = this.rollingWindow.reduce((a, b) => a + b, 0) / n;
    const threshold = mean + 0.6 * (max - mean);

    // 4. Detect local maximum: prev sample is a peak if it's above threshold
    //    and greater than both its neighbors
    const curr  = this.rollingWindow[n - 1];
    const prev1 = this.rollingWindow[n - 2]; // candidate peak
    const prev2 = this.rollingWindow[n - 3];

    const isPeak = prev1 > threshold && prev1 > prev2 && prev1 > curr;

    if (isPeak) {
      const rrSamples = this.samplesSinceLastPeak;
      this.samplesSinceLastPeak = 0; // reset counter

      // 5. Validate RR interval is physiologically plausible
      if (rrSamples >= MIN_RR_SAMPLES && rrSamples <= MAX_RR_SAMPLES) {
        const rrMs = (rrSamples / SAMPLING_RATE) * 1000;

        this.rrIntervals.push(rrMs);
        if (this.rrIntervals.length > RR_HISTORY_SIZE) {
          this.rrIntervals.shift();
        }

        // 6. Need at least 2 RR intervals before emitting BPM
        if (this.rrIntervals.length >= 2) {
          const avgRR = this.rrIntervals.reduce((a, b) => a + b, 0) / this.rrIntervals.length;
          const bpm   = Math.round(60_000 / avgRR);
          this.onHeartRate?.(bpm);
        }
      }
    }
  }

  reset(): void {
    this.rollingWindow       = [];
    this.rrIntervals         = [];
    this.samplesSinceLastPeak = 0;
  }
}
