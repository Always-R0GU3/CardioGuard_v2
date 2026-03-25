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
  Pressable,
  PermissionsAndroid,
  Platform,
  ActivityIndicator,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Polyline, Line } from 'react-native-svg';
import { BleManager, Device } from 'react-native-ble-plx';
import { predictECG } from '../../utils/ml_model/inference';
import { getModel } from '../../utils/ml_model/modelLoader';
import { ECGBuffer, ECGSample } from '../../utils/monitoring_screen/ecgBuffer';
import { simulateAlertDemo } from '../../utils/monitoring_screen/handlealerts';
import { HeartRateCalculator } from '../../utils/monitoring_screen/heartRateCalculator';
import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useAppSelector } from '@/store/hooks';
import { autoAlertManager } from '../../utils/monitoring_screen/autoAlertManager';
import { applyScaler }       from '../../utils/ml_model/scaler';
import { AlertFiredInfo } from '../../utils/monitoring_screen/autoAlertManager';

// ─── BLE Constants ────────────────────────────────────────────────
const DEVICE_NAME         = 'ECG_BLE';
const SERVICE_UUID        = '12345678-1234-1234-1234-1234567890ab';
const CHARACTERISTIC_UUID = 'abcd1234-5678-1234-5678-abcdef123456';

// ─── Globals (outside component, persists across renders) ─────────
const bleManager = new BleManager();
const ecgBuffer  = new ECGBuffer();
const hrCalculator = new HeartRateCalculator();
let connectedDevice: Device | null = null;

// ─── Waveform Config ──────────────────────────────────────────────
const SCREEN_WIDTH    = Dimensions.get('window').width;
const WAVEFORM_HEIGHT = 180;
const DISPLAY_SAMPLES = 360; // 1 second of data at 360 Hz

// ─── Status Bar Styling ────────────────────────────────────────────────
function FocusAwareStatusBar(props: React.ComponentProps<typeof StatusBar>) {
  const isFocused = useIsFocused();

  if (!isFocused) return null;
  return <StatusBar {...props} />;
}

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
      <View className="h-[180px] justify-center items-center bg-[#06101e] rounded-lg overflow-hidden mt-1">
        <Text className="text-[#445566] text-xs">Waiting for ECG data...</Text>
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
    <View className="h-[180px] justify-center items-center bg-[#06101e] rounded-lg overflow-hidden mt-1">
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

// ─── Emergency Alert Overlay ──────────────────────────────────────
interface EmergencyOverlayProps {
    visible:  boolean;
    details:  AlertFiredInfo | null;
    onDismiss: () => void;
  }

  function EmergencyOverlay({ visible, details, onDismiss }: EmergencyOverlayProps) {
    return (
      <Modal
        visible={visible}
        animationType="fade"
        statusBarTranslucent     // covers status bar on Android
        onRequestClose={onDismiss}
      >
        <View style={{ flex: 1, backgroundColor: '#1a0000', justifyContent: 'center', alignItems: 'center', padding: 32 }}>
          <Text style={{ fontSize: 64 }}>🚨</Text>

          <Text style={{ color: '#ff5252', fontSize: 26, fontWeight: 'bold', textAlign: 'center', marginTop: 16 }}>
            CARDIAC ALERT DETECTED
          </Text>

          <Text style={{ color: '#ffcccc', fontSize: 14, textAlign: 'center', marginTop: 12 }}>
            An emergency alert has been sent to the monitoring team.
          </Text>

          {details && (
            <View style={{ marginTop: 28, gap: 8, alignItems: 'center' }}>
              <Text style={{ color: '#ff8a80', fontSize: 14 }}>
                Rhythm Class : {details.rhythmClass}
              </Text>
              <Text style={{ color: '#ff8a80', fontSize: 14 }}>
                Severity      : {details.severity}
              </Text>
              <Text style={{ color: '#ff8a80', fontSize: 14 }}>
                Confidence    : {(details.confidence * 100).toFixed(1)}%
              </Text>
              <Text style={{ color: '#ff8a80', fontSize: 14 }}>
                Heart Rate    : {details.heartRate > 0 ? `${details.heartRate} bpm` : 'N/A'}
              </Text>
            </View>
          )}

          <TouchableOpacity
            onPress={onDismiss}
            style={{ marginTop: 48, borderWidth: 1, borderColor: '#ff5252', borderRadius: 30, paddingVertical: 14, paddingHorizontal: 48 }}
          >
            <Text style={{ color: '#ff5252', fontWeight: 'bold', fontSize: 15 }}>Dismiss</Text>
          </TouchableOpacity>

          <Text style={{ color: '#663333', fontSize: 11, marginTop: 16, textAlign: 'center' }}>
            Monitoring continues in the background.
          </Text>
        </View>
      </Modal>
    );
  }


// ─── Main Screen Component ────────────────────────────────────────
type BLEStatus = 'disconnected' | 'scanning' | 'connecting' | 'connected';

type BLEErrorType =
  | 'none'
  | 'bluetooth_off'
  | 'permissions_denied'
  | 'timeout'
  | 'scan_failed';

export default function HomeScreen() {
  const [bleStatus,    setBleStatus]    = useState<BLEStatus>('disconnected');
  const [waveformData, setWaveformData] = useState<ECGSample[]>([]);
  const [recordingMs,  setRecordingMs]  = useState(0);
  const recordingRef = useRef(0);

  const [classification, setClassification] = useState<string>('Waiting...');
  const [confidence, setConfidence]     = useState<number>(0);
  const [heartRate, setHeartRate] = useState<number>(0);

  const [bleErrorType, setBleErrorType] = useState<BLEErrorType>('none');
  const [showEmergency, setShowEmergency] = useState(false);
  const [alertDetails,  setAlertDetails]  = useState<AlertFiredInfo | null>(null);

  // NEW: Auto-reconnect state
  const autoReconnectAttemptsRef = useRef(0);
  const autoReconnectTimeoutRef =  useRef<number | null>(null);
  const isAutoReconnectingRef = useRef(false);

  const user = useAppSelector((state) => state.user);

  const heartRateRef = useRef<number>(0);
  const userRef      = useRef<any>(user);

  const tabBarHeight = useBottomTabBarHeight();

  // ── ML init on mount ──
  useEffect(() => {
    async function initML() {
      try {
        // console.log('[ML] Loading model...');
        await getModel();
        // console.log('[ML] Model loaded ✅');

        // ── ADD right after await getModel() ──
        autoAlertManager.setOnAlertFired((info: AlertFiredInfo) => {
          setAlertDetails(info);
          setShowEmergency(true);
        });


        ecgBuffer.setOnMLWindow(async (window: number[]) => {
        try {
          const result = await predictECG(window);
           // ── ADD THESE TWO LINES ──
            setClassification(result.className);
            setConfidence(result.confidence);
           // ────────────────────────

            const scaledWindow = Array.from(applyScaler(window));
            autoAlertManager.feed(
              result.className,
              scaledWindow,
              result.confidence,
              heartRateRef.current,
              userRef.current,
            );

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

  // ── Request location permission on screen mount ──
  useEffect(() => {
    async function requestLocationPermission() {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        console.log('[Location] Permission granted ✅');
      } else {
        console.warn('[Location] Permission denied ⚠️ — alerts will send without location');
      }
    }
    requestLocationPermission();
  }, []); // ← empty deps = runs once on mount only


  // ── Sample callback: update waveform display ──
  useEffect(() => {
     hrCalculator.setOnHeartRate((bpm: number) => {
      heartRateRef.current = bpm;
      setHeartRate(bpm);
    });

    ecgBuffer.setOnSample((sample: ECGSample) => {
      recordingRef.current += 1000 / 360; // accumulate ms
      setRecordingMs(Math.floor(recordingRef.current));
      // Pull latest DISPLAY_SAMPLES from buffer for rendering
      setWaveformData(ecgBuffer.getLatestSamples(DISPLAY_SAMPLES));
      hrCalculator.push(sample.value); // ← feed HR calculator here
    });
  }, []);

  // ── BLE Handlers ──
  async function requestBlePermissionsAndroid() {
    if (Platform.OS !== 'android') return true;

    const perms = [
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
      PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ];

    const result = await PermissionsAndroid.requestMultiple(perms);
    return Object.values(result).every(v => v === PermissionsAndroid.RESULTS.GRANTED);
  }

  const startBLEScan = useCallback(async () => {
    // clear previous error whenever user tries again
    setBleErrorType('none');

    const ok = await requestBlePermissionsAndroid();
    if (!ok) {
      console.warn('[BLE] Permissions not granted');
      setBleStatus('disconnected');
      setBleErrorType('permissions_denied');
      return;
    }

    setBleStatus('scanning');
    console.log('[BLE] Scanning for:', DEVICE_NAME);

    bleManager.startDeviceScan(
      null,
      { allowDuplicates: false },
      (error, device) => {
        if (error) {
          // console.error('[BLE] Scan error:', error.message);

          // Very simple mapping – you can refine by inspecting error.errorCode/message
          if (error.message?.toLowerCase().includes('bluetooth') ||
              error.message?.toLowerCase().includes('powered off')) {
            setBleErrorType('bluetooth_off');
          } else {
            setBleErrorType('scan_failed');
          }

          setBleStatus('disconnected');
          return;
        }

        if (!device || device.name !== DEVICE_NAME) return;

        console.log(`[BLE] Found: ${device.name} (${device.id})`);
        bleManager.stopDeviceScan();
        connectToDevice(device);
      }
    );

    setTimeout(() => {
      bleManager.stopDeviceScan();
      if (bleStatus === 'scanning') {
        console.warn('[BLE] Scan timeout.');
        setBleStatus('disconnected');
        setBleErrorType('timeout');
      }
    }, 15000);
  }, [bleStatus]);


  async function connectToDevice(device: Device, isAutoReconnect = false) {
    try {
      setBleStatus('connecting');
      console.log('[BLE] Connecting...');
      const connected = await device.connect({ autoConnect: false });
      connectedDevice = connected;
      console.log('[BLE] Connected ✅');

      await connected.discoverAllServicesAndCharacteristics();
      console.log('[BLE] Services discovered ✅');
      setBleStatus('connected');

      // NEW: Stop auto-reconnect on success
      autoReconnectAttemptsRef.current = 0;
      isAutoReconnectingRef.current = false;
      if (autoReconnectTimeoutRef.current !== null) {
        clearTimeout(autoReconnectTimeoutRef.current);
      }

      bleManager.onDeviceDisconnected(connected.id, (err, disc) => {
        console.warn(`[BLE] Disconnected from ${disc?.name ?? 'device'}`);
        connectedDevice = null;
        setBleStatus('disconnected');
        setBleErrorType('none'); // clear manual errors on disconnect

        // NEW: Auto-reconnect logic
        autoReconnectAttemptsRef.current = 0;
        isAutoReconnectingRef.current = false;
        if (autoReconnectTimeoutRef.current !== null) {
          clearTimeout(autoReconnectTimeoutRef.current);
        }

        // Start auto-reconnect if not already trying
        scheduleAutoReconnect();
      });

      connected.monitorCharacteristicForService(
        SERVICE_UUID,
        CHARACTERISTIC_UUID,
        (error, characteristic) => {
           // Ignore disconnect errors (they're normal when device goes out of range)
          if (error && error.message?.includes('was disconnected')) {
            console.warn('[BLE] Notify - device disconnected (expected)');
            return;
          }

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
        // Change error logging based on context
        if (isAutoReconnect) {
          console.warn(`[AUTO-RECONNECT] Connection failed (attempt will retry): ${err.message}`);
        } else {
          console.error('[BLE] Connection failed:', err.message);
        }
        
        setBleStatus('disconnected');
      }
  }
  

  // NEW: Auto-reconnect helpers
  const MAX_AUTO_RECONNECT_ATTEMPTS = 10;
  const BASE_RECONNECT_DELAY_MS = 3000; // 3s initial delay

  const scheduleAutoReconnect = () => {
    if (autoReconnectTimeoutRef.current !== null) {
      clearTimeout(autoReconnectTimeoutRef.current);
    }

    const delay = BASE_RECONNECT_DELAY_MS * Math.pow(2, autoReconnectAttemptsRef.current);
    autoReconnectTimeoutRef.current = setTimeout(() => {
      startAutoReconnectScan();
    }, Math.min(delay, 30000)); // cap at 30s
  };

  const startAutoReconnectScan = () => {
    if (isAutoReconnectingRef.current) return; // prevent overlapping scans
    isAutoReconnectingRef.current = true;

    console.log(`[AUTO-RECONNECT] Attempt ${autoReconnectAttemptsRef.current + 1}/${MAX_AUTO_RECONNECT_ATTEMPTS}...`);

    bleManager.startDeviceScan(
      null,
      { allowDuplicates: false },
      (error, device) => {
        if (error) {
          console.warn(`[AUTO-RECONNECT] Scan error:`, error.message);
          isAutoReconnectingRef.current = false;
          autoReconnectAttemptsRef.current += 1;

          if (autoReconnectAttemptsRef.current < MAX_AUTO_RECONNECT_ATTEMPTS) {
            scheduleAutoReconnect();
          }
          return;
        }

        if (!device || device.name !== DEVICE_NAME) return;

        console.log(`[AUTO-RECONNECT] Found ${device.name}, connecting...`);
        bleManager.stopDeviceScan();
        connectToDevice(device);
      }
    );

    // Timeout this scan too
    setTimeout(() => {
      bleManager.stopDeviceScan();
      isAutoReconnectingRef.current = false;
      autoReconnectAttemptsRef.current += 1;

      if (autoReconnectAttemptsRef.current < MAX_AUTO_RECONNECT_ATTEMPTS) {
        scheduleAutoReconnect();
      }
    }, 10000); // shorter timeout for auto-reconnect
  };


  // ── Button label helper ──
  const buttonLabel = () => {
    if (bleStatus === 'scanning') {
      return 'Scanning...';
    }

    if (bleStatus === 'connected') {
      return 'Connected ✅';
    }

    // Disconnected states – reflect errors
    switch (bleErrorType) {
      case 'bluetooth_off':
        return 'Retry scan';
      case 'permissions_denied':
        return 'Retry scan';
      case 'timeout':
        return 'Retry scan';
      case 'scan_failed':
        return 'Retry scan';
      default:
        return 'Connect to ECG_BLE';
    }
  };

  const handleTriggerAlert = async () => {
    // Pass the user object. 
    // If you haven't signed in, 'user' will be the initial state, 
    // and the function will use the fallbacks we set above.

    // ── ADD these two lines before the existing call ──
    setAlertDetails({ rhythmClass: 'A', severity: 'High', confidence: 0.94, heartRate: 112 });
    setShowEmergency(true);
    await simulateAlertDemo(user);
  };

  // NEW: Cleanup auto-reconnect timers
  useEffect(() => {
    return () => {
      if (autoReconnectTimeoutRef.current !== null) {
        clearTimeout(autoReconnectTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>

      {/* ── Emergency Overlay ── */}
      <EmergencyOverlay
        visible={showEmergency}
        details={alertDetails}
        onDismiss={() => setShowEmergency(false)}
      />

      <FocusAwareStatusBar
        barStyle="dark-content"
        backgroundColor="#0a0f1e"
        animated={true}
      />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: tabBarHeight + 48 }} className="pb-0" showsVerticalScrollIndicator={false}>
      
        {/* ── Status Badge ── */}
        <View className="flex-row items-center bg-[#d4f5e2] rounded-[30px] py-2.5 px-5 self-stretch gap-2.5">
          <Text className="text-lg">❤️</Text>
          <Text className="text-base font-bold text-[#1a7a4a]">{classification}</Text>
        </View>

        {/* ── ECG Waveform Card ── */}
        <View className="bg-[#0f1b2d] rounded-2xl p-4">
          <Text className="text-[#8899aa] text-xs mb-1">Real ECG Data 360 Hz</Text>
          <Text className="text-[#556677] text-xs mb-2">{recordingMs} ms recording</Text>
          <ECGWaveform samples={waveformData} />
        </View>

        {/* ── Heart Rate Card ── */}
        <View className="bg-[#0f1b2d] rounded-2xl p-4">
          <Text className="text-[#8899aa] text-xs mb-1">Heart Rate</Text>
          <Text className="text-white text-[52px] font-extrabold leading-[58px]">
            {heartRate > 0 ? heartRate : '--'}   
          </Text>
          <Text className="text-[#8899aa] text-sm">bpm</Text>
        </View>

        {/* ── Classification Card ── */}
        <View className="bg-[#0f1b2d] rounded-2xl p-4">
          <Text className="text-[#8899aa] text-xs mb-1">Last Classification</Text>
          <Text className="text-white text-lg font-medium mt-1">{classification}</Text>
          <Text className="text-[#556677] text-xs mt-1">{(confidence * 100).toFixed(1)}% confidence</Text>
        </View>

        {/* ── BLE Card ── */}
        <View className="bg-[#0f1b2d] rounded-2xl p-4">
          <Text className="text-[#8899aa] text-xs mb-1">BLE Device</Text>
          <Text className="text-white text-sm my-1">
            {bleStatus === 'connected' ? (
              '🔵 Connected to ECG_BLE'
            ) : bleStatus === 'scanning' ? (
              '🔄 Scanning...'
            ) : autoReconnectAttemptsRef.current > 0 ? (
              `🔄 Auto-reconnecting... (${autoReconnectAttemptsRef.current}/${MAX_AUTO_RECONNECT_ATTEMPTS})`
            ) : (
              '✖ Not connected'
            )}
          </Text>

          <Text className="text-[#556677] text-xs mb-3">Real ECG Data 360 Hz</Text>

          <TouchableOpacity
            className={`rounded-3xl py-4 items-center mt-3 ${
              bleStatus === 'connected' ? 'bg-[#1a4a2e]' : 'bg-[#00e676]'
            }`}
            onPress={startBLEScan}
            disabled={
              bleStatus === 'scanning' ||
              bleStatus === 'connecting'
            }
            activeOpacity={0.8}
          >
            {/* Inside button: show spinner while scanning, else label */}
            {bleStatus === 'scanning' ? (
              <View className="flex-row items-center">
                <ActivityIndicator size="small" color="#000" />
                <Text className="ml-2 text-black text-base font-bold">
                  Scanning...
                </Text>
              </View>
            ) : (
              <Text className="text-black text-base font-bold">
                {buttonLabel()}
              </Text>
            )}
          </TouchableOpacity>

          {/* Error guidance text */}
          {bleErrorType !== 'none' && (
            <View className="mt-2 flex-row items-start">
              <Ionicons
                name="warning-outline"
                size={14}
                color="#ffb74d"
                style={{ marginTop: 1 }}
              />
              <Text className="ml-1 text-[11px] text-[#ffb74d] flex-1">
                {bleErrorType === 'bluetooth_off' &&
                  'Bluetooth is off. Turn it on, then tap Retry to reconnect.'}
                {bleErrorType === 'permissions_denied' &&
                  'Bluetooth permission is disabled. Enable it in Settings, then tap Retry.'}
                {bleErrorType === 'timeout' &&
                  'No ECG device found. Make sure it is powered on and nearby, then tap Retry.'}
                {bleErrorType === 'scan_failed' &&
                  'Scan failed. Check Bluetooth and try again.'}
              </Text>
            </View>
          )}
        </View>


        <View className="bg-[#0f1b2d] rounded-2xl p-4">
          <Pressable
            onPress={handleTriggerAlert}
            android_ripple={{ color: '#1f2933' }}
            className="flex-row items-center justify-center border border-[#00e676] rounded-3xl py-3 px-4"
          >
            <Ionicons name="alert-circle-outline" size={18} color="#00e676" />
            <Text className="ml-2 text-[#00e676] text-sm font-semibold">
              Simulate Alert
            </Text>
          </Pressable>

          <Text className="mt-2 text-[11px] text-[#556677] text-center">
            Trigger a demo alert to call Emergency Services.
          </Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

// Keep StyleSheet import for AppRegistry (no styling changes here)
const styles = StyleSheet.create({});

AppRegistry.registerComponent('main', () => HomeScreen);
