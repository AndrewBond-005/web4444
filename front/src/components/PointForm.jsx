import React, { useState } from 'react';
import { InputText } from 'primereact/inputtext';
import { Slider } from 'primereact/slider';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { Message } from 'primereact/message';

function PointForm({ onCheckPoint, currentR, onRChange }) {
    const [x, setX] = useState('');
    const [y, setY] = useState(0);
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validate = () => {
        const newErrors = {};
        const xNum = parseFloat(x);
        if (x.trim() === '') {
            newErrors.x = 'X не может быть пустым';
        } else if (isNaN(xNum)) {
            newErrors.x = 'X должно быть числом';
        } else if (xNum < -5 || xNum > 5) {
            newErrors.x = 'X должен быть от -5 до 5';
        }

        if (y < -3 || y > 5) {
            newErrors.y = 'Y должен быть от -3 до 5';
        }

        const rNum = parseFloat(currentR);
        if (isNaN(rNum)) {
            newErrors.r = 'R должно быть числом';
        } else if (rNum <= 0 || rNum > 5) {
            newErrors.r = 'R должен быть от 0 до 5';
        }
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validate();
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }
        setErrors({});
        setIsSubmitting(true);
        try {
            await onCheckPoint(parseFloat(x), y, parseFloat(currentR));
        } catch (error) {
            setErrors({ submit: 'Ошибка при проверке точки' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRChange = (e) => {
        const value = e.target.value;
        const numValue = parseFloat(value);
        if (!isNaN(numValue)) {
            onRChange(numValue);
        } else if (value === '' || value === '-') {
            onRChange(value);
        }
    };

    const orangeColor = '#e2840e'; // Оранжевый цвет

    return (
        <Card >
            <form onSubmit={handleSubmit}>
                {/* Поле X */}
                <div style={{ marginBottom: '16px' }}>
                    <label
                        htmlFor="x"
                        style={{
                            display: 'block',
                            marginBottom: '8px',
                            fontWeight: '600'
                        }}
                    >
                         X: (-5 ... 5)
                    </label>
                    <InputText
                        id="x"
                        value={x}
                        onChange={(e) => setX(e.target.value)}
                        placeholder="Например: 2.5"
                        disabled={isSubmitting}

                        style={{ width: '100%',borderRadius: '20px', }}
                    />
                    {errors.x && (
                        <small style={{
                            color: '#ef4444',
                            display: 'block',
                            marginTop: '4px'
                        }}>
                            {errors.x}
                        </small>
                    )}
                </div>

                {/* Слайдер Y */}
                <div style={{ marginBottom: '16px' }}>
                    <label htmlFor="y" style={{
                            display: 'block',
                            marginBottom: '8px',
                            fontWeight: '600'
                        }}>
                         Y: {y.toFixed(1)} (-3 ... 5)
                    </label>
                    <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px'
                    }}>
                        <span style={{
                            fontSize: '14px',
                            fontWeight: '600'
                        }}>
                            -3
                        </span>
                        <Slider
                            id="y"
                            value={y}
                            onChange={(e) => setY(e.value)}
                            min={-3}
                            max={5}
                            step={0.1}
                            style={{ flex: 1}}
                            disabled={isSubmitting}
                        />
                        <span style={{
                            fontSize: '14px',
                            fontWeight: '600'
                        }}>
                            5
                        </span>
                    </div>

                    {errors.y && (
                        <small style={{
                            color: '#ef4444',
                            display: 'block',
                            marginTop: '4px'
                        }}>
                            {errors.y}
                        </small>
                    )}
                </div>

                {/* Поле R */}
                <div style={{ marginBottom: '16px' }}>
                    <label
                        htmlFor="r"
                        style={{
                            display: 'block',
                            marginBottom: '8px',

                            fontWeight: '600',

                        }}
                    >
                         R: (0 ... 5)
                    </label>
                    <InputText
                        id="r"
                        value={currentR}
                        onChange={handleRChange}
                        style={{ width: '100%', borderRadius: '20px'}}
                    />
                    {errors.r && (
                        <small style={{
                            color: '#ef4444',
                            display: 'block',
                            marginTop: '4px'
                        }}>
                            {errors.r}
                        </small>
                    )}
                </div>

                {/* Кнопка отправки */}
                <div>
                    <Button
                        type="submit"
                        label='Проверить точку'
                        disabled={isSubmitting}
                        loading={isSubmitting}
                        style={{
                            background: '#fcd9ad',
                            borderColor: '#deb887',
                            color: '#000000',
                            width: '100%'
                        }}
                    />
                </div>

                {/* Ошибка отправки */}
                {errors.submit && (
                    <Message
                        severity="error"
                        text={errors.submit}
                        style={{ marginTop: '12px' }}
                    />
                )}
            </form>
        </Card>
    );
}

export default PointForm;