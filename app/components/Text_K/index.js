import React from "react";
import { Text, TextProps, StyleSheet } from "react-native";

const Text_K = ({ style, children, ...props }) => {
  return (
    <Text style={[styles.defaultText, style]} {...props}>
      {children}
    </Text>
  );
};

const styles = StyleSheet.create({
  defaultText: {
    fontFamily: "Poppins_400Regular",
    fontSize: 16,
    color: "#000",
  },
  boldText: {
    fontFamily: 'Poppins_700Bold',
    fontSize: 16,
    color: '#000'
  }
});

export default Text_K;
