import React from "react";
import { Image, View, StyleSheet } from 'react-native';

const ProfilePicture = ({ source, size }) => {
    return (
        <View style={[styles.container, { width: size, height: size, borderRadius: size / 2, borderWidth: 1, borderColor: "#D9D9D9" }]}>
            <Image
                source={source}
                style={[styles.image, { width: size, height: size }]}
                resizeMode="cover"
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
       overflow: 'hidden',
    },
    image: {
       width: '100%',
       height: '100%'
    },
});

export default ProfilePicture;
