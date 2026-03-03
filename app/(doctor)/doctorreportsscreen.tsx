// app/(doctor)/reports.tsx

import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { FileText, TrendingUp, AlertTriangle, Clock } from 'lucide-react-native';
import { StatusChip } from '@/components/common/StatusChip';

type ReportSeverity = 'normal' | 'warning' | 'abnormal';

interface Report {
  id: number;
  patient: string;
  type: string;
  severity: ReportSeverity;
  time: string;
  findings: string;
  heartRate: number;
  duration: string;
}

export default function DoctorReportsScreen() {
  const reports: Report[] = [
    {
      id: 1,
      patient: 'Patricia Brown',
      type: 'Abnormal ECG',
      severity: 'abnormal',
      time: '10 minutes ago',
      findings: 'Ventricular tachycardia detected - Immediate attention required',
      heartRate: 165,
      duration: '5 min episode',
    },
    {
      id: 2,
      patient: 'Mary Johnson',
      type: 'Irregular Rhythm',
      severity: 'warning',
      time: '45 minutes ago',
      findings: 'Atrial fibrillation pattern observed',
      heartRate: 95,
      duration: '12 min episode',
    },
    {
      id: 3,
      patient: 'Robert Williams',
      type: 'Bradycardia',
      severity: 'warning',
      time: '2 hours ago',
      findings: 'Heart rate below normal threshold during rest',
      heartRate: 48,
      duration: '8 min episode',
    },
    {
      id: 4,
      patient: 'Michael Davis',
      type: 'ST Elevation',
      severity: 'abnormal',
      time: '4 hours ago',
      findings: 'Possible myocardial infarction - Patient hospitalized',
      heartRate: 110,
      duration: '20 min episode',
    },
  ];

  const getStatusText = (severity: ReportSeverity): string => {
    const statusMap: Record<ReportSeverity, string> = {
      normal: 'Normal',
      warning: 'Warning',
      abnormal: 'Critical'
    };
    return statusMap[severity];
  };

  const getReportBgColor = (severity: ReportSeverity): string => {
    return severity === 'abnormal' 
      ? 'bg-red-50 border border-red-200' 
      : 'bg-orange-50 border border-orange-200';
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-[#8E44AD] px-6 pt-20 pb-6">
        <View className="flex-row items-center gap-3 mb-2">
          <FileText width={29} height={29} color="#FFFFFF" />
          <Text className="text-4xl font-bold text-white">Abnormal Reports</Text>
        </View>
        <Text className="text-white/80 text-md">
          Recent abnormal ECG reports requiring review
        </Text>
      </View>

      {/* Summary Cards */}
      <View className="px-6 py-4">
        <View className="flex-row gap-3">
          <View className="flex-1 bg-red-50 rounded-xl p-3">
            <View className="flex-row items-center gap-2 mb-1">
              <AlertTriangle width={16} height={16} color="#EF4444" />
              <Text className="text-xs text-gray-600">
                Critical
              </Text>
            </View>
            <Text className="text-2xl font-bold text-red-600">
              {reports.filter(r => r.severity === 'abnormal').length}
            </Text>
          </View>
          <View className="flex-1 bg-orange-50 rounded-xl p-3">
            <View className="flex-row items-center gap-2 mb-1">
              <TrendingUp width={16} height={16} color="#F97316" />
              <Text className="text-xs text-gray-600">
                Warning
              </Text>
            </View>
            <Text className="text-2xl font-bold text-orange-600">
              {reports.filter(r => r.severity === 'warning').length}
            </Text>
          </View>
        </View>
      </View>

      {/* Reports List */}
      <ScrollView 
        className="flex-1 px-6"
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {reports.map((report) => (
          <Pressable
            key={report.id}
            onPress={() => console.log('Report clicked:', report.id)}
            className="bg-white rounded-2xl p-4 shadow-sm mb-4 active:opacity-70"
          >
            <View className="flex-row items-start justify-between gap-3 mb-3">
              <View className="flex-1">
                <Text className="text-base font-bold text-gray-900 mb-1">
                  {report.type}
                </Text>
                <Text className="text-sm text-gray-600">
                  Patient: {report.patient}
                </Text>
              </View>
              <StatusChip 
                status={report.severity}
                text={getStatusText(report.severity)}
                pulse={report.severity !== 'normal'}
              />
            </View>

            {/* Report Details */}
            <View className={`p-3 rounded-lg mb-3 ${getReportBgColor(report.severity)}`}>
              <Text className="text-sm text-gray-900">
                {report.findings}
              </Text>
            </View>

            {/* Metrics */}
            <View className="flex-row gap-3 mb-3">
              <View className="flex-1 bg-gray-50 rounded-lg p-2">
                <Text className="text-xs text-gray-600 mb-1">
                  Heart Rate
                </Text>
                <Text className="text-lg font-bold text-gray-900">
                  {report.heartRate} BPM
                </Text>
              </View>
              <View className="flex-1 bg-gray-50 rounded-lg p-2">
                <Text className="text-xs text-gray-600 mb-1">
                  Duration
                </Text>
                <Text className="text-lg font-bold text-gray-900">
                  {report.duration}
                </Text>
              </View>
            </View>

            {/* Timestamp */}
            <View className="flex-row items-center gap-2">
              <Clock width={12} height={12} color="#6B7280" />
              <Text className="text-xs text-gray-500">{report.time}</Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>

      {/* Empty State */}
      {reports.length === 0 && (
        <View className="flex-1 items-center justify-center py-20 px-6">
          <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-4">
            <FileText width={40} height={40} color="#9CA3AF" />
          </View>
          <Text className="text-lg font-bold text-gray-900 mb-2">
            No Reports
          </Text>
          <Text className="text-sm text-gray-600 text-center">
            All patient readings are normal
          </Text>
        </View>
      )}
    </View>
  );
}
