import React, { useState, useRef } from 'react';
import { View, Text, Dimensions, FlatList, Pressable, ViewToken, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Activity, Bell, Heart } from 'lucide-react-native';
import { PrimaryButton } from '../components/common/PrimaryButton';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width } = Dimensions.get('window');

const slides = [
  {
    icon: Activity,
    title: 'Continuous ECG Monitoring',
    description: 'Our advanced AD8232 sensor detects arrhythmias and heart irregularities in real-time, giving you peace of mind 24/7.',
    image: '🫀',
  },
  {
    icon: Bell,
    title: 'Automatic Alerts',
    description: 'Instant notifications to your family, doctors, and emergency services when abnormal heart patterns are detected.',
    image: '📱',
  },
  {
    icon: Heart,
    title: 'Wear & Stay Protected',
    description: 'Simply place the electrodes on your chest. Comfortable, discreet, and always monitoring your heart health.',
    image: '🩺',
  },
];

export default function OnboardingScreen() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleComplete = async () => {
    await AsyncStorage.setItem('hasSeenOnboarding', 'true');
    router.replace('/profilesetup');
  };

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentSlide + 1 });
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const onViewableItemsChanged = useRef(({ viewableItems }: { viewableItems: ViewToken[] }) => {
    if (viewableItems[0]) {
      setCurrentSlide(viewableItems[0].index || 0);
    }
  }).current;

  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 50,
  }).current;

  const renderSlide = ({ item, index }: { item: typeof slides[0]; index: number }) => {
    const Icon = item.icon;

    return (
      <View style={{ width }} className="flex-1 items-center justify-center px-8">
        <StatusBar barStyle="dark-content" />
        {/* Emoji */}
        <Text className="text-8xl mb-8" style={{ lineHeight: 120 }}>{item.image}</Text>

        {/* Icon */}
        <View className="mb-6 p-4 rounded-full bg-[#007AFF]/10">
          <Icon size={48} color="#007AFF" />
        </View>

        {/* Title */}
        <Text className="text-3xl mb-4 text-gray-900 text-center font-semibold">
          {item.title}
        </Text>

        {/* Description */}
        <Text className="text-gray-600 text-lg text-center leading-relaxed">
          {item.description}
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'bottom']}>
      {/* Header: Dots + Skip */}
      <View className="flex-row justify-between items-center px-8 py-4">
        {/* Progress Dots */}
        <View className="flex-row gap-2">
          {slides.map((_, index) => (
            <View
              key={index}
              className={`h-2 rounded-full transition-all ${
                index === currentSlide
                  ? 'w-8 bg-[#007AFF]'
                  : 'w-2 bg-gray-300'
              }`}
            />
          ))}
        </View>

        {/* Skip Button */}
        {currentSlide < slides.length - 1 && (
          <Pressable onPress={handleSkip}>
            <Text className="text-[#007AFF] text-base">Skip</Text>
          </Pressable>
        )}
      </View>

      {/* Swipeable Slides */}
      <View className="flex-1">
        <FlatList
          ref={flatListRef}
          data={slides}
          renderItem={renderSlide}
          horizontal
          pagingEnabled  // ✅ Snap to slide
          showsHorizontalScrollIndicator={false}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          keyExtractor={(_, index) => index.toString()}
          bounces={false}
        />
      </View>

      {/* Next/Get Started Button */}
      <View className="px-8 pb-8">
        <PrimaryButton fullWidth onPress={handleNext}>
          {currentSlide < slides.length - 1 ? 'Next' : 'Get Started'}
        </PrimaryButton>
      </View>
    </SafeAreaView>
  );
}
