import React from 'react';
import { 
  TextInput, 
  View, 
  Text, 
  TextInputProps, 
  KeyboardTypeOptions 
} from 'react-native';

interface InputProps extends TextInputProps {
  label: string;
  errorMessage?: string;
  keyboardType?: KeyboardTypeOptions;
}

const INPUT_BASE_CLASSES = "w-full p-3 border-2 rounded-lg text-base bg-white focus:border-green-600";
const LABEL_CLASSES = "text-sm font-medium text-gray-700 mb-1";
const ERROR_TEXT_CLASSES = "text-xs text-red-500 mt-1";

export const Input = React.forwardRef<TextInput, InputProps>(
  ({ label, errorMessage, keyboardType = 'default', className, ...rest }, ref) => {
    
    const borderClass = errorMessage 
      ? "border-red-500" 
      : "border-gray-300";

    return (
      <View className={`w-full mb-4 ${className}`}>
        <Text className={LABEL_CLASSES}>
          {label}
        </Text>
        
        <TextInput
          ref={ref}
          className={`${INPUT_BASE_CLASSES} ${borderClass}`}
          placeholderTextColor="#9CA3AF"
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
          {...rest}
        />

        {errorMessage ? (
          <Text className={ERROR_TEXT_CLASSES}>
            {errorMessage}
          </Text>
        ) : null}
      </View>
    );
  }
);

Input.displayName = 'Input';