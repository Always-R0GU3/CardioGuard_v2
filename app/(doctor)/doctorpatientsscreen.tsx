import React, { useState } from 'react';
import { View, Text, Pressable, ScrollView, TextInput } from 'react-native';
import { Search, Users, Activity } from 'lucide-react-native';
import { StatusChip } from '@/components/common/StatusChip';

type PatientStatus = 'normal' | 'warning' | 'abnormal';

interface Patient {
  id: number;
  name: string;
  age: number;
  lastReading: string;
  heartRate: number;
  status: PatientStatus;
  condition: string;
}

export default function DoctorPatientsScreen() {
  const [searchQuery, setSearchQuery] = useState('');

  const patients: Patient[] = [
    {
      id: 1,
      name: 'John Smith',
      age: 68,
      lastReading: '5 min ago',
      heartRate: 72,
      status: 'normal',
      condition: 'Hypertension',
    },
    {
      id: 2,
      name: 'Mary Johnson',
      age: 75,
      lastReading: '15 min ago',
      heartRate: 95,
      status: 'warning',
      condition: 'Arrhythmia',
    },
    {
      id: 3,
      name: 'Robert Williams',
      age: 62,
      lastReading: '1 hour ago',
      heartRate: 68,
      status: 'normal',
      condition: 'Post-Surgery',
    },
    {
      id: 4,
      name: 'Patricia Brown',
      age: 71,
      lastReading: '3 hours ago',
      heartRate: 110,
      status: 'abnormal',
      condition: 'Heart Failure',
    },
    {
      id: 5,
      name: 'Michael Davis',
      age: 59,
      lastReading: '30 min ago',
      heartRate: 78,
      status: 'normal',
      condition: 'CAD',
    },
  ];

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusText = (status: PatientStatus): string => {
    const statusMap: Record<PatientStatus, string> = {
      normal: 'Normal',
      warning: 'Warning',
      abnormal: 'Abnormal'
    };
    return statusMap[status];
  };

  const getStatusColor = (status: PatientStatus): string => {
    const colorMap: Record<PatientStatus, string> = {
      normal: 'bg-green-500',
      warning: 'bg-orange-500',
      abnormal: 'bg-red-500'
    };
    return colorMap[status];
  };

  const getInitials = (name: string): string => {
    return name.split(' ').map(n => n[0]).join('');
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-[#8E44AD] px-6 pt-20 pb-6">
        <View className="flex-row items-center gap-3 mb-4">
          <Users width={29} height={29} color="#FFFFFF" />
          <Text className="text-4xl font-bold text-white">My Patients</Text>
        </View>

        {/* Search Bar */}
        <View className="relative">
          <View className="absolute left-4 top-1/2 -translate-y-1/2 z-10">
            <Search width={20} height={20} color="#FFFFFF99" />
          </View>
          <TextInput
            placeholder="Search patients..."
            placeholderTextColor="#FFFFFF99"
            value={searchQuery}
            onChangeText={setSearchQuery}
            className="w-full pl-12 pr-4 py-4 rounded-xl bg-white/20 text-white min-h-[60px]"
          />
        </View>
      </View>

      {/* Stats Summary */}
      <View className="px-6 py-4">
        <View className="flex-row gap-3">
          <View className="flex-1 bg-white rounded-xl p-3 items-center">
            <Text className="text-2xl font-bold text-gray-900">
              {patients.length}
            </Text>
            <Text className="text-xs text-gray-600">
              Total
            </Text>
          </View>
          <View className="flex-1 bg-green-50 rounded-xl p-3 items-center">
            <Text className="text-2xl font-bold text-green-600">
              {patients.filter(p => p.status === 'normal').length}
            </Text>
            <Text className="text-xs text-gray-600">
              Normal
            </Text>
          </View>
          <View className="flex-1 bg-red-50 rounded-xl p-3 items-center">
            <Text className="text-2xl font-bold text-red-600">
              {patients.filter(p => p.status === 'abnormal').length}
            </Text>
            <Text className="text-xs text-gray-600">
              Critical
            </Text>
          </View>
        </View>
      </View>

      {/* Patient List */}
      <ScrollView 
        className="flex-1 px-6"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {filteredPatients.map((patient) => (
          <Pressable
            key={patient.id}
            onPress={() => console.log('Patient clicked:', patient.id)}
            className="bg-white rounded-2xl p-4 shadow-sm mb-3 active:opacity-70"
          >
            <View className="flex-row items-center gap-4">
              {/* Status Indicator */}
              <View className="relative">
                <View 
  className="w-12 h-12 rounded-full items-center justify-center"
  style={{ backgroundColor: '#9333EA', borderRadius: 50}}
>
                  <Text className="text-white font-bold text-lg">
                    {getInitials(patient.name)}
                  </Text>
                </View>
                <View
                  className={`absolute bottom-0 right-0 w-4 h-4 rounded-full border-2 border-white ${getStatusColor(patient.status)}`}
                />
              </View>

              {/* Patient Info */}
              <View className="flex-1">
                <View className="flex-row items-center justify-between gap-2 mb-1">
                  <Text className="text-base font-bold text-gray-900 flex-1" numberOfLines={1}>
                    {patient.name}
                  </Text>
                  <StatusChip 
                    status={patient.status} 
                    text={getStatusText(patient.status)}
                    pulse={patient.status !== 'normal'}
                  />
                </View>
                <View className="flex-row items-center gap-2 mb-2">
                  <Text className="text-xs text-gray-600">
                    {patient.age} years
                  </Text>
                  <Text className="text-xs text-gray-600">•</Text>
                  <Text className="text-xs text-gray-600">
                    {patient.condition}
                  </Text>
                </View>
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-2">
                    <Activity width={16} height={16} color="#007AFF" />
                    <Text className="text-sm font-semibold text-gray-900">
                      {patient.heartRate} BPM
                    </Text>
                  </View>
                  <Text className="text-xs text-gray-500">
                    {patient.lastReading}
                  </Text>
                </View>
              </View>
            </View>
          </Pressable>
        ))}

        {/* Empty State */}
        {filteredPatients.length === 0 && (
          <View className="flex-1 items-center justify-center py-20">
            <Users width={64} height={64} color="#9CA3AF" />
            <Text className="text-lg font-bold text-gray-900 mt-4 mb-2">
              No Patients Found
            </Text>
            <Text className="text-sm text-gray-600 text-center">
              Try adjusting your search
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
