package opi4;
import javax.annotation.PostConstruct;
import javax.ejb.Singleton;
import javax.ejb.Startup;
import javax.management.*;
import java.lang.management.ManagementFactory;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.concurrent.atomic.AtomicLong;

@Singleton
@Startup
public class PointsStatistics implements PointsStatisticsMBean {

    private final AtomicLong totalPoints = new AtomicLong(0);
    private final AtomicLong hits = new AtomicLong(0);
    private final AtomicInteger consecutiveMisses = new AtomicInteger(0);

    private final NotificationBroadcasterSupport broadcaster = new NotificationBroadcasterSupport();

    @PostConstruct
    public void init() {
        try {
            ObjectName name = new ObjectName("Web4:type=Statistics,name=Points");
            ManagementFactory.getPlatformMBeanServer().registerMBean(this, name);
            System.out.println("=== PointsStatistics MBean УСПЕШНО ЗАРЕГИСТРИРОВАН ===");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
    @Override
    public void registerPoint(boolean hit) {
        totalPoints.incrementAndGet();
        if (hit) {
            hits.incrementAndGet();
            consecutiveMisses.set(0);
        } else {
            int misses = consecutiveMisses.incrementAndGet();
            if (misses == 4) {
                sendNotification();
            }
        }
    }

    private void sendNotification() {
        System.out.println("=== 4 consecutive Misses ===");
        Notification n = new Notification("4misses", this,
                System.currentTimeMillis(),
                "Пользователь сделал 4 промаха подряд!");
        broadcaster.sendNotification(n);
    }

    // ==================== Getters ====================
    @Override
    public long getTotalPoints() { return totalPoints.get(); }
    @Override
    public long getHits() { return hits.get(); }
    @Override
    public long getMisses() { return totalPoints.get() - hits.get(); }
    @Override
    public int getConsecutiveMisses() { return consecutiveMisses.get(); }

    @Override
    public void resetStatistics() {
        totalPoints.set(0);
        hits.set(0);
        consecutiveMisses.set(0);
    }

    // ==================== NotificationEmitter ====================
    @Override
    public void addNotificationListener(NotificationListener listener, NotificationFilter filter, Object handback) {
        broadcaster.addNotificationListener(listener, filter, handback);
    }

    @Override
    public void removeNotificationListener(NotificationListener listener) throws ListenerNotFoundException {
        broadcaster.removeNotificationListener(listener);
    }

    @Override
    public MBeanNotificationInfo[] getNotificationInfo() {
        return new MBeanNotificationInfo[] {
                new MBeanNotificationInfo(new String[]{"4misses"},
                        "PointsStatistics", "Уведомление о 4 промахах подряд")
        };
    }

    @Override
    public void removeNotificationListener(NotificationListener listener, NotificationFilter filter, Object handback) throws ListenerNotFoundException {
        broadcaster.removeNotificationListener(listener);
    }
}