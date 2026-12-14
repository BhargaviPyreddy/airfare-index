import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
export function useSocket() {
    const [state, setState] = useState({
        connected: false,
        national: null,
        routes: [],
        lastUpdated: null,
        spikeAlert: null,
        isFlashingGreen: false,
        isFlashingRed: false,
    });
    useEffect(() => {
        // Socket.IO remains available for the local server; Vercel uses polling-friendly REST APIs.
        if (window.location.hostname !== 'localhost') {
            setState((prev) => ({ ...prev, connected: true }));
            return;
        }
        const socketUrl = 'http://localhost:3001';
        const socket = io(socketUrl, {
            transports: ['websocket', 'polling'],
            reconnectionAttempts: 10,
        });
        socket.on('connect', () => {
            setState((prev) => ({ ...prev, connected: true }));
        });
        socket.on('disconnect', () => {
            setState((prev) => ({ ...prev, connected: false }));
        });
        socket.on('index:update', (data) => {
            setState((prev) => {
                const prevIndex = prev.national?.currentIndex ?? data.national.currentIndex;
                const newIndex = data.national.currentIndex;
                const isUp = newIndex > prevIndex;
                const isDown = newIndex < prevIndex;
                return {
                    ...prev,
                    national: data.national,
                    routes: data.routes,
                    lastUpdated: new Date(data.timestamp),
                    isFlashingGreen: isDown, // lower index = green (cheaper airfare)
                    isFlashingRed: isUp, // higher index = red (higher inflation)
                };
            });
            // Clear pulse after 1.5s
            setTimeout(() => {
                setState((prev) => ({ ...prev, isFlashingGreen: false, isFlashingRed: false }));
            }, 1500);
        });
        socket.on('fare:spike', (alert) => {
            setState((prev) => ({
                ...prev,
                spikeAlert: alert,
            }));
        });
        return () => {
            socket.disconnect();
        };
    }, []);
    const clearSpikeAlert = () => {
        setState((prev) => ({ ...prev, spikeAlert: null }));
    };
    return { ...state, clearSpikeAlert };
}
