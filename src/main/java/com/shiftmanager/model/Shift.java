package com.shiftmanager.model;

import java.sql.Timestamp;

public class Shift {
    private int id;
    private int userId;
    private String startTime; // Storing as String for JSON simplicity, or use Timestamp
    private String endTime;
    private String description;
    private String userName; // For display purposes

    public Shift() {}

    public Shift(int id, int userId, String startTime, String endTime, String description) {
        this.id = id;
        this.userId = userId;
        this.startTime = startTime;
        this.endTime = endTime;
        this.description = description;
    }

    public int getId() { return id; }
    public void setId(int id) { this.id = id; }
    public int getUserId() { return userId; }
    public void setUserId(int userId) { this.userId = userId; }
    public String getStartTime() { return startTime; }
    public void setStartTime(String startTime) { this.startTime = startTime; }
    public String getEndTime() { return endTime; }
    public void setEndTime(String endTime) { this.endTime = endTime; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getUserName() { return userName; }
    public void setUserName(String userName) { this.userName = userName; }
}
