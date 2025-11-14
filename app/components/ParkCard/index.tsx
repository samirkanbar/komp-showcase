import React from "react";
import { View, Text, StyleSheet, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

type ParkCardProps = {
    name: string;
    location: string;
    sports?: string[];
    pictureUrl: string;
};

const ParkCard: React.FC<ParkCardProps> = ({ name, location, sports, pictureUrl }) => {
    return(
        <View style={styles.card}>
            <Image 
                source={{ uri: pictureUrl }}
                style={styles.image}
            />
            <LinearGradient
                colors={["rgba(255,255,255,1)", "rgba(255,255,255,0)"]}
                start={{ x: 0.5, y: 0.8 }}
                end={{ x: 0.5, y: 0 }}
                style={styles.gradient}
            />
            <View style={styles.rowContainer}>
                <View style={{flex: 1, alignItems: "flex-start"}}>
                    <Text style={styles.title}>{name}</Text>
                </View>
            </View>
        </View>
    )
};

export default ParkCard;

const styles = StyleSheet.create({
    card: {
        justifyContent: "flex-end",
        alignItems: "flex-start",
        height: 135,
        width: 350,
        backgroundColor: "#F87907",
        borderWidth: 1,
        borderColor: "#F87907",
        margin: 10,
        borderRadius: 25,
        overflow: "hidden",
    },
    title: {
        color: '#F87907',
        fontSize: 18,
        fontWeight: 'bold',
        padding: 10,
        textShadowColor: '#FFF',
        textShadowOffset: { width: -1.5, height: 1 },
        textShadowRadius: 1
    },
    gradient: {
        position: 'absolute',
        bottom: 0,
        height: 80,
        width: '100%',
    },
    rowContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%'
    },
    image: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
    }
})