import React from 'react';
import { Text as RNText, TextInput as RNTextInput, StyleSheet } from 'react-native';

// Custom Text component with Poppins font
export const Text = (props) => {
  const { style, ...otherProps } = props;
  return <RNText style={[styles.defaultText, style]} {...otherProps} />;
};

// Custom TextInput component with Poppins font
export const TextInput = (props) => {
  const { style, ...otherProps } = props;
  return <RNTextInput style={[styles.defaultInput, style]} {...otherProps} />;
};

const styles = StyleSheet.create({
  defaultText: {
    fontFamily: 'Poppins_400Regular',
  },
  defaultInput: {
    fontFamily: 'Poppins_400Regular',
  },
});
