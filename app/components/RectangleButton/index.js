import React from 'react';
import { StyleSheet, TouchableOpacity } from 'react-native';

const RectangleButton = ({ onPress, style, children, disabled = false }) => {
    return (
        <TouchableOpacity
            style={[
                styles.rectangle,
                style,
                disabled && styles.disabled,
            ]}
            onPress={!disabled ? onPress : undefined}
            disabled={disabled}
            >
            {children}
        </TouchableOpacity>
    );
};

export default RectangleButton;

const styles = StyleSheet.create({
    rectangle: {
        width: 337,
        height: 51,
        borderRadius: 20,
        flexShrink: 0,
        backgroundColor: '#D9D9D9',
        marginBottom: 16,
        paddingHorizontal: 10,
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    disabled: {
        opacity: 0.6,
    },
});
