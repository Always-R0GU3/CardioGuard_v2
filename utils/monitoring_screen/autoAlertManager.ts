// utils/monitoring_screen/autoAlertManager.ts
import { simulateAlertDemo } from './handlealerts';

export interface AlertFiredInfo {
  rhythmClass: string;
  severity:    'High' | 'Medium' | 'Low';
  confidence:  number;
  heartRate:   number;
}

// ~0.52s per window (187 samples / 360 Hz)
const THRESHOLDS = {
  CRITICAL: 10,  // V or F → ~5 seconds
  WARNING:  58,  // S     → ~30 seconds
};

const MAX_SNAPSHOT_WINDOWS = 6;       // 6 × 187 = 1122 samples ≈ 3s of ECG
const ALERT_COOLDOWN_MS    = 60_000;  // don't re-fire for 60s after an alert

const CRITICAL_CLASSES = new Set(['Ventricular', 'Fusion']);
const WARNING_CLASSES  = new Set(['Supraventricular']);

type EpisodeGroup = 'CRITICAL' | 'WARNING' | null;

function getGroup(className: string): EpisodeGroup {
  if (CRITICAL_CLASSES.has(className)) return 'CRITICAL';
  if (WARNING_CLASSES.has(className))  return 'WARNING';
  return null;
}

class AutoAlertManager {
  private windowCounter  = 0;
  private episodeGroup: EpisodeGroup = null;
  private lastClassName  = '';
  private episodeBuffer: number[][] = [];   // stores scaled windows
  private lastAlertTime  = 0;
  private isFiring       = false;
  private onAlertFired: ((info: AlertFiredInfo) => void) | null = null;

  feed(
    className:   string,
    scaledWindow: number[],
    confidence:  number,
    heartRate:   number,
    user:        any,
  ): void {
    const group = getGroup(className);

    // Normal / Unknown → hard reset
    if (!group) {
      this.reset();
      return;
    }

    // Group changed mid-episode (e.g. CRITICAL → WARNING) → reset
    if (this.episodeGroup !== null && this.episodeGroup !== group) {
      this.reset();
    }

    // V ↔ F switches are fine — same CRITICAL group, keep counting
    this.episodeGroup = group;
    this.lastClassName = className;
    this.windowCounter++;

    // Rolling snapshot buffer
    this.episodeBuffer.push(scaledWindow);
    if (this.episodeBuffer.length > MAX_SNAPSHOT_WINDOWS) {
      this.episodeBuffer.shift();
    }

    const threshold  = THRESHOLDS[group];
    const cooldownOk = (Date.now() - this.lastAlertTime) > ALERT_COOLDOWN_MS;

    if (this.windowCounter >= threshold && cooldownOk && !this.isFiring) {
      this.isFiring     = true;
      this.lastAlertTime = Date.now();

      const ecgSnapshot = this.episodeBuffer.flat();
      const severity    = group === 'CRITICAL' ? 'High' : 'Medium';

      console.log(`[AutoAlert] 🚨 Threshold reached — ${className} × ${this.windowCounter} windows`);

      const firedInfo: AlertFiredInfo = { rhythmClass: this.lastClassName, severity, confidence, heartRate };
      this.onAlertFired?.(firedInfo);

      simulateAlertDemo(user, {
        ecgSnapshot,
        rhythmClass: this.lastClassName,
        confidence,
        heartRate,
        severity,
      }).finally(() => {
        this.isFiring = false;
        this.reset();
      });
    }
  }

  private reset(): void {
    this.windowCounter = 0;
    this.episodeGroup  = null;
    this.lastClassName = '';
    this.episodeBuffer = [];
  }

  setOnAlertFired(cb: (info: AlertFiredInfo) => void) {
    this.onAlertFired = cb;
  }
}

// Singleton — same pattern as ecgBuffer and hrCalculator
export const autoAlertManager = new AutoAlertManager();

