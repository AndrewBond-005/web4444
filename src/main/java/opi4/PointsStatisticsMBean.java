package opi4;

import javax.management.NotificationEmitter;
import javax.management.NotificationFilter;
import javax.management.NotificationListener;

public interface PointsStatisticsMBean extends NotificationEmitter {
    long getTotalPoints();
    long getHits();
    long getMisses();
    int getConsecutiveMisses();
    void resetStatistics();

    // для уведомлений (обязательно)
    void addNotificationListener(NotificationListener listener, NotificationFilter filter, Object handback);
    void registerPoint(boolean hit);
    void removeNotificationListener(NotificationListener listener) throws javax.management.ListenerNotFoundException;
}