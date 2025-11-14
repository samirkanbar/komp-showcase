import React from 'react';
import { TextInput, StyleSheet } from 'react-native';

const Input = ({ placeholder, secureTextEntry, value, onChangeText, style, disableAutoCaps = false, disableAutoCorrect = false, ...props }) => {
    return (
      <TextInput
        style={[styles.input, style]}
        {...props}
        placeholder={placeholder}
        secureTextEntry={secureTextEntry}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize={disableAutoCaps ? 'none' : 'sentences'}
        autoCorrect={disableAutoCorrect}
      />
    );
  };

  const styles = StyleSheet.create({
    input: {
      width: 337,
      height: 51,
      borderRadius: 20,
      backgroundColor: '#D9D9D9',
      paddingHorizontal: 10,
      marginBottom: 16
    },
  });

  export default Input;