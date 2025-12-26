package filter;

import javax.servlet.*;
import javax.servlet.annotation.WebFilter;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;

@WebFilter("/*")
public class SPAFilter implements Filter {

    @Override
    public void doFilter(ServletRequest request, ServletResponse response,
                         FilterChain chain) throws IOException, ServletException {

        HttpServletRequest req = (HttpServletRequest) request;
        HttpServletResponse res = (HttpServletResponse) response;
        String path = req.getRequestURI();
        String contextPath = req.getContextPath(); // "/Web4"

        // Пропускаем API запросы
        if (path.startsWith(contextPath + "/api/")) {
            chain.doFilter(request, response);
            return;
        }

        // Пропускаем статические файлы (.js, .css, .png и т.д.)
        if (path.contains(".") &&
                !path.endsWith(".html") &&
                !path.endsWith("/")) {
            chain.doFilter(request, response);
            return;
        }

        // Все остальные запросы → index.html
        req.getRequestDispatcher("/index.html").forward(request, response);
    }
}