import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TrendingUp } from 'lucide-react-native';
import { AlertDetailsModal } from '@/components/common/AlertDetailsModal';

interface Alert {
  id: string;
  date: string;
  time: string;
  type: string;
  severity: 'High' | 'Medium' | 'Low';
  status: string;
}

export default function HistoryScreen() {
    const [filter, setFilter] = useState<'today' | '7days' | 'all'>('today');
    const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
    const [modalVisible, setModalVisible] = useState(false);


  const alerts: Alert[] = [
    {
      id: '1',
      date: 'Dec 27',
      time: '6:45 PM',
      type: 'Possible Arrhythmia',
      severity: 'High',
      status: 'Alert sent to Dr. Smith',
    },
    {
      id: '2',
      date: 'Dec 27',
      time: '2:15 PM',
      type: 'Elevated Heart Rate',
      severity: 'Medium',
      status: 'Alert sent to Family',
    },
    {
      id: '3',
      date: 'Dec 26',
      time: '11:30 AM',
      type: 'Irregular Rhythm',
      severity: 'High',
      status: 'Alert sent to Dr. Smith',
    },
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High':
        return { bg: 'bg-red-100', text: 'text-red-700' };
      case 'Medium':
        return { bg: 'bg-orange-100', text: 'text-[#FF9500]' };
      case 'Low':
        return { bg: 'bg-yellow-100', text: 'text-yellow-700' };
      default:
        return { bg: 'bg-gray-100', text: 'text-gray-700' };
    }
  };

  const handleAlertClick = (alert: Alert) => {
    // TODO: Open modal/sheet with alert details
    setSelectedAlert(alert)
    setModalVisible(true)
    console.log('Alert clicked:', alert.id);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedAlert(null);
  };

  return (
    <>
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView 
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 120 }}
      >
        {/* Header */}
        <View className="px-6 pt-8 pb-4">
          <Text className="text-3xl text-gray-900 font-semibold mb-6">
            History
          </Text>

          {/* Filter Buttons */}
          <View className="flex-row gap-3">
            {(['today', '7days', 'all'] as const).map((f) => (
              <Pressable
                key={f}
                onPress={() => setFilter(f)}
                className={`px-6 py-2 rounded-full ${
                  filter === f ? 'bg-[#007AFF]' : 'bg-gray-200'
                }`}
              >
                <Text className={`font-medium ${
                  filter === f ? 'text-white' : 'text-gray-700'
                }`}>
                  {f === 'today' ? 'Today' : f === '7days' ? '7 days' : 'All'}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Alerts List */}
        <View className="px-6">
          {alerts.length > 0 ? (
            alerts.map((alert) => {
              const colors = getSeverityColor(alert.severity);
              
              return (
                <Pressable
                  key={alert.id}
                  onPress={() => handleAlertClick(alert)}
                  className="bg-white rounded-xl p-4 border-2 border-gray-200 mb-4"
                >
                  {/* Header: Date/Time + Severity Badge */}
                  <View className="flex-row items-start justify-between mb-3">
                    <View className="flex-1">
                      <Text className="text-sm text-gray-600">
                        {alert.date}, {alert.time}
                      </Text>
                      <Text className="text-lg text-gray-900 mt-1 font-medium">
                        {alert.type}
                      </Text>
                    </View>
                    <View className={`px-3 py-1 rounded-full ${colors.bg}`}>
                      <Text className={`text-xs font-medium ${colors.text}`}>
                        {alert.severity}
                      </Text>
                    </View>
                  </View>

                  {/* ECG Thumbnail Placeholder */}
                  <View className="mb-3 h-16 bg-gray-100 rounded-lg flex-row items-center justify-center">
                    <TrendingUp size={32} color="#9ca3af" />
                    <Text className="text-xs text-gray-500 ml-2">ECG Thumbnail</Text>
                  </View>

                  {/* Status */}
                  <Text className="text-sm text-gray-600">{alert.status}</Text>
                </Pressable>
              );
            })
          ) : (
            <View className="items-center justify-center py-12">
              <Text className="text-6xl mb-4">👏</Text>
              <Text className="text-gray-600 text-center">
                No events yet. Good job!
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
    
    {/* Alert Details Modal - ✅ Add here */}
    <AlertDetailsModal
      visible={modalVisible}
      onClose={handleCloseModal}
      alertData={selectedAlert ? {
        id: selectedAlert.id,
        type: selectedAlert.type,
        severity: selectedAlert.severity,
        date: selectedAlert.date,
        time: selectedAlert.time,
        duration: '45 seconds',  // TODO: Add to your Alert interface
        heartRate: '142 bpm',     // TODO: Add to your Alert interface
      } : undefined}
    />
  </>
  );
}
