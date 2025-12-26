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
        // Проверка X
        const xNum = parseFloat(x);
        if (x.trim() === '') {
            newErrors.x = 'X не может быть пустым';
        } else if (isNaN(xNum)) {
            newErrors.x = 'X должно быть числом';
        } else if (xNum < -5 || xNum > 5) {
            newErrors.x = 'X должен быть от -5 до 5';
        }

        // Проверка Y
        if (y < -3 || y > 5) {
            newErrors.y = 'Y должен быть от -3 до 5';
        }
        // Проверка R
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

    return (
        <Card title="Поставить точку" className="h-full">
            <form onSubmit={handleSubmit} className="point-form p-fluid">
                {/* Поле X */}
                <div className="field mb-4">
                    <label htmlFor="x" className="block mb-2 font-semibold">
                        Координата X (-5 ... 5)
                    </label>
                    <InputText
                        id="x"
                        value={x}
                        onChange={(e) => setX(e.target.value)}
                        className={`w-full ${errors.x ? 'p-invalid' : ''}`}
                        placeholder="Например: 2.5"
                        disabled={isSubmitting}
                        keyfilter="num"
                    />
                    {errors.x && (
                        <small className="p-error block mt-1">{errors.x}</small>
                    )}
                </div>

                {/* Слайдер Y */}
                <div className="field mb-4">
                    <label htmlFor="y" className="block mb-2 font-semibold">
                        Координата Y (-3 ... 5)
                    </label>
                    <div className="flex align-items-center gap-3">
                        <span className="text-sm">-3</span>
                        <Slider
                            id="y"
                            value={y}
                            onChange={(e) => setY(e.value)}
                            min={-3}
                            max={5}
                            step={0.1}
                            className="flex-1"
                            disabled={isSubmitting}
                        />
                        <span className="text-sm">5</span>
                    </div>
                    <div className="mt-2 text-center">
                        <span className="text-primary font-bold">Текущее значение: {y.toFixed(2)}</span>
                    </div>
                    {errors.y && (
                        <small className="p-error block mt-1">{errors.y}</small>
                    )}
                </div>

                {/* Поле R */}
                <div className="field">
                    <label htmlFor="r" className="block mb-2 font-semibold">
                        Радиус R (-5 ... 5)
                    </label>
                    <InputText
                        id="r"
                        value={currentR}
                        onChange={handleRChange}

                    />
                    {errors.r && (
                        <small className="p-error block mt-1">{errors.r}</small>
                    )}
                </div>

                {/* Кнопка отправки */}
                <div className="field">
                    <Button
                        type="submit"
                        label={isSubmitting ? 'Проверяем...' : 'Проверить точку'}
                        icon="pi pi-check"
                        className="w-full"
                        disabled={isSubmitting}
                        loading={isSubmitting}
                    />
                </div>

                {/* Ошибка отправки */}
                {errors.submit && (
                    <Message severity="error" text={errors.submit} className="mt-3" />
                )}
            </form>
        </Card>
    );
}

export default PointForm;