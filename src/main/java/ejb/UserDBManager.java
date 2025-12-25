// Файл: UserDBManager.java
package ejb;

import entity.User;

import javax.ejb.Stateless;
import java.io.*;
import java.nio.file.*;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

@Stateless
public class UserDBManager {

    private static final String USERS_FILE = "users.dat";
    private Map<String, User> usersCache = new HashMap<>();

    public UserDBManager() {
        loadUsersFromFile();
    }

    public User authenticate(String login, String password) {
        User user = findByUsername(login);
        if (user != null && hashPassword(password).equals(user.getPasswordHash())) {
            return user;
        }
        return null;
    }

    public User register(String login, String password) {
        if (findByUsername(login) != null) {
            throw new RuntimeException("Пользователь уже существует");
        }

        User user = new User();
        user.setId(generateUserId());
        user.setLogin(login);
        user.setPasswordHash(hashPassword(password));

        usersCache.put(login, user);
        saveUsersToFile();

        return user;
    }

    public User findByUsername(String username) {
        return usersCache.get(username);
    }

    public User findById(Long id) {
        for (User user : usersCache.values()) {
            if (user.getId().equals(id)) {
                return user;
            }
        }
        return null;
    }

    private String hashPassword(String password) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hash = digest.digest(password.getBytes());
            return Base64.getEncoder().encodeToString(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new RuntimeException("Ошибка хэширования пароля", e);
        }
    }

    private Long generateUserId() {
        return System.currentTimeMillis() + usersCache.size();
    }

    @SuppressWarnings("unchecked")
    private void loadUsersFromFile() {
        try {
            Path filePath = Paths.get(USERS_FILE);
            if (Files.exists(filePath)) {
                try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(USERS_FILE))) {
                    usersCache = (Map<String, User>) ois.readObject();
                }
            }
        } catch (IOException | ClassNotFoundException e) {
            System.err.println("Ошибка загрузки пользователей: " + e.getMessage());
            usersCache = new HashMap<>();
        }
    }

    private void saveUsersToFile() {
        try {
            try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(USERS_FILE))) {
                oos.writeObject(usersCache);
            }
        } catch (IOException e) {
            System.err.println("Ошибка сохранения пользователей: " + e.getMessage());
            throw new RuntimeException("Ошибка сохранения пользователей", e);
        }
    }
}