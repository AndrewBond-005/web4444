package ejb;

import entity.Result;
import entity.User;
import storage.ResultsStorage;

import javax.ejb.EJB;
import javax.ejb.Stateless;
import java.time.LocalDateTime;
import java.util.List;

import static util.Checker.check;

@Stateless
public class ResultsDBManager {

    @EJB
    private ResultsStorage resultsStorage;

    /**
     * Проверить точку и сохранить результат
     */
    public Result checkPoint(double x, double y, double r, User user) {
        // Замеряем время выполнения
        long startTime = System.nanoTime();
        boolean hit = check(x, y, r);
        long executionTime = (System.nanoTime() - startTime) / 1000; // в микросекундах

        // Создаем результат
        Result result = new Result(x, y, r, hit, (int)executionTime, user);
        result.setTimestamp(LocalDateTime.now());

        // Сохраняем в хранилище
        resultsStorage.saveResult(result);

        // Логируем для отладки
        System.out.println("Point checked: " + result);
        System.out.println("Execution time: " + executionTime + " µs");

        return result;
    }

    /**
     * Получить историю проверок пользователя
     */
    public List<Result> getChecksByUser(User user) {
        if (user == null) {
            System.out.println("Attempt to get history for null user");
            return List.of();
        }

        List<Result> results = resultsStorage.getResultsByUser(user);
        System.out.println("Returning " + results.size() + " results for user " +
                (user.getId() != null ? user.getId() : "null"));

        return results;
    }

    /**
     * Очистить историю пользователя
     */
    public void clearHistory(User user) {
        if (user == null) {
            System.out.println("Attempt to clear history for null user");
            return;
        }

        resultsStorage.clearUserHistory(user);
        System.out.println("History cleared for user " +
                (user.getId() != null ? user.getId() : "null"));
    }

    /**
     * Получить количество результатов пользователя
     */
    public int getResultsCount(User user) {
        return resultsStorage.getResultsCount(user);
    }
}