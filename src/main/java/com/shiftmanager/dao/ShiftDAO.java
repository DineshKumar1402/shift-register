package com.shiftmanager.dao;

import com.shiftmanager.model.Shift;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class ShiftDAO {

    public boolean createShift(Shift shift) {
        String sql = "INSERT INTO shifts (user_id, start_time, end_time, description) VALUES (?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, shift.getUserId());
            stmt.setString(2, shift.getStartTime()); // Assuming format 'YYYY-MM-DD HH:MM:SS'
            stmt.setString(3, shift.getEndTime());
            stmt.setString(4, shift.getDescription());
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return false;
    }

    public List<Shift> getAllShifts() {
        List<Shift> shifts = new ArrayList<>();
        String sql = "SELECT s.*, u.full_name FROM shifts s JOIN users u ON s.user_id = u.id ORDER BY s.start_time ASC";
        try (Connection conn = DBConnection.getConnection();
                Statement stmt = conn.createStatement();
                ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                Shift shift = new Shift(
                        rs.getInt("id"),
                        rs.getInt("user_id"),
                        rs.getString("start_time"), // JDBC might return Timestamp.toString() which is fine
                        rs.getString("end_time"),
                        rs.getString("description"));
                shift.setUserName(rs.getString("full_name"));
                shifts.add(shift);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return shifts;
    }

    public List<Shift> getShiftsByUserId(int userId) {
        List<Shift> shifts = new ArrayList<>();
        String sql = "SELECT s.*, u.full_name FROM shifts s JOIN users u ON s.user_id = u.id WHERE s.user_id = ? ORDER BY s.start_time ASC";
        try (Connection conn = DBConnection.getConnection();
                PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, userId);
            ResultSet rs = stmt.executeQuery();
            while (rs.next()) {
                Shift shift = new Shift(
                        rs.getInt("id"),
                        rs.getInt("user_id"),
                        rs.getString("start_time"),
                        rs.getString("end_time"),
                        rs.getString("description"));
                shift.setUserName(rs.getString("full_name"));
                shifts.add(shift);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return shifts;
    }
}
