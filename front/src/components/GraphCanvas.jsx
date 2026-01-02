import React, { useRef, useEffect, useState } from 'react';

const Canvas = ({ currentR, points = [], onPointClick }) => {
    const canvasRef = useRef(null);
    const [ctx, setCtx] = useState(null);
    const [canvasState, setCanvasState] = useState({
        x0: 0, y0: 0, r0: 0, R: 3, width: 0, height: 0
    });

    // Настройки цветов (можно сделать тему)
    const colors = {
        shape: "#0f01caff",
        shapeBorder: "#007bffff",
        text: "#ffffffff",
        axis: "#c6c6c6ff",
        isHit: "#0ea800ff",
        noHit: "#9c0000ff",
        pointBorder: "#ffffffff"
    };

    // 1. Инициализация при монтировании
    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        setCtx(context);

        const width = canvas.width;
        const height = canvas.height;
        const x0 = width / 2;
        const y0 = height / 2;
        const r0 = x0 * 0.7;

        setCanvasState({ x0, y0, r0, R: currentR, width, height });

        // Рисуем область один раз
        drawArea(context, { x0, y0, r0, R: currentR, width, height });
    }, []); // Только при монтировании!

    // 2. При изменении R - перерисовываем область
    useEffect(() => {
        if (!ctx) return;

        const { x0, y0, r0, width, height } = canvasState;

        // Очищаем и перерисовываем область
        ctx.clearRect(0, 0, width, height);
        drawArea(ctx, { ...canvasState, R: currentR });

        // Перерисовываем все сохранённые точки
        points.forEach(point => {
            drawPoint(ctx, point, { ...canvasState, R: currentR });
        });

        // Обновляем R в состоянии
        setCanvasState(prev => ({ ...prev, R: currentR }));
    }, [currentR,points]); // Только при изменении R!

    // 3. При добавлении новой точки - рисуем только её
    useEffect(() => {
        if (!ctx || points.length === 0) return;

        // Берём последнюю добавленную точку
        const lastPoint = points[points.length - 1];

        // Рисуем только эту точку (не перерисовываем всё!)
        drawPoint(ctx, lastPoint, canvasState);
    }, [points.length]); // Только при изменении количества точек

    // Функции рисования (практически без изменений из твоего кода)
    const drawArea = (ctx, { x0, y0, r0, R, width, height }) => {
        // Координатные оси
        ctx.strokeStyle = colors.axis;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.lineTo(width, y0);
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0, height);
        ctx.stroke();

        // Твоя область (четверть круга + треугольник + прямоугольник)
        ctx.strokeStyle = colors.shapeBorder;
        ctx.fillStyle = colors.shape;
        ctx.globalAlpha = 0.6;

        // Четверть круга
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.arc(x0, y0, r0, Math.PI/2, Math.PI, false);
        ctx.lineTo(x0, y0);
        ctx.fill();
        ctx.stroke();

        // Треугольник
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0, y0 - r0 / 2);
        ctx.lineTo(x0 - r0, y0);
        ctx.lineTo(x0, y0);
        ctx.fill();
        ctx.stroke();

        // Прямоугольник
        ctx.beginPath();
        ctx.fillRect(x0, y0, r0 / 2, -r0);
        ctx.strokeRect(x0, y0, r0 / 2, -r0);

        // Восстанавливаем прозрачность
        ctx.globalAlpha = 1.0;

        // Рисуем подписи осей
        drawLabels(ctx, { x0, y0, r0, R });
    };

    const drawPoint = (ctx, point, { x0, y0, r0, R }) => {
        const { x, y, hit } = point;

        // Конвертируем координаты графика в пиксели
        const pixelX = x0 + (x * r0) / R;
        const pixelY = y0 - (y * r0) / R;

        ctx.beginPath();
        ctx.arc(pixelX, pixelY, 4, 0, Math.PI * 2);
        ctx.fillStyle = hit ? colors.isHit : colors.noHit;
        ctx.fill();

        // Обводка точки
        ctx.lineWidth = 1;
        ctx.strokeStyle = colors.pointBorder;
        ctx.stroke();
    };

    const drawLabels = (ctx, { x0, y0, r0, R }) => {
        ctx.fillStyle = colors.text;
        ctx.font = "12px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // Подписи по оси X
        for (let i = -2; i <= 2; i++) {
            if (i !== 0) {
                const value = (R / 2) * i;
                const x = x0 + (r0 * i) / 2;
                ctx.fillText(value.toString(), x, y0 + 15);
            }
        }

        // Подписи по оси Y
        for (let i = -2; i <= 2; i++) {
            if (i !== 0) {
                const value = (R / 2) * i;
                const y = y0 - (r0 * i) / 2;
                ctx.fillText(value.toString(), x0 - 15, y);
            }
        }

        // Подписи осей
        ctx.fillText("X", canvasState.width - 10, y0 - 10);
        ctx.fillText("Y", x0 + 10, 10);
    };

    // Обработчик клика по canvas
    const handleCanvasClick = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();

        // Координаты клика относительно canvas
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;

        const { x0, y0, r0, R } = canvasState;

        // Конвертируем пиксели в координаты графика
        const graphX = ((clickX - x0) * R) / r0;
        const graphY = ((y0 - clickY) * R) / r0;

        // Округляем для точности
        const roundedX = Math.round(graphX * 100) / 100;
        const roundedY = Math.round(graphY * 100) / 100;

        // Вызываем колбэк с родителя
        onPointClick(roundedX, roundedY);
    };

    return (
        <canvas
            ref={canvasRef}
            width={400}
            height={400}
            onClick={handleCanvasClick}
            style={{
                border: '1px solid #ccc',
                cursor: 'crosshair',
                display: 'block',
                margin: '0 auto'
            }}
        />
    );
};

export default Canvas;