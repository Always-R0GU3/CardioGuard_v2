// app/(relative)/alerts.tsx

import React from 'react';
import { View, Text, Pressable, ScrollView } from 'react-native';
import { Bell, Clock, Activity, Heart } from 'lucide-react-native';
import { StatusChip } from '@/components/common/StatusChip';

type AlertSeverity = 'normal' | 'warning' | 'abnormal';

interface Alert {
  id: number;
  patient: string;
  type: string;
  severity: AlertSeverity;
  time: string;
  details: string;
  icon: typeof Heart;
}

export default function RelativeAlertsScreen() {
  const alerts: Alert[] = [
    {
      id: 1,
      patient: 'John Smith',
      type: 'Abnormal Heart Rate',
      severity: 'warning',
      time: '10 minutes ago',
      details: 'Heart rate spike detected: 145 BPM',
      icon: Heart,
    },
    {
      id: 2,
      patient: 'Mary Johnson',
      type: 'Irregular Rhythm',
      severity: 'abnormal',
      time: '2 hours ago',
      details: 'Potential arrhythmia detected',
      icon: Activity,
    },
    {
      id: 3,
      patient: 'John Smith',
      type: 'Normal Reading',
      severity: 'normal',
      time: '5 hours ago',
      details: 'Daily health check completed successfully',
      icon: Heart,
    },
  ];

  const getStatusText = (severity: AlertSeverity): string => {
    const statusMap: Record<AlertSeverity, string> = {
      normal: 'Normal',
      warning: 'Warning',
      abnormal: 'Abnormal'
    };
    return statusMap[severity];
  };

  const getIconColor = (severity: AlertSeverity): string => {
    const colorMap: Record<AlertSeverity, string> = {
      abnormal: '#EF4444',
      warning: '#F97316',
      normal: '#10B981'
    };
    return colorMap[severity];
  };

  const getBackgroundColor = (severity: AlertSeverity): string => {
    const bgMap: Record<AlertSeverity, string> = {
      abnormal: 'bg-red-100',
      warning: 'bg-orange-100',
      normal: 'bg-green-100'
    };
    return bgMap[severity];
  };

  return (
    <View className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-[#007AFF] px-6 pt-20 pb-6">
        <View className="flex-row items-center gap-3 mb-2">
          <Bell width={29} height={29} color="#FFFFFF" />
          <Text className="text-4xl font-bold text-white">Alerts</Text>
        </View>
        <Text className="text-white/80 text-md">
          Timeline of alerts from monitored patients
        </Text>
      </View>

      {/* Alerts Timeline */}
      <ScrollView 
        className="flex-1 px-6"
        contentContainerStyle={{ paddingTop: 24, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        {alerts.map((alert, index) => {
          const IconComponent = alert.icon;
          return (
            <View key={alert.id} className="mb-4">
              <Pressable
                onPress={() => console.log('Alert clicked:', alert.id)}
                className="bg-white rounded-2xl p-4 shadow-sm active:opacity-70"
              >
                <View className="flex-row gap-4">
                  {/* Timeline Indicator */}
                  <View className="items-center">
                    <View
                      className={`w-10 h-10 rounded-full items-center justify-center ${getBackgroundColor(alert.severity)}`}
                    >
                      <IconComponent
                        width={20}
                        height={20}
                        color={getIconColor(alert.severity)}
                      />
                    </View>
                    {index < alerts.length - 1 && (
                      <View className="w-0.5 flex-1 bg-gray-200 mt-2 min-h-[40px]" />
                    )}
                  </View>

                  {/* Alert Content */}
                  <View className="flex-1 pb-2">
                    <View className="flex-row items-start justify-between gap-2 mb-2">
                      <View className="flex-1">
                        <Text className="text-base font-bold text-gray-900 mb-1">
                          {alert.type}
                        </Text>
                        <Text className="text-sm text-gray-600">
                          Patient: {alert.patient}
                        </Text>
                      </View>
                      <StatusChip
                        status={alert.severity}
                        text={getStatusText(alert.severity)}
                        pulse={alert.severity !== 'normal'}
                      />
                    </View>
                    <Text className="text-sm text-gray-700 mb-2">
                      {alert.details}
                    </Text>
                    <View className="flex-row items-center gap-2">
                      <Clock width={12} height={12} color="#6B7280" />
                      <Text className="text-xs text-gray-500">{alert.time}</Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            </View>
          );
        })}
      </ScrollView>

      {/* Empty State for No Alerts */}
      {alerts.length === 0 && (
        <View className="flex-1 items-center justify-center py-20 px-6">
          <View className="w-20 h-20 rounded-full bg-gray-100 items-center justify-center mb-4">
            <Bell width={40} height={40} color="#9CA3AF" />
          </View>
          <Text className="text-lg font-bold text-gray-900 mb-2">
            No Alerts
          </Text>
          <Text className="text-sm text-gray-600 text-center">
            You&apos;ll see alerts from your monitored patients here
          </Text>
        </View>
      )}
    </View>
  );
}
