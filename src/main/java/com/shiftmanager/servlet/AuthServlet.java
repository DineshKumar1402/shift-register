package com.shiftmanager.servlet;

import com.google.gson.Gson;
import com.shiftmanager.dao.UserDAO;
import com.shiftmanager.model.User;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.HashMap;
import java.util.Map;

@WebServlet(name = "AuthServlet", urlPatterns = { "/auth/*" })
public class AuthServlet extends HttpServlet {

    private UserDAO userDAO = new UserDAO();
    private Gson gson = new Gson();

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String path = req.getPathInfo();
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");
        PrintWriter out = resp.getWriter();

        if ("/login".equals(path)) {
            User credentials = null;
            try {
                credentials = gson.fromJson(req.getReader(), User.class);
            } catch (Exception e) {
                // Handle malformed JSON
            }

            if (credentials == null || credentials.getUsername() == null || credentials.getPassword() == null) {
                resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"status\": \"error\", \"message\": \"Missing credentials\"}");
                out.flush();
                return;
            }

            User user = userDAO.login(credentials.getUsername(), credentials.getPassword());

            if (user != null) {
                HttpSession session = req.getSession();
                session.setAttribute("user", user);
                Map<String, Object> responseData = new HashMap<>();
                responseData.put("status", "success");
                responseData.put("user", user);
                out.print(gson.toJson(responseData));
            } else {
                resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                out.print("{\"status\": \"error\", \"message\": \"Invalid credentials\"}");
            }
        } else if ("/register".equals(path)) {
            User newUser = gson.fromJson(req.getReader(), User.class);
            // Default role if not provided
            if (newUser.getRole() == null || newUser.getRole().isEmpty()) {
                newUser.setRole("EMPLOYEE");
            }
            if (userDAO.register(newUser)) {
                out.print("{\"status\": \"success\", \"message\": \"User registered\"}");
            } else {
                resp.setStatus(HttpServletResponse.SC_BAD_REQUEST);
                out.print("{\"status\": \"error\", \"message\": \"Registration failed\"}");
            }
        } else if ("/logout".equals(path)) {
            req.getSession().invalidate();
            out.print("{\"status\": \"success\", \"message\": \"Logged out\"}");
        } else {
            resp.setStatus(HttpServletResponse.SC_NOT_FOUND);
        }
        out.flush();
    }

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        String path = req.getPathInfo();
        resp.setContentType("application/json");
        PrintWriter out = resp.getWriter();

        if ("/me".equals(path)) {
            HttpSession session = req.getSession(false);
            if (session != null && session.getAttribute("user") != null) {
                User user = (User) session.getAttribute("user");
                out.print(gson.toJson(user));
            } else {
                resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                out.print("{\"status\": \"error\", \"message\": \"Not logged in\"}");
            }
        }
        out.flush();
    }
}
