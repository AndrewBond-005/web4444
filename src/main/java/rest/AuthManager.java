package rest;

import ejb.UserDBManager;
import entity.User;

import javax.ejb.EJB;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpSession;
import javax.ws.rs.*;
import javax.ws.rs.core.Context;
import javax.ws.rs.core.MediaType;
import javax.ws.rs.core.Response;

@Path("/auth")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthManager {

    @EJB
    private UserDBManager userDBManager;

    @POST
    @Path("/login")
    public Response login(LoginRequest request, @Context HttpServletRequest httpRequest) {
        // 1. Проверяем входные данные
        if (request.getUsername() == null || request.getPassword() == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\": \"Username and password required\"}")
                    .build();
        }

        // 2. Пытаемся аутентифицировать
        User user = userDBManager.authenticate(request.getUsername(), request.getPassword());

        if (user != null) {
            // 3. Сохраняем пользователя в сессии
            HttpSession session = httpRequest.getSession(true);
            session.setAttribute("user", user);
            session.setMaxInactiveInterval(30 * 60); // 30 минут

            // 4. Возвращаем успех
            return Response.ok()
                    .entity("{\"success\": true, \"username\": \"" +
                            user.getLogin() + "\", \"userId\": " +
                            user.getId() + "}")
                    .build();
        } else {
            // 5. Неправильные данные
            return Response.status(Response.Status.UNAUTHORIZED)
                    .entity("{\"error\": \"Invalid username or password\"}")
                    .build();
        }
    }

    @POST
    @Path("/logout")
    public Response logout(@Context HttpServletRequest httpRequest) {
        HttpSession session = httpRequest.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return Response.ok("{\"success\": true}").build();
    }

    @GET
    @Path("/current")
    public Response getCurrentUser(@Context HttpServletRequest httpRequest) {
        User user = (User) httpRequest.getSession().getAttribute("user");
        if (user != null) {
            return Response.ok()
                    .entity("{\"username\": \"" + user.getLogin() +
                            "\", \"userId\": " + user.getId() + "}")
                    .build();
        }
        return Response.status(Response.Status.UNAUTHORIZED).build();
    }

    @POST
    @Path("/register")
    public Response register(LoginRequest request) {
        try {
            User user = userDBManager.register(request.getUsername(), request.getPassword());
            return Response.ok()
                    .entity("{\"success\": true, \"username\": \"" +
                            user.getLogin() + "\", \"userId\": " +
                            user.getId() + "}")
                    .build();
        } catch (Exception e) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\": \"" + e.getMessage() + "\"}")
                    .build();
        }
    }

    public static class LoginRequest {
        private String username;
        private String password;
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }
}