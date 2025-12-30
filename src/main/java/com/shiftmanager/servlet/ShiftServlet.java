package com.shiftmanager.servlet;

import com.google.gson.Gson;
import com.shiftmanager.dao.ShiftDAO;
import com.shiftmanager.model.Shift;
import com.shiftmanager.model.User;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import javax.servlet.http.HttpSession;
import java.io.IOException;
import java.io.PrintWriter;
import java.util.List;

@WebServlet(name = "ShiftServlet", urlPatterns = { "/shifts" })
public class ShiftServlet extends HttpServlet {

    private ShiftDAO shiftDAO = new ShiftDAO();
    private Gson gson = new Gson();

    @Override
    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");
        PrintWriter out = resp.getWriter();

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            out.print("{\"status\": \"error\", \"message\": \"Not logged in\"}");
            return;
        }

        User user = (User) session.getAttribute("user");
        List<Shift> shifts;

        // If Admin, show all. If Employee, show theirs?
        // Requirement says "Shift View: Employees can see their upcoming schedules."
        // But usually they might want to see who else is working?
        // Let's implement: Admin sees all, Employee sees theirs.

        if ("ADMIN".equalsIgnoreCase(user.getRole())) {
            shifts = shiftDAO.getAllShifts();
        } else {
            shifts = shiftDAO.getShiftsByUserId(user.getId());
        }

        out.print(gson.toJson(shifts));
        out.flush();
    }

    @Override
    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws ServletException, IOException {
        resp.setContentType("application/json");
        resp.setCharacterEncoding("UTF-8");
        PrintWriter out = resp.getWriter();

        HttpSession session = req.getSession(false);
        if (session == null || session.getAttribute("user") == null) {
            resp.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            return;
        }

        User user = (User) session.getAttribute("user");
        if (!"ADMIN".equalsIgnoreCase(user.getRole())) {
            resp.setStatus(HttpServletResponse.SC_FORBIDDEN);
            out.print("{\"status\": \"error\", \"message\": \"Only admins can create shifts\"}");
            return;
        }

        Shift newShift = gson.fromJson(req.getReader(), Shift.class);
        if (shiftDAO.createShift(newShift)) {
            out.print("{\"status\": \"success\", \"message\": \"Shift created\"}");
        } else {
            resp.setStatus(HttpServletResponse.SC_INTERNAL_SERVER_ERROR);
            out.print("{\"status\": \"error\", \"message\": \"Failed to create shift\"}");
        }
        out.flush();
    }
}
