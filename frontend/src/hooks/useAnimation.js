import { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

export const useFadeIn = (duration = 500, delay = 0) => {
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration,
            delay,
            useNativeDriver: true,
        }).start();
    }, [duration, delay]);

    return fadeAnim;
};

export const useScaleIn = (initialScale = 0.3, duration = 500, delay = 0) => {
    const scaleAnim = useRef(new Animated.Value(initialScale)).current;

    useEffect(() => {
        Animated.spring(scaleAnim, {
            toValue: 1,
            friction: 4,
            tension: 40,
            delay,
            useNativeDriver: true,
        }).start();
    }, [initialScale, delay]);

    return scaleAnim;
};

export const useSlideIn = (initialValue = 50, duration = 500, delay = 0) => {
    const slideAnim = useRef(new Animated.Value(initialValue)).current;

    useEffect(() => {
        Animated.timing(slideAnim, {
            toValue: 0,
            duration,
            delay,
            useNativeDriver: true,
        }).start();
    }, [initialValue, duration, delay]);

    return slideAnim;
};
