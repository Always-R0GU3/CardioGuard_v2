import React from 'react';
import { Pressable, Text,  } from 'react-native';

interface PrimaryButtonProps {
  children: React.ReactNode;
  onPress?: () => void;
  disabled?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  fullWidth?: boolean;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  onPress,
  disabled = false,
  variant = 'primary',
  fullWidth = false,
}) => {
  const variantClasses = {
    primary: 'bg-[#007AFF]',
    secondary: 'bg-gray-200',
    danger: 'bg-[#FF3B30]',
  };

  const textVariantClasses = {
    primary: 'text-white',
    secondary: 'text-gray-900',
    danger: 'text-white',
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      className={`
        h-[60px] 
        rounded-xl 
        items-center 
        justify-center
        ${variantClasses[variant]} 
        ${fullWidth ? 'w-full' : 'px-8'}
        ${disabled ? 'opacity-50' : 'opacity-100'}
      `}
      style={({ pressed }) => [
        {
          transform: [{ scale: pressed && !disabled ? 0.98 : 1 }],
        },
      ]}
    >
      {typeof children === 'string' ? (
        <Text className={`text-base font-semibold ${textVariantClasses[variant]}`}>
          {children}
        </Text>
      ) : (
        children  
      )}
    </Pressable>
  );
};
