import React, { useEffect } from 'react';

const AntiCheatGuard = ({ onCheatDetected, isActive }) => {
    useEffect(() => {
        if (!isActive) return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                console.warn("Anti-Cheat Triggered: Tab Hidden");
                onCheatDetected("tab_switch");
            }
        };

        const handleWindowBlur = () => {
            console.warn("Anti-Cheat Triggered: Window Blur");
            onCheatDetected("window_blur");
        };

        document.addEventListener("visibilitychange", handleVisibilityChange);
        window.addEventListener("blur", handleWindowBlur);

        return () => {
            document.removeEventListener("visibilitychange", handleVisibilityChange);
            window.removeEventListener("blur", handleWindowBlur);
        };
    }, [isActive, onCheatDetected]);

    return null; // Logic only component
};

export default AntiCheatGuard;
