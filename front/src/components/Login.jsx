// components/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        // Валидация
        if (isRegisterMode) {
            if (password !== confirmPassword) {
                setError('Пароли не совпадают');
                return;
            }
            if (password.length < 3) {
                setError('Пароль должен быть не менее 3 символов');
                return;
            }
        }

        try {
            const endpoint = isRegisterMode ? './api/auth/register' : './api/auth/login';
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
                credentials: 'include'
            });

            if (response.ok) {
                if (isRegisterMode) {
                    setSuccess('Регистрация успешна! Теперь вы можете войти.');
                    // Очищаем поля и переключаем на вход
                    setPassword('');
                    setConfirmPassword('');
                    setIsRegisterMode(false);
                } else {
                    navigate('/main');
                }
            } else {
                const data = await response.json();
                setError(data.error || (isRegisterMode ? 'Ошибка регистрации' : 'Ошибка входа'));
            }
        } catch (err) {
            setError('Нет соединения с сервером');
            console.error('Auth error:', err);
        }
    };

    const toggleMode = () => {
        setIsRegisterMode(!isRegisterMode);
        setError('');
        setSuccess('');
        setPassword('');
        setConfirmPassword('');
    };

    return (
        <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
            backgroundColor: '#f5f5f5'
        }}>
            <div style={{
                background: 'white',
                padding: '2rem',
                borderRadius: '10px',
                boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                width: '400px'
            }}>
                <h2 style={{textAlign: 'center'}}>Лабораторная работа 4</h2>
                <p style={{textAlign: 'center'}}>
                    ФИО: Бондаренко Андрей Владимирович<br/>
                    Группа: P3215<br/>
                    Вариант: 300025
                </p>

                <h3 style={{textAlign: 'center', marginBottom: '1.5rem'}}>
                    {isRegisterMode ? 'Регистрация' : 'Вход'}
                </h3>

                <form onSubmit={handleSubmit}>
                    <div style={{marginBottom: '1rem'}}>
                        <label style={{display: 'block', marginBottom: '0.5rem'}}>
                            Логин:
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            style={{width: '100%', padding: '0.5rem'}}
                            required
                            minLength="3"
                        />
                    </div>

                    <div style={{marginBottom: '1rem'}}>
                        <label style={{display: 'block', marginBottom: '0.5rem'}}>
                            Пароль:
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            style={{width: '100%', padding: '0.5rem'}}
                            required
                            minLength="3"
                        />
                    </div>

                    {isRegisterMode && (
                        <div style={{marginBottom: '1rem'}}>
                            <label style={{display: 'block', marginBottom: '0.5rem'}}>
                                Подтвердите пароль:
                            </label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                style={{width: '100%', padding: '0.5rem'}}
                                required
                                minLength="3"
                            />
                        </div>
                    )}

                    {error && (
                        <div style={{
                            color: 'red',
                            marginBottom: '1rem',
                            padding: '0.5rem',
                            background: '#ffe6e6',
                            borderRadius: '4px'
                        }}>
                            {error}
                        </div>
                    )}

                    {success && (
                        <div style={{
                            color: 'green',
                            marginBottom: '1rem',
                            padding: '0.5rem',
                            background: '#e6ffe6',
                            borderRadius: '4px'
                        }}>
                            {success}
                        </div>
                    )}

                    <button
                        type="submit"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: isRegisterMode ? '#28a745' : '#007bff',
                            color: 'white',
                            border: 'none',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            marginBottom: '1rem',
                            fontWeight: 'bold'
                        }}
                    >
                        {isRegisterMode ? 'Зарегистрироваться' : 'Войти'}
                    </button>

                    <div style={{textAlign: 'center'}}>
                        <button
                            type="button"
                            onClick={toggleMode}
                            style={{
                                background: 'none',
                                border: 'none',
                                color: '#007bff',
                                cursor: 'pointer',
                                textDecoration: 'underline'
                            }}
                        >
                            {isRegisterMode
                                ? 'Уже есть аккаунт? Войти'
                                : 'Нет аккаунта? Зарегистрироваться'}
                        </button>
                    </div>
                </form>

                {!isRegisterMode && (
                    <div style={{
                        marginTop: '2rem',
                        padding: '1rem',
                        background: '#f8f9fa',
                        borderRadius: '5px',
                        fontSize: '0.9rem'
                    }}>
                        <p style={{margin: 0}}>
                            <strong>Тестовый аккаунт:</strong><br/>
                            Логин: <code>test</code><br/>
                            Пароль: <code>test</code>
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Login;