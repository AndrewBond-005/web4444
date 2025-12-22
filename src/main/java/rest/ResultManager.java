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
import java.util.List;
import java.util.stream.Collectors;

@Path("/points")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ResultManager {

    @EJB
    private ResultsDBManager resultsDBManager;

    @POST
    @Path("/check")
    public Response checkPoint(PointRequest request, @Context HttpServletRequest httpRequest) {
        User user = (User) httpRequest.getSession().getAttribute("user");
        if (user == null) {
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity("{\"error\": \"Not authenticated\"}")
                    .build();
        }
        if (!isValid(request)) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\": \"Invalid parameters\"}")
                    .build();
        }
        try {
            Result result = resultsDBManager.checkPoint(
                    request.getX(), request.getY(), request.getR(), user
            );
            return Response.ok(toJson(result)).build();

        } catch (Exception e) {
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Server error: " + e.getMessage() + "\"}")
                    .build();
        }
    }

    @GET
    @Path("/history")
    public Response getHistory(@Context HttpServletRequest httpRequest) {
        User user = (User) httpRequest.getSession().getAttribute("user");
        if (user == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }

        List<Result> results = resultsDBManager.getChecksByUser(user);

        // Преобразуем в JSON
        String json = results.stream()
                .map(this::toJson)
                .collect(Collectors.joining(", ", "[", "]"));

        return Response.ok(json).build();
    }

    @DELETE
    @Path("/clear")
    public Response clearHistory(@Context HttpServletRequest httpRequest) {
        User user = (User) httpRequest.getSession().getAttribute("user");
        if (user == null) {
            return Response.status(Response.Status.UNAUTHORIZED).build();
        }

        resultsDBManager.clearHistory(user);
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
        if (request.getR() < -5 || request.getR() > 5) {
            return false;
        }

        return true;
    }

    // Преобразование Result в JSON строку
    private String toJson(Result result) {
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd HH:mm:ss");
        String time = sdf.format(result.getTimestamp());

        return String.format(
                "{\"id\": %d, \"x\": %.2f, \"y\": %.2f, \"r\": %.2f, " +
                        "\"hit\": %s, \"checkTime\": \"%s\"}",
                result.getId(),
                result.getX(),
                result.getY(),
                result.getR(),
                result.getResult(),
                time
        );
    }

    // Вспомогательный класс для приёма JSON
    public static class PointRequest {
        private Double x;
        private Double y;
        private Double r;

        // Геттеры и сеттеры
        public Double getX() { return x; }
        public void setX(Double x) { this.x = x; }

        public Double getY() { return y; }
        public void setY(Double y) { this.y = y; }

        public Double getR() { return r; }
        public void setR(Double r) { this.r = r; }
    }
}