import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const Login = () => {
    // 1. Состояния компонента
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // 2. Хук для навигации (редирект после успешного логина)
    const navigate = useNavigate();

    // 3. Обработчик отправки формы
    const handleSubmit = async (e) => {
        e.preventDefault(); // ⭐ ВАЖНО: предотвращаем перезагрузку страницы

        // Сброс ошибки
        setError('');
        setIsLoading(true);

        try {
            // 4. Отправляем данные на сервер
            const response = await fetch('/lab4/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    username: username,
                    password: password
                }).toString(),
                credentials: 'include' // ⭐ ВАЖНО: отправляем куки (сессию)
            });

            // 5. Обработка ответа
            if (response.ok) {
                const data = await response.json();

                if (data.success) {
                    // 6. Успешный логин - переходим на главную
                    navigate('/main');
                } else {
                    setError(data.error || 'Неверные данные');
                }
            } else {
                setError('Ошибка сервера: ' + response.status);
            }
        } catch (err) {
            // 7. Обработка сетевых ошибок
            setError('Нет соединения с сервером');
            console.error('Login error:', err);
        } finally {
            setIsLoading(false);
        }
    };

    // 8. Рендер компонента
    return (
        <div className="login-container">
            <div className="login-card">
                {/* 9. Шапка с информацией о студенте */}
                <div className="student-header">
                    <h2>Лабораторная работа 4</h2>
                    <div className="student-info">
                        <p><strong>ФИО:</strong> Иванов Иван Иванович</p>
                        <p><strong>Группа:</strong> P3212</p>
                        <p><strong>Вариант:</strong> 123456</p>
                    </div>
                </div>

                {/* 10. Форма логина */}
                <form onSubmit={handleSubmit} className="login-form">
                    <h3>Вход в систему</h3>

                    {/* Поле username */}
                    <div className="form-group">
                        <label htmlFor="username">Логин:</label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Введите логин"
                            required
                            disabled={isLoading}
                            autoFocus
                        />
                    </div>

                    {/* Поле password */}
                    <div className="form-group">
                        <label htmlFor="password">Пароль:</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Введите пароль"
                            required
                            disabled={isLoading}
                        />
                    </div>

                    {/* Сообщение об ошибке */}
                    {error && (
                        <div className="error-message">
                            ⚠️ {error}
                        </div>
                    )}

                    {/* Кнопка отправки */}
                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={isLoading || !username || !password}
                    >
                        {isLoading ? 'Вход...' : 'Войти'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;