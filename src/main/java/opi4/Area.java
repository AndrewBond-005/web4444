package opi4;

import javax.annotation.PostConstruct;
import javax.ejb.Singleton;
import javax.ejb.Startup;
import javax.management.*;
import java.lang.management.ManagementFactory;

@Singleton
@Startup
public class Area implements AreaMBean {

    @PostConstruct
    public void init() {
        try {
            ObjectName name = new ObjectName("Web4:type=Area,name=Figure");
            ManagementFactory.getPlatformMBeanServer().registerMBean(this, name);
            System.out.println("=== Area MBean УСПЕШНО ЗАРЕГИСТРИРОВАН ===");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public double getArea(double r) {
        return (r*r)/2 + (r*r)/4 + Math.PI*(r/2)*(r/2)/4;
    }
}