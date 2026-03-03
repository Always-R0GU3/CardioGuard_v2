import React, { useState } from 'react';
import { View, Pressable, Text, ScrollView, StatusBar } from 'react-native';
import { Heart, Users, Stethoscope, ChevronRight } from 'lucide-react-native';
import { PrimaryButton } from '@/components/common/PrimaryButton';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setRole } from '../../store/slices/userSlice';
import { router } from 'expo-router';
import { COLLECTIONS, DATABASE_ID, databases } from '@/lib/appwrite';

type Role = 'patient' | 'relative' | 'doctor';

interface RoleSelectionScreenProps {
  onRoleSelect?: (role: Role) => void;
}

interface RoleCardProps {
  role: Role;
  icon: React.ReactNode;
  title: string;
  description: string;
  color: string;
  borderColor: string;
  selected: boolean;
  onSelect: () => void;
}

const RoleCard: React.FC<RoleCardProps> = ({
  icon,
  title,
  description,
  color,
  borderColor,
  selected,
  onSelect,
}) => {
  return (
    <Pressable
      onPress={onSelect}
      className={`w-full p-6 rounded-3xl border-2 ${
        selected ? 'bg-black/5' : 'border-gray-200'
      }`}
      style={selected ? { borderColor } : undefined}
    >
      <View className="flex-row items-center gap-5">
        <View className="flex-shrink-0">
          {icon}
        </View>

        <View className="flex-1 min-w-0">
          <Text
            className="text-xl font-bold text-gray-900 mb-1.5 leading-6"
            numberOfLines={2}
          >
            {title}
          </Text>
          <Text
            className="text-base text-gray-600 leading-5"
            numberOfLines={2}
          >
            {description}
          </Text>
        </View>

        <ChevronRight
          width={28}
          height={28}
          color={selected ? color : '#9CA3AF'}
        />
      </View>
    </Pressable>
  );
};

const RoleSelectionScreen: React.FC<RoleSelectionScreenProps> = ({
  onRoleSelect,
}) => {
  const dispatch = useAppDispatch()
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);

  const roles = [
    {
      id: 'patient' as Role,
      icon: <Heart width={56} height={56} color="#007AFF" />,
      title: 'I am a Patient',
      description: 'Monitor my heart health continuously',
      color: '#007AFF',
      borderColor: '#007AFF',
    },
    {
      id: 'relative' as Role,
      icon: <Users width={56} height={56} color="#00D4AA" />,
      title: 'I am a Relative/Caregiver',
      description: "Monitor my family member's health",
      color: '#00D4AA',
      borderColor: '#00D4AA',
    },
    {
      id: 'doctor' as Role,
      icon: <Stethoscope width={56} height={56} color="#8E44AD" />,
      title: 'I am a Doctor/Healthcare Provider',
      description: 'View patient reports and provide care',
      color: '#8E44AD',
      borderColor: '#8E44AD',
    },
  ];

  const reduxUser = useAppSelector((state) => state.user)


  const handleContinue = async () => {
    if (selectedRole) {
      onRoleSelect?.(selectedRole);
        dispatch(setRole(selectedRole))


        await databases.createDocument(
          DATABASE_ID,
          COLLECTIONS.USER_PROFILES,
          reduxUser.userId,
          {
            userId: reduxUser.userId,
            email: reduxUser.email,
            fullName: reduxUser.fullName,
            age: reduxUser.age,
            role: selectedRole,
            emergencyContactName: reduxUser.emergencyContactName,
            emergencyContactPhone: reduxUser.emergencyContactPhone
          }
        )

        router.replace('../onboarding')
    }
  };

  return (
    <View className="flex-1 bg-white">
      <StatusBar barStyle='dark-content' />
      {/* Header */}
      <View className="px-6 pt-20 pb-8">
        <Text className="text-3xl font-bold text-gray-900 mb-3 leading-snug">
          Welcome! Who will be using this app?
        </Text>
        <Text className="text-lg text-gray-600 leading-6">
          Select your role to personalize your experience
        </Text>
      </View>

      {/* Role Cards */}
      <ScrollView
        className="flex-1 px-6"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {roles.map((role) => (
          <View key={role.id} className="mb-5">
            <RoleCard
              role={role.id}
              icon={role.icon}
              title={role.title}
              description={role.description}
              color={role.color}
              borderColor={role.borderColor}
              selected={selectedRole === role.id}
              onSelect={() => setSelectedRole(role.id)}
            />
          </View>
        ))}
      </ScrollView>

      {/* Bottom Button */}
      <View className="px-6 pb-10 pt-4">
        <PrimaryButton onPress={handleContinue} disabled={!selectedRole}>
          Continue
        </PrimaryButton>
      </View>
    </View>
  );
};

export default RoleSelectionScreen;
