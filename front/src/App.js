import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import MainLayout from './components/MainLayout';
import { useViewport } from './utils/viewport';
import { authAPI } from './services/api';
import './styles.css';

// Компонент для защищённых маршрутов
const PrivateRoute = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(null);

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            await authAPI.getCurrentUser();
            setIsAuthenticated(true);
        } catch {
            setIsAuthenticated(false);
        }
    };

    if (isAuthenticated === null) {
        return <div className="loading">Загрузка...</div>;
    }

    return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
    const viewport = useViewport();
    const layoutClass = viewport.isMobile ? 'layout-mobile' :
        viewport.isTablet ? 'layout-tablet' : 'layout-desktop';

    return (
        <BrowserRouter basename="/lab4">
            <div className={`app ${layoutClass}`}>
                <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route
                        path="/main"
                        element={
                            <PrivateRoute>
                                <MainLayout viewport={viewport} />
                            </PrivateRoute>
                        }
                    />
                    <Route path="/" element={<Navigate to="/login" />} />
                    <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
            </div>
        </BrowserRouter>
    );
}

export default App;