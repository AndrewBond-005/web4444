import React, { useRef, useEffect, useState } from 'react';

const Canvas = ({ currentR, points = [], onPointClick }) => {
    const canvasRef = useRef(null);
    const [ctx, setCtx] = useState(null);
    const [canvasState, setCanvasState] = useState({
        x0: 0, y0: 0, r0: 0, R: 3, width: 0, height: 0
    });

    const colors = {
        shape: "#0f01caff",
        shapeBorder: "#007bffff",
        text: "#000000",
        axis: "#808080",
        isHit: "#0ea800ff",
        noHit: "#9c0000ff",
        pointBorder: "#000000"
    };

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
        drawArea(context, { x0, y0, r0, R: currentR, width, height });
    }, []);

    useEffect(() => {
        if (!ctx) return;
        const { x0, y0, r0, width, height } = canvasState;
        ctx.clearRect(0, 0, width, height);
        drawArea(ctx, { ...canvasState, R: currentR });
        points.forEach(point => {
            drawPoint(ctx, point, { ...canvasState, R: currentR });
        });
        setCanvasState(prev => ({ ...prev, R: currentR }));
    }, [currentR,points]);

    useEffect(() => {
        if (!ctx || points.length === 0) return;
        const lastPoint = points[points.length - 1];
        drawPoint(ctx, lastPoint, canvasState);
    }, [points.length]);

    function drawSticks(ctx, { x0, y0, r0, R }) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = colors.axis;
        ctx.font = "12px Arial";
        let l = 4;
        for (let i = -2; i <= 2; i += 1) {
            if (i !== 0) {
                drawArrow(ctx,x0 + r0 * i / 2, y0, l, Math.PI/ 2, 0);
            }
        }
        for (let i = -2; i <= 2; i += 1) {
            if (i !== 0) {
                drawArrow(ctx,x0, y0 + r0 * i / 2, l, Math.PI/ 2, Math.PI / 2);
            }
        }
    }

    const drawArea = (ctx, { x0, y0, r0, R, width, height }) => {
        ctx.strokeStyle = colors.axis;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, y0);
        ctx.lineTo(width, y0);
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0, height);
        ctx.stroke();

        ctx.strokeStyle = colors.shapeBorder;
        ctx.fillStyle = colors.shape;
        ctx.globalAlpha = 0.6;

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.arc(x0, y0, r0/2, R>=0?0:Math.PI, R>=0?Math.PI/2:3*Math.PI/2, false);
        ctx.lineTo(x0, y0);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.lineTo(x0, R>=0?y0-r0:y0+r0);
        ctx.lineTo(((R>=0)?(x0-r0/2):(x0+r0/2)), y0);
        ctx.lineTo(x0, y0);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.fillRect(x0, y0, R>=0?-r0/2:r0/2, R>=0?r0:-r0);
        ctx.strokeRect(x0, y0, R>=0?-r0/2:r0/2, R>=0?r0:-r0);

        ctx.globalAlpha = 1.0;
        ctx.strokeStyle = colors.axis;
        drawArrow(ctx,x0, 0, 10, Math.PI / 6, Math.PI / 2);
        drawArrow(ctx,width, y0, 10, Math.PI / 6, 0);
        drawLabels(ctx, { x0, y0, r0, R });
        drawSticks(ctx, { x0, y0, r0, R })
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
    const drawArrow=(ctx,x, y, l, direction, angle) =>{
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - l * Math.cos(-angle - direction),
            y - l * Math.sin(-angle - direction));
        ctx.moveTo(x, y);
        ctx.lineTo(x - l * Math.cos(-angle + direction),
            y - l * Math.sin(-angle + direction));
        ctx.stroke();
    }
    const drawLabels = (ctx, { x0, y0, r0, R }) => {
        ctx.fillStyle = colors.text;
        ctx.font = "14px Arial";
        ctx.textAlign = "center";
        ctx.fontStyle="bold";
        ctx.textBaseline = "middle";
        for (let i = -2; i <= 2; i++) {
            if (i !== 0) {
                const value = (R / 2) * i;
                const x = x0 + (r0 * i) / 2;
                ctx.fillText(value.toString(), x, y0 + 15);
            }
        }
        for (let i = -2; i <= 2; i++) {
            if (i !== 0) {
                const value = (R / 2) * i;
                const y = y0 - (r0 * i) / 2;
                ctx.fillText(value.toString(), x0 - 15, y);
            }
        }
        ctx.fillText("X", canvasState.width - 15, y0 + 10);
        ctx.fillText("Y", x0 + 10, 10);
        ctx.fillText("X", x0 + canvasState.width+190, y0 + 10);
    };
    const handleCanvasClick = (e) => {
        const canvas = canvasRef.current;
        const rect = canvas.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const clickY = e.clientY - rect.top;
        const { x0, y0, r0, R } = canvasState;
        let graphX = ((clickX - x0) * R) / r0;
        let graphY = ((y0 - clickY) * R) / r0;
        graphX = Math.round(graphX * 100) / 100;
        graphY = Math.round(graphY * 100) / 100;
        onPointClick(graphX, graphY);
    };

    return (
        <canvas
            ref={canvasRef}
            width={400}
            height={400}
            onClick={handleCanvasClick}
            style={{
                border: '4px solid #ffd49b',
                borderRadius: '20px',
                cursor: 'crosshair',
                display: 'block',
                margin: '0 auto',
                backgroundColor: "rgba(252,235,212,0.24)"
            }}
        />
    );
};

export default Canvas;