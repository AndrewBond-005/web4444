import React, { useState, useEffect } from 'react';
import PointForm from './PointForm';
import Canvas from './GraphCanvas';
import ResultsTable from './ResultsTable';
import { pointsAPI, authAPI } from '../services/api';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';

function MainLayout({ viewport }) {
    const [currentR, setCurrentR] = useState(3);
    const [points, setPoints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadHistory();
    }, []);

    const loadHistory = async () => {
        try {
            const response = await pointsAPI.getHistory();
            setPoints(response.data || []);
        } catch (error) {
            console.error('Ошибка загрузки истории:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleCheckPoint = async (x, y, r) => {
        try {
            const response = await pointsAPI.checkPoint(x, y, r);
            setPoints(prev => [response.data, ...prev]);
        } catch (error) {
            console.error('Ошибка проверки точки:', error);
        }
    };

    const handleLogout = async () => {
        try {
            await authAPI.logout();
            window.location.href = '/lab4/login';
        } catch (error) {
            console.error('Ошибка выхода:', error);
        }
    };

    const handleClearHistory = async () => {
        try {
            await pointsAPI.clearHistory();
            setPoints([]);
        } catch (error) {
            console.error('Ошибка очистки истории:', error);
        }
    };

    return (
        <div className="main-container">
            <Card className="header-card mb-4">
                <div className="flex justify-content-between align-items-center">
                    <div>
                        <h1 className="m-0">Лабораторная работа 4</h1>
                        <p className="text-color-secondary m-0 mt-2">
                            Проверка попадания точки в область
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

            <div className={`grid ${viewport.isMobile ? 'grid-mobile' : ''}`}>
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
                        loading={loading}
                        onClear={handleClearHistory}
                    />
                </div>
            </div>
        </div>
    );
}

export default MainLayout;