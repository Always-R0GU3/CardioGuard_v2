const API_URL = process.env.EXPO_PUBLIC_URL!; // Replace with your API URL
const API_KEY = process.env.EXPO_PUBLIC_X_API_Key!; // Replace with your API key

const alertBody = {
  patient: {
    name: "John Doe",
    age: 58,
    user_name: "johndoe",
    device_name: "AD8232 + ESP32",
  },
  prediction: {
    condition: "Arrhythmia",
    severity: "High",
    confidence: 0.94,
    heart_rate: 112,
    rhythm_class: "A",
  },
  location: {
    lat: 9.319024,
    lng: 76.618835,
  },
  ecg_snapshot: [
    0.1, 0.2, 0.5, 1.2, 0.8, 0.1, -0.1, 0.0, 0.1, 0.2,
    0.5, 1.2, 0.8, 0.1, -0.1, 0.0, 0.1, 0.2, 0.5, 1.2,
    0.8, 0.1, -0.1, 0.0, 0.1, 0.2, 0.5, 1.2, 0.8, 0.1,
    -0.1, 0.0, 0.1, 0.2, 0.5, 1.2, 0.8, 0.1, -0.1, 0.0,
    0.1, 0.2, 0.5, 1.2, 0.8, 0.1, -0.1, 0.0, 0.1, 0.2,
  ],
  model_name: "CNN-BiLSTM",
};

export const simulateAlertDemo = async (): Promise<void> => {
  try {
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
    console.log("Alert sent successfully:", data);
  } catch (error) {
    console.error("Failed to send alert:", error);
  }
};
