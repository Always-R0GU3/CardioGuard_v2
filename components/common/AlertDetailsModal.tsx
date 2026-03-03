// components/AlertDetailsModal.tsx
import React from 'react';
import { View, Text, ScrollView, Pressable, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { X, Share2, Check, Clock, TrendingUp } from 'lucide-react-native';
import { PrimaryButton } from './PrimaryButton';

interface AlertData {
  id: string;
  type: string;
  severity: 'High' | 'Medium' | 'Low';
  date: string;
  time: string;
  duration: string;
  heartRate: string;
}

interface Notification {
  name: string;
  phone: string;
  status: 'delivered' | 'pending';
}

interface AlertDetailsModalProps {
  visible: boolean;
  onClose: () => void;
  alertData?: AlertData;
  notifications?: Notification[];
}

export const AlertDetailsModal: React.FC<AlertDetailsModalProps> = ({
  visible,
  onClose,
  alertData = {
    id: '1',
    type: 'Possible Arrhythmia',
    severity: 'High',
    date: 'Dec 27, 2025',
    time: '6:45 PM',
    duration: '45 seconds',
    heartRate: '142 bpm',
  },
  notifications = [
    { name: 'Dr. Smith', phone: '+91 9876543210', status: 'delivered' as const },
    { name: 'Family Contact', phone: '+91 9876543210', status: 'delivered' as const },
    { name: 'Ambulance', phone: '102', status: 'pending' as const },
  ],
}) => {
  const handleShare = () => {
    // TODO: Implement share functionality
    console.log('Share report', alertData.id);
  };

  const getSeverityColor = () => {
    switch (alertData.severity) {
      case 'High':
        return 'bg-red-100';
      case 'Medium':
        return 'bg-orange-100';
      case 'Low':
        return 'bg-yellow-100';
      default:
        return 'bg-gray-100';
    }
  };

  const getSeverityTextColor = () => {
    switch (alertData.severity) {
      case 'High':
        return 'text-red-700';
      case 'Medium':
        return 'text-[#FF9500]';
      case 'Low':
        return 'text-yellow-700';
      default:
        return 'text-gray-700';
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView className="flex-1 bg-white" edges={['top']}>
        {/* Header with Close Button */}
        <View className="px-6 py-4 flex-row items-center justify-between border-b border-gray-200">
          <Text className="text-xl font-semibold text-gray-900">Alert Details</Text>
          <Pressable 
            onPress={onClose}
            className="w-10 h-10 items-center justify-center"
          >
            <X size={24} color="#6b7280" />
          </Pressable>
        </View>

        <ScrollView 
          className="flex-1"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 24 }}
        >
          <View className="px-6 pt-6">
            {/* Title & Severity */}
            <View className="mb-6">
              <View className="flex-row items-center gap-3 mb-2">
                <View className={`px-3 py-1 rounded-full ${getSeverityColor()}`}>
                  <Text className={`text-sm font-medium ${getSeverityTextColor()}`}>
                    {alertData.severity}
                  </Text>
                </View>
              </View>
              <Text className="text-2xl text-gray-900 font-semibold">{alertData.type}</Text>
            </View>

            {/* Alert Info Card */}
            <View className="bg-white rounded-xl p-4 border-2 border-gray-200 mb-4">
              <View className="flex-row flex-wrap">
                {/* Date & Time */}
                <View className="w-1/2 mb-4">
                  <Text className="text-sm text-gray-600 mb-1">Date & Time</Text>
                  <Text className="text-gray-900">{alertData.date}</Text>
                  <Text className="text-gray-900">{alertData.time}</Text>
                </View>

                {/* Duration */}
                <View className="w-1/2 mb-4">
                  <Text className="text-sm text-gray-600 mb-1">Duration</Text>
                  <Text className="text-gray-900">{alertData.duration}</Text>
                </View>

                {/* Heart Rate */}
                <View className="w-1/2">
                  <Text className="text-sm text-gray-600 mb-1">Heart Rate</Text>
                  <Text className="text-2xl text-red-600">{alertData.heartRate}</Text>
                </View>

                {/* Severity */}
                <View className="w-1/2">
                  <Text className="text-sm text-gray-600 mb-1">Severity</Text>
                  <Text className="text-gray-900">{alertData.severity}</Text>
                </View>
              </View>
            </View>

            {/* ECG Waveform Card */}
            <View className="bg-white rounded-xl p-4 border-2 border-gray-200 mb-6">
              <Text className="text-sm text-gray-600 mb-2">ECG Waveform</Text>
              <View className="h-32 bg-gray-100 rounded-lg items-center justify-center">
                <TrendingUp size={48} color="#9ca3af" />
                <Text className="text-gray-400 text-sm mt-2">Waveform snapshot</Text>
              </View>
            </View>

            {/* Alerts Sent To */}
            <View className="mb-6">
              <Text className="text-xl mb-4 text-gray-900 font-semibold">
                Alerts Sent To:
              </Text>
              <View className="gap-3">
                {notifications.map((notification, index) => (
                  <View 
                    key={index}
                    className="bg-white rounded-xl p-4 border-2 border-gray-200"
                  >
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="text-gray-900 font-medium">{notification.name}</Text>
                        <Text className="text-sm text-gray-600">{notification.phone}</Text>
                      </View>
                      <View className="flex-row items-center gap-2">
                        {notification.status === 'delivered' ? (
                          <>
                            <Check size={20} color="#10b981" />
                            <Text className="text-sm text-green-600">Delivered</Text>
                          </>
                        ) : (
                          <>
                            <Clock size={20} color="#FF9500" />
                            <Text className="text-sm text-[#FF9500]">Pending</Text>
                          </>
                        )}
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Action Buttons */}
            <View className="gap-3">
              <PrimaryButton fullWidth onPress={handleShare}>
                <View className="flex-row items-center justify-center">
                  <Share2 size={20} color="white" />
                  <Text className="text-white text-base font-semibold ml-2">
                    Share Report
                  </Text>
                </View>
              </PrimaryButton>
              
              <PrimaryButton fullWidth variant="secondary" onPress={onClose}>
                Dismiss
              </PrimaryButton>
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};
