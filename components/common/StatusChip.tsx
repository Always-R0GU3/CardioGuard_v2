import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface StatusChipProps {
  status: 'normal' | 'abnormal' | 'warning';
  text: string;
  pulse?: boolean;
}

export const StatusChip: React.FC<StatusChipProps> = ({ status, text, pulse = false }) => {
  const scale = useSharedValue(1);

  useEffect(() => {
    if (pulse) {
      scale.value = withRepeat(
        withTiming(1.05, { duration: 750, easing: Easing.inOut(Easing.ease) }),
        -1,
        true
      );
    } else {
      scale.value = 1;
    }
  }, [pulse]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const statusColors = {
    normal: {
      bg: 'bg-green-500/20',
      text: 'text-green-700',
      border: 'border-green-500/30',
    },
    abnormal: {
      bg: 'bg-red-500/20',
      text: 'text-red-700',
      border: 'border-red-500/30',
    },
    warning: {
      bg: 'bg-orange-500/20',
      text: 'text-[#FF9500]',
      border: 'border-orange-500/30',
    },
  };

  const emoji = {
    normal: '❤️',
    abnormal: '🚨',
    warning: '⚠️',
  };

  return (
    <Animated.View
      style={animatedStyle}
      className={`
        flex-row items-center px-6 py-3 rounded-full border-2
        ${statusColors[status].bg} 
        ${statusColors[status].border}
      `}
    >
      <Text className="mr-2 text-base">{emoji[status]}</Text>
      <Text className={`text-base font-semibold ${statusColors[status].text}`}>
        {text}
      </Text>
    </Animated.View>
  );
};
