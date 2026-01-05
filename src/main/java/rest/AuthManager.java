package rest;

import ejb.UserDBManager;
import entity.User;

import javax.ejb.EJB;
import javax.servlet.http.HttpServletRequest;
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
        try {
            System.out.println("Login attempt: " + request.username);

            // Валидация пустых полей
            if (request.username == null || request.username.trim().isEmpty()) {
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity("{\"error\": \"Логин не может быть пустым\"}")
                        .build();
            }
            if (request.password == null || request.password.trim().isEmpty()) {
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity("{\"error\": \"Пароль не может быть пустым\"}")
                        .build();
            }

            // Проверяем аутентификацию
            String authError = userDBManager.authenticate(request.username, request.password);

            if (authError == null) {
                // Успешная аутентификация, получаем пользователя
                User user = userDBManager.findByUsername(request.username);
                // Создаем сессию
                httpRequest.getSession().setAttribute("user", user);
                System.out.println("User logged in: " + user.getLogin());
                return Response.ok("{\"success\": true, \"username\": \"" + user.getLogin() + "\"}")
                        .build();
            } else {
                // Ошибка аутентификации
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity("{\"error\": \"" + authError + "\"}")
                        .build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Ошибка сервера\"}")
                    .build();
        }
    }

    @POST
    @Path("/register")
    public Response register(LoginRequest request, @Context HttpServletRequest httpRequest) {
        try {
            System.out.println("Register attempt: " + request.username);

            if (request.username == null || request.username.trim().isEmpty()) {
                System.out.println("username is null or empty");
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity("{\"error\": \"Логин не может быть пустым\"}").build();
            }
            if (request.password == null || request.password.trim().isEmpty()) {
                System.out.println("password is null or empty");
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity("{\"error\": \"Пароль не может быть пустым\"}").build();
            }

            if (request.password.length() < 3) {
                System.out.println("password is too short");
                return Response.status(Response.Status.BAD_REQUEST)
                        .entity("{\"error\": \"Пароль должен быть не менее 3 символов\"}").build();
            }
            System.out.println("register attempt: " + request.username);
            // Регистрируем пользователя
            User newUser = userDBManager.register(request.username, request.password);
            if (newUser == null) {
                System.out.println("lol");
                return Response.status(Response.Status.CONFLICT)
                        .entity("{\"error\": \"Пароль должен быть не менее 3 символов\"}").build();
            }
            System.out.println("register finishs - starting setting session attributes");
            // Автоматически логиним после регистрации
            httpRequest.getSession().setAttribute("user", newUser);

            System.out.println("User registered and logged in: " + newUser.getLogin());

            return Response.ok("{\"success\": true, \"username\": \"" + newUser.getLogin() + "\"}")
                    .build();

        } catch (IllegalArgumentException e) {
            // Обрабатываем ошибки валидации
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"error\": \"" + e.getMessage() + "\"}")
                    .build();
        } catch (Exception e) {
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Server error\"}")
                    .build();
        }
    }

    @POST
    @Path("/logout")
    public Response logout(@Context HttpServletRequest httpRequest) {
        try {
            httpRequest.getSession().setAttribute("user", null);
            return Response.ok("{\"success\": true}")
                    .build();
        } catch (Exception e) {
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Server error\"}")
                    .build();
        }
    }

    @GET
    @Path("/check")
    public Response checkAuth(@Context HttpServletRequest httpRequest) {
        try {
            User user = (User) httpRequest.getSession().getAttribute("user");
            if (user != null) {
                return Response.ok("{\"authenticated\": true, \"username\": \"" + user.getLogin() + "\"}")
                        .build();
            } else {
                return Response.ok("{\"authenticated\": false}")
                        .build();
            }
        } catch (Exception e) {
            e.printStackTrace();
            return Response.status(Response.Status.INTERNAL_SERVER_ERROR)
                    .entity("{\"error\": \"Server error\"}")
                    .build();
        }
    }

    // Вспомогательный класс для запросов
    public static class LoginRequest {
        public String username;
        public String password;

        public LoginRequest() {
        }

        public String getUsername() {
            return username;
        }

        public void setUsername(String username) {
            this.username = username;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }
    }
}