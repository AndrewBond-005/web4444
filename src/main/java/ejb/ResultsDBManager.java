package ejb;

import entity.Result;
import entity.User;

import javax.ejb.Stateless;
import javax.persistence.EntityManager;
import javax.persistence.PersistenceContext;
import javax.persistence.TypedQuery;
import java.time.LocalDateTime;
import java.util.List;

import static util.Checker.check;

@Stateless
public class ResultsDBManager {

    @PersistenceContext
    private EntityManager em;

    public Result checkPoint(double x, double y, double r, User user) {
        Result result = new Result();
        long time=  System.currentTimeMillis();
        boolean hit = check(x, y, r);
        result.setExecutionTime((int) (System.currentTimeMillis() - time));
        result.setX(x);
        result.setY(y);
        result.setR(r);
        result.setResult(hit);
        result.setTimestamp(LocalDateTime.now());
        result.setUser(user);
        em.persist(result);
        return result;
    }


    public List<Result> getChecksByUser(User user) {
        TypedQuery<Result> query = em.createQuery(
                "SELECT p FROM Result p " +
                        "WHERE p.user.id = :userId " +
                        "ORDER BY p.timestamp DESC",
                Result.class
        );
        query.setParameter("userId", user.getId());

        return query.getResultList();
    }


//    public List<Result> getChecksByUserBetter(User user) {
//        TypedQuery<Result> query = em.createQuery(
//                "SELECT p FROM Result p " +
//                        "WHERE p.user = :user " +
//                        "ORDER BY p.timestamp DESC",
//                Result.class);
//        query.setParameter("user", user);
//
//        return query.getResultList();
//    }
//
//
//    public List<Result> getChecksByUserNamedQuery(User user) {
//        return em.createQuery("SELECT p FROM Result p WHERE p.user = :user", Result.class)
//                .setParameter("user", user).getResultList();
//    }



    public void clearHistory(User user) {
        em.createQuery("DELETE FROM Result p WHERE p.user = :user")
                .setParameter("user", user)
                .executeUpdate();
    }


}
