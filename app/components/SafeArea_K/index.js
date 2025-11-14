import React, { Children } from 'react';
import { SafeAreaView, StyleSheet } from 'react-native';

const SafeArea_K = ({ children, style={} }) => {
    return(
        <SafeAreaView style={styles.container}>
            {children}
        </SafeAreaView>
    );
}

export default SafeArea_K;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'white',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 10,
    }
});