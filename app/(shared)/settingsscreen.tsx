import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, Switch, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Moon, 
  Sun, 
  Phone, 
  Bell, 
  Database, 
  Shield, 
  LogOut, 
  ChevronRight 
} from 'lucide-react-native';
import { router } from 'expo-router';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { account } from '@/lib/appwrite';
import { setLogout } from '@/store/slices/authSlice';
import { logout } from '@/store/slices/userSlice';

export default function SettingsScreen() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState({
    sound: true,
    vibration: true,
    autoConnect: true,
  });

  const reduxUser = useAppSelector((state) => state.user)
  const dispatch = useAppDispatch()

  // TODO: Get from Redux/Context later
  const userData = {
    name: reduxUser.fullName,
    email: reduxUser.email,
  };

  const emergencyContacts = [
    { name: reduxUser.emergencyContactName, phone: reduxUser.emergencyContactPhone, color: '#00D4AA' },
  ];

  const handleLogout = async () => {
    // TODO: Implement logout logic
    try{
      await account.deleteSession({sessionId: "current"})
      dispatch(setLogout())
      dispatch(logout())  
      router.replace('/signin');

    }catch(error: any){
      console.error("Logout error:",error.message)
    }


    console.log('Logout');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView 
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <View className="px-6 py-8">
          {/* Header */}
          <Text className="text-3xl text-gray-900 font-semibold mb-6">
            Settings
          </Text>

          {/* Account Section */}
          <View className="mb-6">
            <Text className="text-sm text-gray-600 mb-3 font-medium">
              ACCOUNT
            </Text>
            <Pressable className="bg-white rounded-xl p-4 border-2 border-gray-200">
              <View className="flex-row items-center gap-4">
                <View className="w-16 h-16 rounded-full bg-gray-200 items-center justify-center">
                  <Text className="text-2xl">👤</Text>
                </View>
                <View className="flex-1">
                  <Text className="text-lg text-gray-900 font-medium">
                    {userData.name}
                  </Text>
                  <Text className="text-sm text-gray-600">
                    {userData.email}
                  </Text>
                </View>
                <ChevronRight size={20} color="#9ca3af" />
              </View>
            </Pressable>
          </View>

          {/* Emergency Contacts */}
          <View className="mb-6">
            <Text className="text-sm text-gray-600 mb-3 font-medium">
              EMERGENCY CONTACTS
            </Text>
            <View className="bg-white rounded-xl p-4 border-2 border-gray-200">
              {emergencyContacts.map((contact, index) => (
                <View key={index}>
                  {index > 0 && (
                    <View className="border-t border-gray-200 my-4" />
                  )}
                  <Pressable className="flex-row items-center justify-between">
                    <View className="flex-row items-center gap-3">
                      <View 
                        className="w-10 h-10 rounded-full items-center justify-center"
                        style={{ backgroundColor: `${contact.color}20` }}
                      >
                        <Phone size={20} color={contact.color} />
                      </View>
                      <View>
                        <Text className="text-sm text-gray-900">
                          {contact.name}
                        </Text>
                        <Text className="text-xs text-gray-600">
                          +91 {contact.phone}
                        </Text>
                      </View>
                    </View>
                    <ChevronRight size={20} color="#9ca3af" />
                  </Pressable>
                </View>
              ))}
            </View>
          </View>

          {/* Notifications */}
          <View className="mb-6">
            <Text className="text-sm text-gray-600 mb-3 font-medium">
              NOTIFICATIONS
            </Text>
            <View className="bg-white rounded-xl p-4 border-2 border-gray-200">
              {/* Alert Sound */}
              <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center gap-3">
                  <Bell size={20} color="#6b7280" />
                  <Text className="text-sm text-gray-900">Alert Sound</Text>
                </View>
                <Switch
                  value={notifications.sound}
                  onValueChange={(value) => 
                    setNotifications({ ...notifications, sound: value })
                  }
                  trackColor={{ false: '#d1d5db', true: '#007AFF' }}
                  thumbColor="#ffffff"
                />
              </View>

              {/* Vibration */}
              <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center gap-3">
                  <Phone size={20} color="#6b7280" />
                  <Text className="text-sm text-gray-900">Vibration</Text>
                </View>
                <Switch
                  value={notifications.vibration}
                  onValueChange={(value) => 
                    setNotifications({ ...notifications, vibration: value })
                  }
                  trackColor={{ false: '#d1d5db', true: '#007AFF' }}
                  thumbColor="#ffffff"
                />
              </View>

              {/* Auto-connect */}
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  <Database size={20} color="#6b7280" />
                  <Text className="text-sm text-gray-900">Auto-connect Device</Text>
                </View>
                <Switch
                  value={notifications.autoConnect}
                  onValueChange={(value) => 
                    setNotifications({ ...notifications, autoConnect: value })
                  }
                  trackColor={{ false: '#d1d5db', true: '#007AFF' }}
                  thumbColor="#ffffff"
                />
              </View>
            </View>
          </View>

          {/* Appearance */}
          <View className="mb-6">
            <Text className="text-sm text-gray-600 mb-3 font-medium">
              APPEARANCE
            </Text>
            <View className="bg-white rounded-xl p-4 border-2 border-gray-200">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-center gap-3">
                  {darkMode ? (
                    <Moon size={20} color="#6b7280" />
                  ) : (
                    <Sun size={20} color="#6b7280" />
                  )}
                  <Text className="text-sm text-gray-900">Dark Mode</Text>
                </View>
                <Switch
                  value={darkMode}
                  onValueChange={setDarkMode}
                  trackColor={{ false: '#d1d5db', true: '#007AFF' }}
                  thumbColor="#ffffff"
                />
              </View>
            </View>
          </View>

          {/* Data */}
          <View className="mb-6">
            <Text className="text-sm text-gray-600 mb-3 font-medium">
              DATA
            </Text>
            <View className="bg-white rounded-xl p-4 border-2 border-gray-200">
              {/* Export Health Data */}
              <Pressable className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center gap-3">
                  <Database size={20} color="#6b7280" />
                  <Text className="text-sm text-gray-900">Export Health Data</Text>
                </View>
                <ChevronRight size={20} color="#9ca3af" />
              </Pressable>

              <View className="border-t border-gray-200 pt-4">
                <Pressable className="flex-row items-center justify-between">
                  <View className="flex-row items-center gap-3">
                    <Shield size={20} color="#6b7280" />
                    <Text className="text-sm text-gray-900">Privacy Policy</Text>
                  </View>
                  <ChevronRight size={20} color="#9ca3af" />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Logout */}
          <Pressable 
            onPress={handleLogout}
            className="bg-white rounded-xl p-4 border-2 border-gray-200 mb-4"
          >
            <View className="flex-row items-center justify-center gap-3">
              <LogOut size={20} color="#FF3B30" />
              <Text className="text-[#FF3B30] font-medium">Sign Out</Text>
            </View>
          </Pressable>

          {/* Version */}
          <Text className="text-center text-xs text-gray-500 pt-4">
            CardioRaksha v1.0.0
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
