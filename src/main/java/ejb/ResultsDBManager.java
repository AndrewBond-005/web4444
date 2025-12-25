// Файл: ResultsDBManager.java
package ejb;

import entity.Result;
import entity.User;

import javax.ejb.Stateless;
import java.io.*;
import java.nio.file.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import static util.Checker.check;

@Stateless
public class ResultsDBManager {

    private static final String RESULTS_DIR = "results/";

    public ResultsDBManager() {
        createResultsDirectory();
    }

    public Result checkPoint(double x, double y, double r, User user) {
        Result result = new Result();
        long time = System.currentTimeMillis();
        boolean hit = check(x, y, r);
        result.setExecutionTime((int) (System.currentTimeMillis() - time));
        result.setX(x);
        result.setY(y);
        result.setR(r);
        result.setResult(hit);
        result.setTimestamp(LocalDateTime.now());
        result.setUser(user);
        result.setId(generateResultId());

        saveResultToFile(result, user);
        return result;
    }

    public List<Result> getChecksByUser(User user) {
        return loadUserResults(user).stream()
                .sorted((r1, r2) -> r2.getTimestamp().compareTo(r1.getTimestamp()))
                .collect(Collectors.toList());
    }

    public void clearHistory(User user) {
        String userResultsFile = getResultsFilePath(user);
        try {
            Files.deleteIfExists(Paths.get(userResultsFile));
        } catch (IOException e) {
            System.err.println("Ошибка удаления истории: " + e.getMessage());
        }
    }

    private String getResultsFilePath(User user) {
        return RESULTS_DIR + "results_user_" + user.getId() + ".dat";
    }

    private void createResultsDirectory() {
        try {
            Files.createDirectories(Paths.get(RESULTS_DIR));
        } catch (IOException e) {
            System.err.println("Ошибка создания директории: " + e.getMessage());
        }
    }

    private void saveResultToFile(Result result, User user) {
        String filePath = getResultsFilePath(user);
        List<Result> userResults = loadUserResults(user);
        userResults.add(result);

        try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(filePath))) {
            oos.writeObject(userResults);
        } catch (IOException e) {
            System.err.println("Ошибка сохранения результата: " + e.getMessage());
            throw new RuntimeException("Ошибка сохранения результата", e);
        }
    }

    @SuppressWarnings("unchecked")
    private List<Result> loadUserResults(User user) {
        String filePath = getResultsFilePath(user);
        List<Result> results = new ArrayList<>();

        try {
            Path path = Paths.get(filePath);
            if (Files.exists(path)) {
                try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(filePath))) {
                    results = (List<Result>) ois.readObject();
                }
            }
        } catch (IOException | ClassNotFoundException e) {
            System.err.println("Ошибка загрузки результатов: " + e.getMessage());
        }

        return results;
    }

    private Long generateResultId() {
        return System.nanoTime();
    }
}