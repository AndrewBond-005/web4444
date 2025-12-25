// utils/viewport.js
import { useState, useEffect } from 'react';

export const useViewport = () => {
    const [deviceType, setDeviceType] = useState(() => {
        return getDeviceType(window.innerWidth);
    });

    useEffect(() => {
        const handleResize = () => {
            setDeviceType(getDeviceType(window.innerWidth));
        };

        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return {
        deviceType,
        isMobile: deviceType === 'mobile',
        isTablet: deviceType === 'tablet',
        isDesktop: deviceType === 'desktop'
    };
};

const getDeviceType = (width) => {
    if (width < 661) return 'mobile';
    if (width < 1192) return 'tablet';
    return 'desktop';
};

// Хелпер для CSS классов
export const getLayoutClass = (deviceType) => {
    return `layout-${deviceType}`;
};