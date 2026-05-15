import { useEffect, useRef } from 'react';

export function useAnimatedNumber(value) {
    const ref = useRef(null);

    useEffect(() => {
        if (!ref.current) return;
        ref.current.classList.remove('number-tick');
        // Force reflow
        void ref.current.offsetWidth;
        ref.current.classList.add('number-tick');
    }, [value]);

    return ref;
}

export function formatPower(watts) {
    if (watts >= 1000) return `${(watts / 1000).toFixed(2)} kW`;
    return `${watts.toFixed(0)} W`;
}

export function formatTime(isoString) {
    if (!isoString) return '';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function formatTimeShort(isoString) {
    if (!isoString) return '';
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
