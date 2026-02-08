import { useState, useEffect, useCallback, useRef } from 'react';

export const useCountdown = (initialSeconds) => {
    const [seconds, setSeconds] = useState(initialSeconds);
    const [isActive, setIsActive] = useState(false);
    const timerRef = useRef(null);

    const start = useCallback(() => {
        setIsActive(true);
    }, []);

    const reset = useCallback((newSeconds = initialSeconds) => {
        setSeconds(newSeconds);
        setIsActive(true);
    }, [initialSeconds]);

    const stop = useCallback(() => {
        setIsActive(false);
        if (timerRef.current) clearInterval(timerRef.current);
    }, []);

    useEffect(() => {
        if (isActive && seconds > 0) {
            timerRef.current = setInterval(() => {
                setSeconds(prev => prev - 1);
            }, 1000);
        } else if (seconds === 0) {
            setIsActive(false);
            if (timerRef.current) clearInterval(timerRef.current);
        }

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [isActive, seconds]);

    const formattedTime = `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}`;

    return {
        seconds,
        isActive,
        start,
        reset,
        stop,
        formattedTime
    };
};
