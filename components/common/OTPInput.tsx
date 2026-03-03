import React, { useRef, useState, useEffect } from 'react';
import { View, TextInput, Pressable, StyleSheet } from 'react-native';

interface OTPInputProps {
  length: number;
  value: string;
  onChange: (value: string) => void;
}

export const OTPInput: React.FC<OTPInputProps> = ({ length, value, onChange }) => {
  const inputRefs = useRef<(TextInput | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  // Auto-focus first empty input
  useEffect(() => {
    const firstEmptyIndex = value.split('').findIndex((digit) => !digit);
    if (firstEmptyIndex !== -1) {
      inputRefs.current[firstEmptyIndex]?.focus();
    } else if (value.length === 0) {
      inputRefs.current[0]?.focus();
    }
  }, []);

  const handleChange = (index: number, text: string) => {
    // Only allow digits
    if (!/^\d*$/.test(text)) return;

    const newOTP = value.split('');
    newOTP[index] = text.slice(-1);
    const newValue = newOTP.join('');
    onChange(newValue);

    // Auto-focus next input
    if (text && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (index: number, key: string) => {
    // Handle backspace
    if (key === 'Backspace') {
      if (!value[index] && index > 0) {
        // Move to previous input if current is empty
        inputRefs.current[index - 1]?.focus();
      } else {
        // Clear current input
        const newOTP = value.split('');
        newOTP[index] = '';
        onChange(newOTP.join(''));
      }
    }
  };

  // Handle tap on container - focus first empty or first input
  const handleContainerPress = () => {
    const firstEmptyIndex = value.split('').findIndex((digit) => !digit);
    if (firstEmptyIndex !== -1) {
      inputRefs.current[firstEmptyIndex]?.focus();
    } else {
      inputRefs.current[0]?.focus();
    }
  };

  return (
    <Pressable onPress={handleContainerPress}>
      <View className="flex-row gap-3 justify-center">
        {Array.from({ length }).map((_, index) => (
          <TextInput
            key={index}
            ref={(el) => (inputRefs.current[index] = el)}
            keyboardType="number-pad"
            maxLength={1}
            value={value[index] || ''}
            onChangeText={(text) => handleChange(index, text)}
            onKeyPress={({ nativeEvent: { key } }) => handleKeyPress(index, key)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(null)}
            selectTextOnFocus  // ✅ Select existing digit when focused
            className={`
              w-14 h-16 text-center text-2xl bg-transparent
              ${focusedIndex === index ? 'border-[#007AFF]' : 'border-gray-300'}
            `}
            style={[
              styles.input,
              focusedIndex === index && styles.inputFocused,
            ]}
          />
        ))}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  input: {
    borderBottomWidth: 4,
    borderBottomColor: '#D1D5DB', // gray-300
    fontSize: 24,
    textAlign: 'center',
  },
  inputFocused: {
    borderBottomColor: '#007AFF',
  },
});
