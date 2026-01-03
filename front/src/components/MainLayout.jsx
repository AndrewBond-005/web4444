// components/MainLayout.jsx
import React, { useState, useEffect } from 'react';
import PointForm from './PointForm';
import Canvas from './GraphCanvas';
import { useNavigate } from 'react-router-dom'; // Добавьте этот импорт
import ResultsTable from './ResultsTable';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card'; // Импортируем API
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';
import {authAPI, pointsAPI} from "../services/api";


function MainLayout() {
    const [currentR, setCurrentR] = useState(3);
    const [points, setPoints] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const [authChecked, setAuthChecked] = useState(false); // Новое состояние
    useEffect(() => {
        checkAuth();
        loadHistory();
    }, []);
    const checkAuth = async () => {
        try {
            const response = await authAPI.checkAuth();
            if (!response.data.authenticated) {
                // Если не авторизован - редирект на логин
                navigate('/');
                return;
            }
        } catch (error) {
            // Если ошибка - тоже редирект
            console.error('Auth check failed:', error);
            navigate('/');
            return;
        }
        setAuthChecked(true);
    };
    const loadHistory = async () => {
        if (!authChecked) return;
        try {
            setLoading(true);
            const response = await pointsAPI.getHistory();
            setPoints(response.data);
            console.log('History loaded:', response.data.length, 'points');
        } catch (error) {
            if (error.response?.status === 401) {
                window.location.href = './';
            } else {
                console.error('Ошибка загрузки истории:', error);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleClearHistory = async () => {
        try {
            await pointsAPI.clearHistory();
            setPoints([]);
            console.log('History cleared');
        } catch (error) {
            console.error('Ошибка очистки истории:', error);
        }
    };

    const handleCheckPoint = async (x, y, r) => {
        try {
            const response = await pointsAPI.checkPoint(x, y, r);
            console.log("response - ok");
            setPoints(prev => [response.data, ...prev]);
        } catch (error) {
            console.error('Ошибка проверки точки:', error);
        }
    };

    const handleLogout = async () => {
        try {
            await authAPI.logout();
            window.location.href = './';
        } catch (error) {
            console.error('Ошибка выхода:', error);
        }
    };

    return (
        <div className="main-container">
            <Card className="header-card mb-4">
                <div className="flex justify-content-between align-items-center">
                    <div>
                        <h1 className="m-0">Лабораторная работа 4</h1>
                        <p className="text-color-secondary m-0 mt-2">
                            ФИО: Бондаренко Андрей Владимирович<br/>
                            Группа: P3215<br/>
                            Вариант: 300025
                        </p>
                    </div>
                    <Button
                        label="Выйти"
                        icon="pi pi-sign-out"
                        onClick={handleLogout}
                        severity="secondary"
                    />
                </div>
            </Card>

            <div className="grid">
                {/* Форма */}
                <div className="col-12 md:col-6 lg:col-4">
                    <PointForm
                        onCheckPoint={handleCheckPoint}
                        currentR={currentR}
                        onRChange={setCurrentR}
                    />
                </div>

                {/* График */}
                <div className="col-12 md:col-6 lg:col-4">
                    <Card title="График области" className="h-full">
                        <Canvas
                            points={points}
                            currentR={currentR}
                            onPointClick={(x, y) => handleCheckPoint(x, y, currentR)}
                        />
                        <p className="text-center text-sm mt-3">
                            Кликните на графике, чтобы проверить точку
                        </p>
                    </Card>
                </div>

                {/* Таблица */}
                <div className="col-12 lg:col-4">
                    <ResultsTable
                        points={points}
                        onClearHistory={handleClearHistory}
                        loading={loading}
                    />
                </div>
            </div>
        </div>
    );
}

export default MainLayout;