import { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

export function useSocket() {
    const [energyData, setEnergyData] = useState(null);
    const [history, setHistory] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [connected, setConnected] = useState(false);
    const socketRef = useRef(null);

    useEffect(() => {
        const socket = io(SOCKET_URL, { transports: ['websocket'] });
        socketRef.current = socket;

        socket.on('connect', () => setConnected(true));
        socket.on('disconnect', () => setConnected(false));

        socket.on('energy_data', (data) => {
            setEnergyData(data);
            setHistory(prev => {
                const next = [...prev, { t: data.timestamp, p: data.power, e: data.energy }];
                return next.slice(-120); // keep 120 points
            });
        });

        socket.on('history', (h) => setHistory(h));

        socket.on('alert', (alert) => {
            setAlerts(prev => [alert, ...prev].slice(0, 50));
        });

        socket.on('alerts_cleared', () => setAlerts([]));

        return () => socket.disconnect();
    }, []);

    return { energyData, history, alerts, setAlerts, connected, socket: socketRef.current };
}
