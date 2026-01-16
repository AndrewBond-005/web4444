import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {authAPI} from "../services/api";
import {getLayoutClass, useViewport} from "../utils/viewport";

const Login = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isRegisterMode, setIsRegisterMode] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const navigate = useNavigate();
    const { deviceType, isMobile, isTablet, isDesktop } = useViewport();
    const layoutClass = getLayoutClass(deviceType);


    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        if (!username || username.trim().length < 3) {
            setError('Логин должен быть не менее 3 символов');
            return;
        }
        if (!password || password.length < 3) {
            setError('Пароль должен быть не менее 3 символов');
            return;
        }
        if (isRegisterMode &&(password !== confirmPassword)) {
                setError('Пароли не совпадают');
                return;
        } else if(!username || !password){
                setError('Заполните все поля');
                return;
        }

        try {
            const response = isRegisterMode
                ? await authAPI.register(username, password)
                : await authAPI.login(username, password);
            if (response.status === 200) {
                console.log("response ok");
                if (isRegisterMode) {
                    setSuccess('Регистрация успешна! Теперь вы можете войти.');
                    // Очищаем поля и переключаем на вход
                    setPassword('');
                    setConfirmPassword('');
                    setIsRegisterMode(false);
                }
                navigate('/main');
            }
            else if (response.status === 409) {
                setError('Пользователь с таким логином уже существует');
            }
            else {
                const errorMessage = response.data?.error ||
                    response.data ||
                    response.statusText ||
                    (isRegisterMode ? 'Ошибка регистрации' : 'Ошибка входа');

                setError(errorMessage);
            }
        } catch (err) {
            console.log("arebarsnrh");
            if (err.response && err.response.data && err.response.data.error) {
                setError(err.response.data.error);
            }
            else if (err.response && err.response.data) {
                setError(err.response.data.toString());
            }
            else {
                setError('Нет соединения с сервером');
            }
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

        }}>
            <div style={{
                backgroundColor:  'rgb(255, 240, 215)',
                padding: '2rem',
                borderRadius: '30px',
                width: '400px'
            }}>
                <h2 style={{textAlign: 'center'}}>Лабораторная работа 4</h2>
                <b><p style={{textAlign: 'center'}}>
                    ФИО: Бондаренко Андрей Владимирович<br/>
                    Группа: P3215<br/>
                    Вариант: 300025
                </p></b>


                <h3 style={{textAlign: 'center', marginBottom: '1.5rem'}}>
                    {isRegisterMode ? 'Регистрация' : 'Вход' }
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

                    <button className={`in ${layoutClass}`}
                        type="submit"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            background: isRegisterMode ? '#ffb86e ' : '#ffb86e ',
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
                                color: '#ca7c00',
                                cursor: 'pointer',
                                textDecoration: 'underline',
                                fontSize:16
                            }}
                        >
                            {isRegisterMode
                                ? 'Уже есть аккаунт? Войти'
                                : 'Нет аккаунта? Зарегистрироваться'}
                        </button>
                    </div>
                </form>

                {!isRegisterMode}
            </div>
        </div>
    );
};

export default Login;