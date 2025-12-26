import React, { useState } from 'react';
import {BrowserRouter, Routes, Route, Navigate, HashRouter} from 'react-router-dom';
import { Button } from 'primereact/button';
import { Card } from 'primereact/card';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import MainLayout from "./components/MainLayout";
import Login from "./components/Login"; // Импортируем новый компонент
import Main from "./components/Main";



// Основной компонент
function App() {
    return (
        <BrowserRouter basename="/Web4">
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/main" element={<MainLayout />}/>
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;