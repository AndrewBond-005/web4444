package rest;

import ejb.ResultsDBManager;
import entity.Result;
import entity.User;

import javax.ejb.EJB;
import javax.servlet.http.HttpServletRequest;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;
import java.text.SimpleDateFormat;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;
import javax.json.Json;
import javax.json.JsonArrayBuilder;
import javax.json.JsonObjectBuilder;
@Path("/points")
@Produces(MediaType.APPLICATION_JSON + ";charset=UTF-8")
@Consumes(MediaType.APPLICATION_JSON + ";charset=UTF-8")
public class ResultManager {

    @EJB
    private ResultsDBManager resultsDBManager;
    private static final DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

    @POST
    @Path("/check")
    public Response checkPoint(PointRequest request, @Context HttpServletRequest httpRequest) {
        long startTime = System.nanoTime();
        System.out.println("need to check point");
        User user = (User) httpRequest.getSession().getAttribute("user");
        if (user == null) {
            System.out.println("user is null");
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity("{\"error\": \"Not authenticated\"}")
                    .build();
        }
        if (!isValid(request)) {
            System.out.println("request is invalid");
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\": \"Invalid parameters\"}")
                    .build();
        }
        try {
            System.out.println("user is valid");
            Result result = resultsDBManager.checkPoint(
                    request.getX(), request.getY(), request.getR(), user
            );
            result.setExecutionTime((int) (System.nanoTime() - startTime)/1000_000);
            System.out.println(result.getExecutionTime());
            System.out.println("ok, send answer");
            return Response.ok(toJson(result)).build();

        } catch (Exception e) {
            System.out.println("error");
            e.printStackTrace();
            System.out.println("=========="+'\n'+e.getMessage());
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Server error: " + e.getMessage() + "\"}")
                    .build();
        }
    }

    @GET
    @Path("/history")
    public Response getHistory(@Context HttpServletRequest httpRequest) {
        System.out.println("need to get history");
        User user = (User) httpRequest.getSession().getAttribute("user");
        if (user == null) {
            System.out.println("user is null");
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }
        List<Result> results = resultsDBManager.getChecksByUser(user);
        // Преобразуем в JSON
        String json = results.stream()
                .map(this::toJson)
                .collect(Collectors.joining(", ", "[", "]"));
        System.out.println("users results:");
        return Response.ok(json).build();
    }

    @DELETE
    @Path("/clear")
    public Response clearHistory(@Context HttpServletRequest httpRequest) {
        System.out.println("need to clear history");
        User user = (User) httpRequest.getSession().getAttribute("user");
        if (user == null) {
            System.out.println("user is null");
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }
        System.out.println("user is valid");
        resultsDBManager.clearHistory(user);
        System.out.println("history cleared");
        return Response.ok("{\"success\": true}").build();
    }

    // Валидация параметров
    private boolean isValid(PointRequest request) {
        if (request.getX() == null || request.getY() == null || request.getR() == null) {
            return false;
        }

        // X: -5 ... 5
        if (request.getX() < -5 || request.getX() > 5) {
            return false;
        }

        // Y: -3 ... 5 (из ТЗ)
        if (request.getY() < -3 || request.getY() > 5) {
            return false;
        }

        // R: -5 ... 5
        if (request.getR() <= 0 || request.getR() > 5) {
            return false;
        }

        return true;
    }

    // Преобразование Result в JSON строку
    private String toJson(Result result) {
        String time = "";
        if (result.getTimestamp() != null) {
            time = formatter.format(result.getTimestamp());
        }
        System.out.println("time==="+result.getExecutionTime().toString());
        JsonObjectBuilder jsonBuilder = Json.createObjectBuilder()
                .add("id", result.getId())
                .add("x", result.getX())
                .add("y", result.getY())
                .add("r", result.getR())
                .add("hit", result.getResult())
                .add("checkTime", result.getExecutionTime().toString())
                .add("time", time);

        return jsonBuilder.build().toString();
    }

    // Вспомогательный класс для приёма JSON
    public static class PointRequest {
        private Double x;
        private Double y;
        private Double r;
        public PointRequest() {}
        // Геттеры и сеттеры
        public Double getX() { return x; }
        public void setX(Double x) { this.x = x; }

        public Double getY() { return y; }
        public void setY(Double y) { this.y = y; }

        public Double getR() { return r; }
        public void setR(Double r) { this.r = r; }
    }
}