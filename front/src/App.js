import React, { useState } from 'react';
import {BrowserRouter, Routes, Route, Navigate, HashRouter} from 'react-router-dom';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import MainLayout from "./components/MainLayout";
import Main from "./components/Main";

// Компонент входа
function Login() {
    const [login, setUsername] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = () => {
        // Простая проверка для теста
        if (login && password) {
            window.location.pathname = '/Web4/main';
        }
    };

    return (
        <div className="p-d-flex p-jc-center p-ai-center" style={{ height: '100vh' }}>
            <Card title="Лабораторная работа 4" className="p-shadow-10" style={{ width: '400px' }}>
                <div className="p-field">
                    <label htmlFor="login">Логин</label>
                    <InputText
                        id="login"
                        value={login}
                        onChange={(e) => setUsername(e.target.value)}
                        className="p-mb-2"
                    />
                </div>

                <div className="p-field">
                    <label htmlFor="password">Пароль</label>
                    <Password
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="p-mb-3"
                    />
                </div>

                <Button label="Войти" onClick={handleLogin} className="p-button-primary" />

                <div className="p-mt-4">
                    <p><strong>ФИО:</strong> Бондаренко Андрей Владимирович</p>
                    <p><strong>Группа:</strong> P3215</p>
                    <p><strong>Вариант:</strong> 300025</p>
                </div>
            </Card>
        </div>
    );
}



// Основной компонент
function App() {
    return (
        <BrowserRouter basename="/Web4">
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/main" element={<MainLayout />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;