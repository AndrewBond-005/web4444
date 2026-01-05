package ejb;

import entity.User;

import javax.ejb.Stateless;
import javax.persistence.EntityManager;
import javax.persistence.NoResultException;
import javax.persistence.PersistenceContext;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;

@Stateless
public class UserDBManager {

    @PersistenceContext
    private EntityManager em;

    public String authenticate(String login, String password) {
        try {
            User user = em.createQuery(
                            "SELECT u FROM User u WHERE u.login = :login", User.class)
                    .setParameter("login", login)
                    .getSingleResult();

            System.out.println("Found user: " + user);

            if (hashPassword(password).equals(user.getPasswordHash())) {
                System.out.println("user ok");
                return null; // null означает успех
            } else {
                return "Неверный пароль";
            }

        } catch (NoResultException e) {
            return "Пользователь с таким логином не найден";
        }
    }

    public User register(String login, String password) {
        if (findByUsername(login) != null) {
            return null;
        }
        User user = new User();
        user.setLogin(login);
        user.setPasswordHash(hashPassword(password));
        em.persist(user);
        return user;
    }

    public User findByUsername(String username) {
        try {
            return em.createQuery(
                            "SELECT u FROM User u WHERE u.login = :username", User.class)
                    .setParameter("username", username).getSingleResult();
        } catch (NoResultException e) {
            return null;
        }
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
}