import React from 'react';
import { Pressable, Text, ActivityIndicator } from 'react-native';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  isLoading?: boolean;
  className?: string;
}

const BASE_CLASSES = "py-3 px-6 rounded-xl font-semibold shadow-md active:opacity-80 transition-opacity duration-200 justify-center items-center";
const TEXT_CLASSES = "text-center text-lg";

export const Button: React.FC<ButtonProps> = ({ 
  title, 
  onPress, 
  variant = 'primary', 
  disabled = false,
  isLoading = false,
  className = ''
}) => {
  let buttonClasses = '';
  let textClasses = TEXT_CLASSES;
  let indicatorColor = 'white';

  switch (variant) {
    case 'primary':
      buttonClasses = "bg-green-600 shadow-green-400/50";
      textClasses += " text-white";
      indicatorColor = 'white';
      break;
    case 'secondary':
      buttonClasses = "bg-gray-200 border border-gray-300 shadow-none";
      textClasses += " text-gray-700";
      indicatorColor = '#4B5563';
      break;
    case 'danger':
      buttonClasses = "bg-red-600 shadow-red-400/50";
      textClasses += " text-white";
      indicatorColor = 'white';
      break;
    case 'ghost':
      buttonClasses = "bg-transparent shadow-none";
      textClasses += " text-green-600 underline";
      indicatorColor = '#059669';
      break;
  }
  
  const isDisabledOrLoading = disabled || isLoading;
  const disabledClasses = isDisabledOrLoading ? "opacity-60 bg-gray-400 shadow-none" : "";

  const finalButtonClasses = `${BASE_CLASSES} ${buttonClasses} ${disabledClasses} ${className}`;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabledOrLoading}
      className={finalButtonClasses}
    >
      {isLoading ? (
        <ActivityIndicator size="small" color={indicatorColor} />
      ) : (
        <Text className={textClasses}>
          {title}
        </Text>
      )}
    </Pressable>
  );
};