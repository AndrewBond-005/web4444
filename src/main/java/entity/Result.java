package entity;

import java.io.Serializable;
import java.time.LocalDateTime;

public class Result implements Serializable {
    private static final long serialVersionUID = 1L;

    private Long id;
    private Double x;
    private Double y;
    private Double r;
    private Boolean result;
    private Integer executionTime;
    private LocalDateTime timestamp;
    private transient User user;

    public Result() {
        this.timestamp = LocalDateTime.now();
        this.id = System.currentTimeMillis();
    }

    public Result(Double x, Double y, Double r, Boolean result, Integer executionTime, User user) {
        this();
        this.x = x;
        this.y = y;
        this.r = r;
        this.result = result;
        this.executionTime = executionTime;
        this.user = user;
    }

    // Геттеры и сеттеры остаются без изменений
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Double getX() { return x; }
    public void setX(Double x) { this.x = x; }

    public Double getY() { return y; }
    public void setY(Double y) { this.y = y; }

    public Double getR() { return r; }
    public void setR(Double r) { this.r = r; }

    public Boolean getResult() { return result; }
    public void setResult(Boolean result) { this.result = result; }

    public Integer getExecutionTime() { return executionTime; }
    public void setExecutionTime(Integer executionTime) { this.executionTime = executionTime; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    // Вспомогательные методы
    public String getFormattedTime() {
        return timestamp != null ?
                timestamp.format(java.time.format.DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")) :
                "";
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Result that = (Result) o;
        return id != null && id.equals(that.id);
    }

    @Override
    public int hashCode() {
        return getClass().hashCode();
    }

    @Override
    public String toString() {
        return "Result{" +
                "id=" + id +
                ", x=" + x +
                ", y=" + y +
                ", r=" + r +
                ", result=" + result +
                ", executionTime=" + executionTime +
                ", timestamp=" + timestamp +
                ", userId=" + (user != null ? user.getId() : "null") +
                '}';
    }
}