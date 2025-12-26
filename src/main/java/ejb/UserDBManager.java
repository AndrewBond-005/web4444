package ejb;

import entity.User;

import javax.ejb.Singleton;
import javax.ejb.Startup;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Singleton
@Startup
public class UserDBManager {

    // Хранилище пользователей: username -> User
    private final Map<String, User> users = new ConcurrentHashMap<>();

    // Вспомогательное хранилище: id -> User
    private final Map<Long, User> usersById = new ConcurrentHashMap<>();

    // Счетчик для генерации ID
    private long idCounter = 1;

    public UserDBManager() {
        initDefaultUsers();
    }

    /**
     * Инициализация тестовых пользователей
     */
    private void initDefaultUsers() {
        try {
            // Тестовый пользователь 1
            User testUser = new User();
            testUser.setId(idCounter++);
            testUser.setLogin("test");
            testUser.setPasswordHash(hashPassword("test")); // Пароль: test

            users.put(testUser.getLogin(), testUser);
            usersById.put(testUser.getId(), testUser);

            // Тестовый пользователь 2
            User adminUser = new User();
            adminUser.setId(idCounter++);
            adminUser.setLogin("admin");
            adminUser.setPasswordHash(hashPassword("admin123")); // Пароль: admin123

            users.put(adminUser.getLogin(), adminUser);
            usersById.put(adminUser.getId(), adminUser);

            System.out.println("UserDBManager initialized with " + users.size() + " users");

        } catch (Exception e) {
            System.err.println("Error initializing default users: " + e.getMessage());
        }
    }

    /**
     * Аутентификация пользователя
     */
    public User authenticate(String username, String password) {
        if (username == null || password == null) {
            return null;
        }

        User user = users.get(username.trim());
        if (user == null) {
            System.out.println("User not found: " + username);
            return null;
        }

        String inputHash = hashPassword(password);
        if (inputHash.equals(user.getPasswordHash())) {
            System.out.println("User authenticated: " + username);
            return user;
        } else {
            System.out.println("Invalid password for user: " + username);
            return null;
        }
    }

    /**
     * Регистрация нового пользователя
     */
    public User register(String username, String password) {
        if (username == null || username.trim().isEmpty()) {
            throw new IllegalArgumentException("Username cannot be empty");
        }

        if (password == null || password.trim().isEmpty()) {
            throw new IllegalArgumentException("Password cannot be empty");
        }

        username = username.trim();

        // Проверка на существующего пользователя
        if (users.containsKey(username)) {
            throw new IllegalArgumentException("User '" + username + "' already exists");
        }

        // Проверка минимальной длины пароля
        if (password.length() < 3) {
            throw new IllegalArgumentException("Password must be at least 3 characters");
        }

        // Создаем нового пользователя
        User newUser = new User();
        newUser.setId(idCounter++);
        newUser.setLogin(username);
        newUser.setPasswordHash(hashPassword(password));

        // Сохраняем
        users.put(username, newUser);
        usersById.put(newUser.getId(), newUser);

        System.out.println("User registered: " + username + " (ID: " + newUser.getId() + ")");
        System.out.println("Total users: " + users.size());

        return newUser;
    }

    /**
     * Поиск пользователя по имени
     */
    public User findByUsername(String username) {
        if (username == null) {
            return null;
        }
        return users.get(username.trim());
    }

    /**
     * Поиск пользователя по ID
     */
    public User findById(Long id) {
        if (id == null) {
            return null;
        }
        return usersById.get(id);
    }

    /**
     * Получить количество пользователей
     */
    public int getUserCount() {
        return users.size();
    }

    /**
     * Получить всех пользователей (только для отладки)
     */
    public Map<String, User> getAllUsers() {
        return new HashMap<>(users);
    }

    /**
     * Хэширование пароля
     */
    private String hashPassword(String password) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(password.getBytes());
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Password hashing error", e);
        }
    }

    /**
     * Проверить существование пользователя
     */
    public boolean userExists(String username) {
        return username != null && users.containsKey(username.trim());
    }

    /**
     * Удалить пользователя (только для тестирования)
     */
    public synchronized boolean deleteUser(String username) {
        if (username == null || !users.containsKey(username)) {
            return false;
        }

        User user = users.get(username);
        users.remove(username);
        usersById.remove(user.getId());

        System.out.println("User deleted: " + username);
        return true;
    }

    /**
     * Обновить пароль пользователя
     */
    public synchronized boolean updatePassword(String username, String newPassword) {
        User user = findByUsername(username);
        if (user == null) {
            return false;
        }

        user.setPasswordHash(hashPassword(newPassword));
        System.out.println("Password updated for user: " + username);
        return true;
    }
}