// components/MainLayout.jsx
import React, { useState, useEffect } from 'react';
import PointForm from './PointForm';
import Canvas from './GraphCanvas';
import ResultsTable from './ResultsTable';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import 'primereact/resources/themes/lara-light-indigo/theme.css';
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css';

function MainLayout() {
    const [currentR, setCurrentR] = useState(3);
    const [points, setPoints] = useState([]);
    const [loading, setLoading] = useState(false);

    const handleCheckPoint = async (x, y, r) => {
        try {
            const response = await fetch('/lab4/api/points/check', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: `x=${x}&y=${y}&r=${r}`,
                credentials: 'include'
            });

            if (response.ok) {
                const result = await response.json();
                setPoints(prev => [result, ...prev]);
            }
        } catch (error) {
            console.error('Ошибка проверки точки:', error);
        }
    };

    const handleLogout = async () => {
        try {
            await fetch('/lab4/api/auth/logout', {
                method: 'POST',
                credentials: 'include'
            });
            window.location.href = '/lab4/login';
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
                            ФИО: Иванов Иван Иванович<br />
                            Группа: P3212<br />
                            Вариант: 123456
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
                    <ResultsTable points={points} />
                </div>
            </div>
        </div>
    );
}

export default MainLayout;