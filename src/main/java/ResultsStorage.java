package storage;

import entity.Result;
import entity.User;

import javax.annotation.PostConstruct;
import javax.ejb.Singleton;
import javax.ejb.Startup;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Singleton
@Startup
public class ResultsStorage {

    // Хранилище: userId -> List<Result>
    private final Map<Long, List<Result>> userResults = new ConcurrentHashMap<>();

    // Максимальное количество результатов на пользователя
    private static final int MAX_RESULTS_PER_USER = 100;

    @PostConstruct
    public void init() {
        System.out.println("ResultsStorage initialized");
    }

    /**
     * Сохранить результат для пользователя
     */
    public synchronized void saveResult(Result result) {
        if (result == null || result.getUser() == null) {
            return;
        }

        Long userId = result.getUser().getId();
        if (userId == null) {
            return;
        }

        // Получаем или создаем список результатов для пользователя
        List<Result> results = userResults.computeIfAbsent(userId, k -> new LinkedList<>());

        // Добавляем результат в начало (новые сверху)
        results.add(0, result);

        // Ограничиваем размер списка
        if (results.size() > MAX_RESULTS_PER_USER) {
            results = results.subList(0, MAX_RESULTS_PER_USER);
            userResults.put(userId, results);
        }

        System.out.println("Result saved for user " + userId +
                ", total results: " + results.size());
    }

    /**
     * Получить все результаты пользователя
     */
    public List<Result> getResultsByUser(User user) {
        if (user == null || user.getId() == null) {
            return Collections.emptyList();
        }

        List<Result> results = userResults.get(user.getId());
        if (results == null) {
            return Collections.emptyList();
        }

        // Возвращаем копию для безопасности
        return new ArrayList<>(results);
    }

    /**
     * Очистить историю пользователя
     */
    public synchronized void clearUserHistory(User user) {
        if (user != null && user.getId() != null) {
            userResults.remove(user.getId());
            System.out.println("History cleared for user " + user.getId());
        }
    }

    /**
     * Получить количество результатов пользователя
     */
    public int getResultsCount(User user) {
        if (user == null || user.getId() == null) {
            return 0;
        }

        List<Result> results = userResults.get(user.getId());
        return results != null ? results.size() : 0;
    }

    /**
     * Получить статистику по всем пользователям
     */
    public Map<String, Object> getStatistics() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userResults.size());

        int totalResults = userResults.values().stream()
                .mapToInt(List::size)
                .sum();
        stats.put("totalResults", totalResults);

        return stats;
    }
}