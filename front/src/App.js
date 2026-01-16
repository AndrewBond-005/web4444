import React from 'react';
import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';
import MainLayout from "./components/MainLayout";
import Login from "./components/Login"; // Импортируем новый компонент


function App() {
    return (
        // <BrowserRouter basename="/Web4">
        <BrowserRouter basename="/Web4">
            <Routes>
                <Route path="/" element={<Login/>}/>
                <Route path="/main" element={<MainLayout/>}/>
                <Route path="*" element={<Navigate to="/" replace/>}/>
            </Routes>
        </BrowserRouter>
    );
}

export default App;