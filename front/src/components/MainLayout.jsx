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
import {getLayoutClass, useViewport} from "../utils/viewport";


function MainLayout() {
    const [currentR, setCurrentR] = useState(3);
    const [points, setPoints] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { deviceType, isMobile, isTablet, isDesktop } = useViewport();
    const layoutClass = getLayoutClass(deviceType);


    useEffect(() => {
       checkAuth();
        //setPoints(prev => [{x:2,y:3,r:4,hit:true,time:223,checkTime:789}, ...prev]);
       //setPoints(prev => [{x:2,y:2,r:4,hit:false,time:223,checkTime:789}, ...prev]);

        loadHistory();
    }, []);
    const checkAuth = async () => {
        try {
            const response = await authAPI.checkAuth();
            if (!response.data.authenticated) {
                navigate('/');
                return;
            }
        } catch (error) {
            console.error('Auth check failed:', error);
            navigate('/');
            return;
        }
        setAuthChecked(true);
    };
    const loadHistory = async () => {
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
    const handleCheckPoint = async (x, y, r,v) => {
        try {
            const response = await pointsAPI.checkPoint(x, y, r,v);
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
        <div className="main-container" >
            <Card className="header-card ">
                <div className="flex justify-content-between align-items-center posabs"
                    style={{
                    backgroundColor: 'rgba(255,201,133,0)',
                        border:"none"
                }}>
                    <div style={{margin: 20}}>
                        <h1 className="m-1">Лабораторная работа 4</h1>
                        <h3 style={{}}>
                            ФИО: Бондаренко Андрей Владимирович<br/>
                            Группа: P3215<br/>
                            Вариант: 300025
                        </h3>
                    </div>
                    <Button className={`out ${layoutClass}`}
                        label="Выйти"
                        onClick={handleLogout}
                        style={{
                            color:'#000000',
                        }}
                    />
                </div>
            </Card>

            <div className="grid bg-none">
                <div className="point-form-container">
                    <PointForm
                        onCheckPoint={handleCheckPoint}
                        currentR={currentR}
                        onRChange={setCurrentR}
                    />
                </div>

                <div className="canvas-container">
                        <Canvas
                            points={points}
                            currentR={currentR}
                            onPointClick={(x, y) => handleCheckPoint(x, y, currentR, false)}
                        />
                </div>

                <div className="results-table-container">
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