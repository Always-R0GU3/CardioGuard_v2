import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  Dimensions,
  AppRegistry,
  ScrollView,
  Pressable
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Polyline, Line } from 'react-native-svg';
import { BleManager, Device } from 'react-native-ble-plx';
import { predictECG } from '../../utils/ml_model/inference';
import { getModel } from '../../utils/ml_model/modelLoader';
import { ECGBuffer, ECGSample } from './ecgBuffer';
import { simulateAlertDemo } from './handlealerts';

// ─── BLE Constants ────────────────────────────────────────────────
const DEVICE_NAME         = 'ECG_BLE';
const SERVICE_UUID        = '12345678-1234-1234-1234-1234567890ab';
const CHARACTERISTIC_UUID = 'abcd1234-5678-1234-5678-abcdef123456';

// ─── Globals (outside component, persists across renders) ─────────
const bleManager = new BleManager();
const ecgBuffer  = new ECGBuffer();
let   connectedDevice: Device | null = null;

// ─── Waveform Config ──────────────────────────────────────────────
const SCREEN_WIDTH    = Dimensions.get('window').width;
const WAVEFORM_HEIGHT = 180;
const DISPLAY_SAMPLES = 360; // 1 second of data at 360 Hz

// ─── Packet Parser ────────────────────────────────────────────────
function parsePacket(base64Value: string): { timestamp: number; values: number[] } | null {
  try {
    const binary    = atob(base64Value);
    const byteArray = Uint8Array.from(binary.split('').map(c => c.charCodeAt(0)));
    if (byteArray.length < 14) {
      console.warn(`[BLE] Short packet: ${byteArray.length} bytes`);
      return null;
    }
    const view      = new DataView(byteArray.buffer);
    const timestamp = view.getUint32(0, true);
    const values    = [
      view.getUint16(4,  true),
      view.getUint16(6,  true),
      view.getUint16(8,  true),
      view.getUint16(10, true),
      view.getUint16(12, true),
    ];
    return { timestamp, values };
  } catch (e) {
    console.error('[BLE] Parse error:', e);
    return null;
  }
}

// ─── ECG Waveform Component ───────────────────────────────────────
interface WaveformProps {
  samples: ECGSample[];
}

function ECGWaveform({ samples }: WaveformProps) {
  if (samples.length < 2) {
    return (
      <View style={styles.waveformContainer}>
        <Text style={styles.waveformPlaceholder}>Waiting for ECG data...</Text>
      </View>
    );
  }

  // Normalise raw ADC values to SVG coordinate space
  const values = samples.map(s => s.value);
  const min    = Math.min(...values);
  const max    = Math.max(...values);
  const range  = max - min || 1;

  const points = values.map((v, i) => {
    const x = (i / (values.length - 1)) * SCREEN_WIDTH;
    const y = WAVEFORM_HEIGHT - ((v - min) / range) * (WAVEFORM_HEIGHT - 20) - 10;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  // Grid lines
  const gridLines = [0.25, 0.5, 0.75].map(ratio => ({
    y: ratio * WAVEFORM_HEIGHT,
    x: ratio * SCREEN_WIDTH,
  }));

  return (
    <View style={styles.waveformContainer}>
      <Svg width={SCREEN_WIDTH} height={WAVEFORM_HEIGHT}>
        {/* Horizontal grid lines */}
        {gridLines.map((g, i) => (
          <Line
            key={`h${i}`}
            x1={0} y1={g.y}
            x2={SCREEN_WIDTH} y2={g.y}
            stroke="#1a3a5c" strokeWidth={1}
          />
        ))}
        {/* Vertical grid lines */}
        {gridLines.map((g, i) => (
          <Line
            key={`v${i}`}
            x1={g.x} y1={0}
            x2={g.x} y2={WAVEFORM_HEIGHT}
            stroke="#1a3a5c" strokeWidth={1}
          />
        ))}
        {/* ECG signal */}
        <Polyline
          points={points}
          fill="none"
          stroke="#00ff88"
          strokeWidth={1.5}
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

// ─── Main Screen Component ────────────────────────────────────────
type BLEStatus = 'disconnected' | 'scanning' | 'connecting' | 'connected';

export default function HomeScreen() {
  const [bleStatus,    setBleStatus]    = useState<BLEStatus>('disconnected');
  const [waveformData, setWaveformData] = useState<ECGSample[]>([]);
  const [recordingMs,  setRecordingMs]  = useState(0);
  const recordingRef = useRef(0);

  const [classification, setClassification] = useState<string>('Waiting...');
  const [confidence,     setConfidence]     = useState<number>(0);


  // ── ML init on mount ──
  useEffect(() => {
    async function initML() {
      try {
        console.log('[ML] Loading model...');
        await getModel();
        console.log('[ML] Model loaded ✅');

        ecgBuffer.setOnMLWindow(async (window: number[]) => {
          try {
            const result = await predictECG(window);
             // ── ADD THESE TWO LINES ──
              setClassification(result.className);
              setConfidence(result.confidence);
              // ────────────────────────

            console.log('─────────────────────────────────────');
            console.log(`[ML] Class     : ${result.className}`);
            console.log(`[ML] Confidence: ${(result.confidence * 100).toFixed(1)}%`);
            console.log(`[ML] All probs : ${result.allProbabilities.map(p => (p * 100).toFixed(1) + '%').join(' | ')}`);
            console.log('─────────────────────────────────────');
          } catch (err) {
            console.error('[ML] Inference error:', err);
          }
        });
      } catch (err) {
        console.error('[ML] Model load error:', err);
      }
    }
    initML();
  }, []);

  // ── Sample callback: update waveform display ──
  useEffect(() => {
    ecgBuffer.setOnSample((sample: ECGSample) => {
      recordingRef.current += 1000 / 360; // accumulate ms
      setRecordingMs(Math.floor(recordingRef.current));
      // Pull latest DISPLAY_SAMPLES from buffer for rendering
      setWaveformData(ecgBuffer.getLatestSamples(DISPLAY_SAMPLES));
    });
  }, []);

  // ── BLE Handlers ──
  const startBLEScan = useCallback(() => {
    setBleStatus('scanning');
    console.log('[BLE] Scanning for:', DEVICE_NAME);

    bleManager.startDeviceScan(null, { allowDuplicates: false }, (error, device) => {
      if (error) {
        console.error('[BLE] Scan error:', error.message);
        setBleStatus('disconnected');
        return;
      }
      if (!device || device.name !== DEVICE_NAME) return;

      console.log(`[BLE] Found: ${device.name} (${device.id})`);
      bleManager.stopDeviceScan();
      connectToDevice(device);
    });

    setTimeout(() => {
      bleManager.stopDeviceScan();
      if (bleStatus === 'scanning') {
        console.warn('[BLE] Scan timeout.');
        setBleStatus('disconnected');
      }
    }, 15000);
  }, [bleStatus]);

  async function connectToDevice(device: Device) {
    try {
      setBleStatus('connecting');
      console.log('[BLE] Connecting...');
      const connected = await device.connect({ autoConnect: false });
      connectedDevice = connected;
      console.log('[BLE] Connected ✅');

      await connected.discoverAllServicesAndCharacteristics();
      console.log('[BLE] Services discovered ✅');
      setBleStatus('connected');

      bleManager.onDeviceDisconnected(connected.id, (err, disc) => {
        console.warn(`[BLE] Disconnected from ${disc?.name ?? 'device'}`);
        connectedDevice = null;
        setBleStatus('disconnected');
      });

      connected.monitorCharacteristicForService(
        SERVICE_UUID,
        CHARACTERISTIC_UUID,
        (error, characteristic) => {
          if (error) { console.error('[BLE] Notify error:', error.message); return; }
          if (!characteristic?.value) return;

          const parsed = parsePacket(characteristic.value);
          if (!parsed) return;

          console.log(`[BLE] ts=${parsed.timestamp} | values=[${parsed.values.join(', ')}]`);
          ecgBuffer.pushPacket(parsed.timestamp, parsed.values);
        }
      );

      console.log('[BLE] Subscribed to ECG notifications ✅');
    } catch (err: any) {
      console.error('[BLE] Connection failed:', err.message);
      setBleStatus('disconnected');
    }
  }

  // ── Button label helper ──
  const buttonLabel = () => {
    switch (bleStatus) {
      case 'scanning':    return 'Scanning...';
      case 'connecting':  return 'Connecting...';
      case 'connected':   return 'Connected ✅';
      default:            return 'Connect to ECG_BLE';
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0a0f1e" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>

      {/* ── Status Badge ── */}
      <View style={styles.statusBadge}>
        <Text style={styles.statusHeart}>❤️</Text>
        <Text style={styles.statusText}>{classification}</Text>
      </View>

      {/* ── ECG Waveform Card ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Real ECG Data 360 Hz</Text>
        <Text style={styles.cardSubLabel}>{recordingMs} ms recording</Text>
        <ECGWaveform samples={waveformData} />
      </View>

      {/* ── Heart Rate Card ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Heart Rate</Text>
        <Text style={styles.heartRateValue}>80</Text>
        <Text style={styles.heartRateUnit}>bpm</Text>
      </View>

      {/* ── Classification Card ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Last Classification</Text>
        <Text style={styles.classificationText}>{classification}</Text>
        <Text style={styles.cardSubLabel}>{(confidence * 100).toFixed(1)}% confidence</Text>
      </View>

      {/* ── BLE Card ── */}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>BLE Device</Text>
        <Text style={styles.bleStatusText}>
          {bleStatus === 'connected' ? '🔵 Connected to ECG_BLE' : '✖  Not connected'}
        </Text>
        <Text style={styles.cardSubLabel}>Real ECG Data 360 Hz</Text>

        <TouchableOpacity
          style={[
            styles.connectButton,
            bleStatus === 'connected' && styles.connectButtonDisabled,
          ]}
          onPress={startBLEScan}
          disabled={bleStatus === 'scanning' || bleStatus === 'connecting' || bleStatus === 'connected'}
          activeOpacity={0.8}
        >
          <Text style={styles.connectButtonText}>{buttonLabel()}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Pressable
          onPress={simulateAlertDemo}
        >
          <Text style={styles.connectButton}>Simulate Alert Demo</Text>
        </Pressable>
      </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0f1e',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },

  // Status badge (top green pill)
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#d4f5e2',
    borderRadius: 30,
    paddingVertical: 10,
    paddingHorizontal: 20,
    alignSelf: 'stretch',
    gap: 10,
  },
  statusHeart: { fontSize: 18 },
  statusText:  { fontSize: 16, fontWeight: '700', color: '#1a7a4a' },

  // Generic dark card
  card: {
    backgroundColor: '#0f1b2d',
    borderRadius: 16,
    padding: 16,
  },
  cardLabel:    { color: '#8899aa', fontSize: 13, marginBottom: 4 },
  cardSubLabel: { color: '#556677', fontSize: 12, marginBottom: 8 },

  // Waveform
  waveformContainer: {
    height: WAVEFORM_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#06101e',
    borderRadius: 8,
    overflow: 'hidden',
    marginTop: 4,
  },
  waveformPlaceholder: { color: '#445566', fontSize: 13 },

  // Heart rate
  heartRateValue: { color: '#ffffff', fontSize: 52, fontWeight: '800', lineHeight: 58 },
  heartRateUnit:  { color: '#8899aa', fontSize: 14 },

  // Classification
  classificationText: { color: '#ffffff', fontSize: 18, fontWeight: '500', marginTop: 4 },

  // BLE status
  bleStatusText: { color: '#ffffff', fontSize: 15, marginVertical: 4 },

  // Connect button
  connectButton: {
    backgroundColor: '#00e676',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
  },
  connectButtonDisabled: {
    backgroundColor: '#1a4a2e',
  },
  connectButtonText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: '700',
  },
});

AppRegistry.registerComponent('main', () => HomeScreen);
