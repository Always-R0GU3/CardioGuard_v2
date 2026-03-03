// app/(relative)/monitor.tsx

import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, Modal } from 'react-native';
import { ChevronDown, Activity, Clock, TrendingUp } from 'lucide-react-native';
import { StatusChip } from '@/components/common/StatusChip';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import Svg, { Path } from 'react-native-svg';
import { AlertDetailsModal } from '@/components/common/AlertDetailsModal';

type PatientStatus = 'normal' | 'warning' | 'abnormal';

interface Patient {
  id: number;
  name: string;
  status: PatientStatus;
}

export default function RelativeMonitorScreen() {
  const [selectedPatient, setSelectedPatient] = useState('John Smith');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showAlertModal, setShowAlertModal] = useState(false);

  const patients: Patient[] = [
    { id: 1, name: 'John Smith', status: 'normal' },
    { id: 2, name: 'Mary Johnson', status: 'warning' },
  ];

  const currentPatient = patients.find(p => p.name === selectedPatient);

  const getStatusText = (status: PatientStatus): string => {
    const statusMap: Record<PatientStatus, string> = {
      normal: 'Normal',
      warning: 'Warning',
      abnormal: 'Abnormal'
    };
    return statusMap[status];
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-[#007AFF] px-6 pt-20 pb-6">
        <Text className="text-4xl font-bold text-white mb-4">
          Monitor Patient
        </Text>
        
        {/* Patient Selector */}
        <Pressable
          onPress={() => setDropdownOpen(!dropdownOpen)}
          className="w-full bg-white/20 rounded-xl px-4 py-3 flex-row items-center justify-between min-h-[60px]"
        >
          <Text className="text-lg font-semibold text-white">
            {selectedPatient}
          </Text>
          <ChevronDown 
            width={20} 
            height={20} 
            color="#FFFFFF"
            style={{ transform: [{ rotate: dropdownOpen ? '180deg' : '0deg' }] }}
          />
        </Pressable>
      </View>

      {/* Dropdown Modal */}
      <Modal
        visible={dropdownOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setDropdownOpen(false)}
      >
        <Pressable 
          className="flex-1 bg-black/50"
          onPress={() => setDropdownOpen(false)}
        >
          <View className="mt-[180px] mx-6 bg-white rounded-xl shadow-xl overflow-hidden">
            {patients.map((patient) => (
              <Pressable
                key={patient.id}
                onPress={() => {
                  setSelectedPatient(patient.name);
                  setDropdownOpen(false);
                }}
                className="px-4 py-3 border-b border-gray-100 last:border-0 min-h-[60px]"
              >
                <View className="flex-row items-center justify-between">
                  <Text className="text-gray-900 font-medium">
                    {patient.name}
                  </Text>
                  <StatusChip
                    status={patient.status}
                    text={getStatusText(patient.status)}
                    pulse={patient.status !== 'normal'}
                  />
                </View>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      {/* Content */}
      <ScrollView 
        className="flex-1 px-6"
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Status Card */}
        <View className="bg-white rounded-2xl p-4 shadow-sm mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-row items-center gap-2">
              <Activity width={20} height={20} color="#007AFF" />
              <Text className="text-lg font-bold text-gray-900">
                Current Status
              </Text>
            </View>
            {currentPatient && (
              <StatusChip 
                status={currentPatient.status} 
                text={getStatusText(currentPatient.status)}
                pulse={currentPatient.status !== 'normal'}
              />
            )}
          </View>

          {/* Last Updated */}
          <View className="flex-row items-center gap-2 mb-4">
            <Clock width={16} height={16} color="#6B7280" />
            <Text className="text-sm text-gray-600">
              Last updated: 2 minutes ago
            </Text>
          </View>

          {/* Mini ECG Preview */}
          <View className="bg-gray-50 rounded-lg p-4 mb-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-sm font-medium text-gray-700">
                Heart Rate
              </Text>
              <Text className="text-2xl font-bold text-[#007AFF]">
                72 BPM
              </Text>
            </View>
            
            {/* ECG Wave Visualization */}
            <View className="h-24 bg-white rounded-lg p-2">
              <Svg width="100%" height="100%" viewBox="0 0 300 80">
                <Path
                  d="M 0 40 L 30 40 L 35 20 L 40 60 L 45 40 L 75 40 L 80 20 L 85 60 L 90 40 L 120 40 L 125 20 L 130 60 L 135 40 L 165 40 L 170 20 L 175 60 L 180 40 L 210 40 L 215 20 L 220 60 L 225 40 L 255 40 L 260 20 L 265 60 L 270 40 L 300 40"
                  stroke={currentPatient?.status === 'normal' ? '#00D4AA' : '#FF9500'}
                  strokeWidth="2"
                  fill="none"
                />
              </Svg>
            </View>
          </View>

          {/* Quick Stats */}
          <View className="flex-row gap-4 mb-4">
            <View className="flex-1 bg-blue-50 rounded-lg p-3">
              <Text className="text-xs text-gray-600 mb-1">
                Avg. Heart Rate (24h)
              </Text>
              <Text className="text-xl font-bold text-gray-900">
                75 BPM
              </Text>
            </View>
            <View className="flex-1 bg-green-50 rounded-lg p-3">
              <Text className="text-xs text-gray-600 mb-1">
                Health Score
              </Text>
              <View className="flex-row items-center gap-1">
                <Text className="text-xl font-bold text-green-600">
                  Good
                </Text>
                <TrendingUp width={16} height={16} color="#16A34A" />
              </View>
            </View>
          </View>

          {/* View Full Report Button */}
          <PrimaryButton onPress={() => (setShowAlertModal(true))}>
            View Full Report
          </PrimaryButton>
        </View>

        {/* Recent Activity Card */}
        <View className="bg-white rounded-2xl p-4 shadow-sm">
          <Text className="text-lg font-bold text-gray-900 mb-4">
            Recent Activity
          </Text>
          <View className="gap-3">
            {[
              { time: '2 min ago', event: 'Heart rate measured: 72 BPM', status: 'normal' as const },
              { time: '1 hour ago', event: 'Daily health check completed', status: 'normal' as const },
              { time: '3 hours ago', event: 'Activity detected: Walking', status: 'normal' as const },
            ].map((item, index) => (
              <View 
                key={index} 
                className="flex-row items-start gap-3 pb-3 border-b border-gray-100 last:border-0"
              >
                <View 
                  className={`w-2 h-2 rounded-full mt-2 ${
                    item.status === 'normal' ? 'bg-green-500' : 'bg-orange-500'
                  }`} 
                />
                <View className="flex-1">
                  <Text className="text-sm text-gray-900">
                    {item.event}
                  </Text>
                  <Text className="text-xs text-gray-500 mt-1">
                    {item.time}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <AlertDetailsModal
        visible={showAlertModal}
        onClose={() => setShowAlertModal(false)}
      />
    </View>
  );
}
