package util;

public class Checker {
    public static boolean check(double x, double y, double r) {
        if (x <= 0 && y <= 0 && x*2 >= -r && y >= -r) {return true;}
        if (x <= 0 && y >= 0 && y <= 2*x + r/2) {return true;}
        if (x >= 0 && y <= 0 && x * x + y * y <= r * r/4) {return true;}
        return false;
    }
}