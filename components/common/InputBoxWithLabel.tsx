import React, { useState } from 'react';
import { View, Text, TextInput, TextInputProps } from 'react-native';

interface CustomInputProps extends TextInputProps {
  label: string;
  required?: boolean;
  type?: 'text' | 'phone' | 'email' | 'password' | 'age';  // ✅ Extensible for future types
  error?: string;
  minValue?: number;  // for age
  maxValue?: number;  // for age
}

export const InputBoxWithLabel: React.FC<CustomInputProps> = ({
  label,
  required = false,
  type = 'text',
  error,
  className,
  minValue,
  maxValue,
  ...textInputProps
}) => {
  const [isFocused, setIsFocused] = useState(false);  // ✅ Local state per instance

  const getKeyboardType = () => {
    switch (type) {
      case 'phone': return 'phone-pad';
      case 'email': return 'email-address';
      case 'age': return 'number-pad';
      default: return 'default';
    }
  };

  const getMaxLength = () => {
    if (type === 'phone') return 10;
    if (type === 'age') return 3;
    return textInputProps.maxLength;
  };

  // Phone input with +91 prefix
  if (type === 'phone') {
    return (
      <View className="mb-6">
        <Text className="text-sm mb-2 text-gray-700">
          {label} {required && '*'}
        </Text>
        <View 
          className={`
            flex-row items-center border-2 rounded-xl overflow-hidden
            ${isFocused ? 'border-[#007AFF]' : error ? 'border-red-500' : 'border-gray-300'}
          `}
        >
          {/* +91 Prefix */}
          <View className="px-4 bg-gray-50 h-[60px] justify-center">
            <Text className="text-gray-600">+91</Text>
          </View>
          
          {/* Input Field */}
          <TextInput
            {...textInputProps}
            keyboardType="phone-pad"
            maxLength={10}
            placeholderTextColor="#9CA3AF"
            className={`flex-1 px-4 h-[60px] bg-white text-gray-900 ${className}`}
            onFocus={(e) => {
              setIsFocused(true);
              textInputProps.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              textInputProps.onBlur?.(e);
            }}
          />
        </View>
        {error && (
          <Text className="text-red-500 text-xs mt-1">{error}</Text>
        )}
      </View>
    );
  }

  if (type === 'age') {
    return (
      <View className="mb-6">
        <Text className="text-sm mb-2 text-gray-700">
          {label} {required && '*'}
        </Text>
        <View
          className={`
            border-2 rounded-xl overflow-hidden
            ${isFocused ? 'border-[#007AFF]' : error ? 'border-red-500' : 'border-gray-300'}
          `}
        >
          <TextInput
            {...textInputProps}
            // Ensure value is a string, and if it's "0", show empty string so user can type
            value={textInputProps.value?.toString() === '0' ? '' : textInputProps.value?.toString()}
            keyboardType="number-pad"
            maxLength={3}
            placeholderTextColor="#9CA3AF"
            className={`px-4 h-[60px] bg-white text-gray-900 ${className}`}
            onFocus={(e) => {
              setIsFocused(true);
              textInputProps.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              textInputProps.onBlur?.(e);
            }}
          />
        </View>
        {error ? (
          <Text className="text-red-500 text-xs mt-1">{error}</Text>
          ) : minValue && maxValue ? (
          <Text className="text-gray-500 text-xs mt-1">
            Age must be between {minValue}-{maxValue}
          </Text>
          ) : null}

      </View>
    );
  }

  // Default text input (email, password, text, etc.)
  return (
    <View className="mb-6">
      <Text className="text-sm mb-2 text-gray-700">
        {label} {required && '*'}
      </Text>
      <View
        className={`
          border-2 rounded-xl overflow-hidden
          ${isFocused ? 'border-[#007AFF]' : error ? 'border-red-500' : 'border-gray-300'}
        `}
      >
        <TextInput
          {...textInputProps}
          keyboardType={getKeyboardType()}
          maxLength={getMaxLength()}
          secureTextEntry={type === 'password'}
          placeholderTextColor="#9CA3AF"
          className={`px-4 h-[60px] bg-white text-gray-900 ${className}`}
          onFocus={(e) => {
            setIsFocused(true);
            textInputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            textInputProps.onBlur?.(e);
          }}
        />
      </View>
      {error && (
        <Text className="text-red-500 text-xs mt-1">{error}</Text>
      )}
    </View>
  );
};
