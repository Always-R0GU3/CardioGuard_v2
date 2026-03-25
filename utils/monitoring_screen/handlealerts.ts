import * as Location from 'expo-location';

const API_URL = process.env.EXPO_PUBLIC_URL!;
const API_KEY = process.env.EXPO_PUBLIC_X_API_Key!;

interface AlertConfig {
  ecgSnapshot: number[];
  rhythmClass: string;
  confidence:  number;
  heartRate:   number;
  severity:    'High' | 'Medium' | 'Low';
}

export const simulateAlertDemo = async (userData?: any, alertConfig?: AlertConfig): Promise<void> => {
  try {
    // ── 1. Get current location (silent — permission already granted on screen mount) ──
    let lat = 0;
    let lng = 0;

    const { status } = await Location.getForegroundPermissionsAsync(); // check, don't prompt
    if (status === 'granted') {
      const loc = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      lat = loc.coords.latitude;
      lng = loc.coords.longitude;
      console.log(`[Alert] Location acquired: ${lat}, ${lng}`);
    } else {
      console.warn('[Alert] Location permission not granted — sending with (0,0)');
    }

    // ── 2. Build body with live location ──
    const alertBody = {
      patient: {
        name: userData?.fullName || "John Doe",
        age: userData?.age || 58,
        user_name: userData?.email || "johndoe@demo.com",
        device_name: "AD8232 + ESP32",
      },
      prediction: {
        condition: "Arrhythmia",
        severity:    alertConfig?.severity    ?? "High",
        confidence:  alertConfig?.confidence  ?? 0.94,
        heart_rate:  alertConfig?.heartRate   ?? 112,
        rhythm_class: alertConfig?.rhythmClass ?? "A",
      },
      location: {
        lat,   // ← real coords
        lng,
      },
      ecg_snapshot: alertConfig?.ecgSnapshot ?? [
        0.1, 0.2, 0.5, 1.2, 0.8, 0.1, -0.1, 0.0, 0.1, 0.2,
        0.5, 1.2, 0.8, 0.1, -0.1, 0.0, 0.1, 0.2, 0.5, 1.2,
        0.8, 0.1, -0.1, 0.0, 0.1, 0.2, 0.5, 1.2, 0.8, 0.1,
        -0.1, 0.0, 0.1, 0.2, 0.5, 1.2, 0.8, 0.1, -0.1, 0.0,
        0.1, 0.2, 0.5, 1.2, 0.8, 0.1, -0.1, 0.0, 0.1, 0.2,
      ],
      model_name: "CNN-BiLSTM",
    };

    // ── 3. Fire the API ──
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-API-Key": API_KEY,
      },
      body: JSON.stringify(alertBody),
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    console.log('[Alert] Sent successfully:', data);
  } catch (error) {
    console.error('[Alert] Failed to send:', error);
  }
};
