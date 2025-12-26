import Canvas from "./GraphCanvas";
import PointForm from "./PointForm";
import {useEffect, useState} from "react";
import ResultsTable from "./ResultsTable";

function Main() {
    const [currentR, setCurrentR] = useState(3);
    const [points, setPoints] = useState([]);
    // Убираем user, loading - не критично для лабы

    // Просто загружаем историю
    useEffect(() => {
        fetch('./api/points/history')
            .then(r => r.json())
            .then(setPoints);
    }, []);

    // Простая функция проверки
    const checkPoint = async (x, y) => {
        const response = await fetch('./api/points/check', {
            method: 'POST',
            headers: {'Content-Type': 'application/x-www-form-urlencoded'},
            body: `x=${x}&y=${y}&r=${currentR}`
        });

        const result = await response.json();
        setPoints(prev => [result, ...prev]); // Добавляем в начало
    };

    // Простой выход
    const logout = () => {
        fetch('./api/auth/logout');
        window.location = '/login';
    };

    return (
        <div className="main">
            <h1>Лабораторная работа 4</h1>
            <button onClick={logout}>Выйти</button>

            <PointForm
                onCheck={checkPoint}
                currentR={currentR}
                onRChange={setCurrentR}
            />

            <Canvas
                points={points}
                currentR={currentR}
                onPointClick={checkPoint}
            />

            <ResultsTable points={points} />
        </div>
    );
}
export default Main;