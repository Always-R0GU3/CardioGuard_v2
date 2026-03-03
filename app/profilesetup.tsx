import React, { useState } from 'react';
import { View, Text, Pressable, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera } from 'lucide-react-native';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { InputBoxWithLabel } from '../components/common/InputBoxWithLabel';
import { Href, router } from 'expo-router';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import {useAppDispatch, useAppSelector} from '../store/hooks'
import { setUserDetails } from '@/store/slices/userSlice';
import { account, COLLECTIONS, DATABASE_ID, databases } from '@/lib/appwrite';

export default function ProfileSetup() {
  const reduxUser = useAppSelector((state) => state.user)
  const [formData, setFormData] = useState({
    fullName: reduxUser.fullName,
    age: reduxUser.age,
    emergencyContactName: reduxUser.emergencyContactName,
    emergencyContactPhone: reduxUser.emergencyContactPhone,
    role: reduxUser.userRole,
  });
  const dispatch = useAppDispatch()

  const handleSave = async() => {
    const currentRole = formData.role;
    if (!currentRole) {
      console.error('No role selected');
      return;
    }

    const hasChanges = 
        formData.fullName !== reduxUser.fullName ||
        formData.age !== reduxUser.age ||
        formData.emergencyContactName !== reduxUser.emergencyContactName ||
        formData.emergencyContactPhone !== reduxUser.emergencyContactPhone;

    if (hasChanges) {
        try {
            // 2. Update Appwrite (Record is guaranteed to exist)
            await databases.updateDocument(
                DATABASE_ID, 
                COLLECTIONS.USER_PROFILES, 
                reduxUser.userId, 
                {
                    fullName: formData.fullName,
                    age: formData.age,
                    emergencyContactName: formData.emergencyContactName,
                    emergencyContactPhone: formData.emergencyContactPhone
                }
            );
            await account.updateName({name: formData.fullName});
            

            // 3. Sync Redux
            dispatch(setUserDetails({ ...reduxUser, ...formData }));
        } catch (error) {
            console.error("Database update failed:", error);
            return; // Stop if the mandatory update fails
        }
    }

   const routes: Record<'patient' | 'relative' | 'doctor', string> = {
        patient: '/(tabs)/monitoringscreen',
        relative: '/(relative)/relativemonitorscreen',
        doctor: '/(doctor)/doctorpatientsscreen',
    };
    
    router.replace(routes[currentRole] as Href);
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAwareScrollView  // ✅ Replace KeyboardAvoidingView + ScrollView
        className="flex-1 px-8"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 100 }}
        enableOnAndroid={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className="pt-4 pb-8">
          <Text className="text-3xl mb-2 text-gray-900 font-semibold">
            Confirm Your Details
          </Text>
          <Text className="text-gray-600">
            Review and update your profile information
          </Text>
        </View>

        {/* Profile Picture */}
        <View className="items-center mb-8">
          <View className="relative">
            {/* Avatar Circle */}
            <View className="w-24 h-24 rounded-full bg-gray-200 items-center justify-center">
              <Text className="text-4xl">👤</Text>
            </View>

            {/* Camera Button */}
            <Pressable 
              className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#007AFF] items-center justify-center"
              onPress={() => console.log('Upload photo')}
            >
              <Camera size={16} color="white" />
            </Pressable>
          </View>
        </View>

        {/* Form Fields */}
        <View>
          {/* Full Name */}
          <InputBoxWithLabel
            label="Full Name"
            type="text"
            value={formData.fullName}
            onChangeText={(text) => setFormData({ ...formData, fullName: text })}
            placeholder="Enter your name"
          />

          {/* Age */}
          <InputBoxWithLabel
            label="Age"
            type="age"
            value={formData.age?.toString()}
            onChangeText={(text) => {
              // If text is empty (backspace), set to 0 or null to avoid NaN
              if (text === '') {
                setFormData({ ...formData, age: 0 });
                return;
              }

              // Convert to number safely
              const parsedAge = parseInt(text, 10);
              
              // Only update state if it's a valid number
              if (!isNaN(parsedAge)) {
                setFormData({ ...formData, age: parsedAge });
              }
            }}
            placeholder="Enter your age"
            minValue={20}
            maxValue={100}
          />

          {/* Emergency Contact Name */}
          <InputBoxWithLabel
            label="Emergency Contact Name"
            type="text"
            value={formData.emergencyContactName}
            onChangeText={(text) => setFormData({ ...formData, emergencyContactName: text })}
            placeholder="Enter emergency contact name"
          />

          {/* Emergency Contact Phone */}
          <InputBoxWithLabel
            label="Emergency Contact Phone"
            type="phone"
            value={formData.emergencyContactPhone}
            onChangeText={(text) => setFormData({ ...formData, emergencyContactPhone: text.replace(/\D/g, '') })}
            placeholder="Enter phone number"
          />

          {/* Save Button */}
          <View className="mt-4">
            <PrimaryButton fullWidth onPress={handleSave}>
              Save & Start Monitoring
            </PrimaryButton>
          </View>
        </View>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
}
