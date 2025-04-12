import React, { useEffect, useRef } from "react";
import { Animated, View } from "react-native";

const SplashScreen = () => {
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 2000, 
            useNativeDriver: true,
        }).start();
    }, [fadeAnim]);

    return (
        <View  className="flex flex-1 justify-center items-center bg-primary">
            <Animated.Image
                source={require("../assets/images/icon.png")} 
                style={{
                    opacity: fadeAnim,
                    width: 150,
                    height: 150,
                    borderRadius: 75, 
                }}
            />
        </View>
    );
};

export default SplashScreen;