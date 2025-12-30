# Basic Employee Shift Manager

A simplified web-based tool to help small teams track and manage work shifts. Built with Java Servlets, MySQL, and Vanilla HTML/CSS/JS.

## Features

- **User Management**: Employees can register and log in.
- **Shift Creation**: Admins can assign shifts with start/end times.
- **Shift View**: Employees can see their upcoming schedules.
- **Rich Aesthetics**: Modern dark theme with glassmorphism design.

## Prerequisites

1. **Java JDK 8+**
2. **Maven** (for building)
3. **MySQL Server**
4. **Tomcat** (or any Servlet Container)

## Setup Instructions

### 1. Database Setup

1. Open your MySQL client (Workbench or Command Line).
2. Run the script `database.sql` located in the root directory.
   ```sql
   source database.sql;
   ```
3. This will create the `shift_manager_db` database and necessary tables.

### 2. Configure Application

1. Open `src/main/java/com/shiftmanager/dao/DBConnection.java`.
2. Update the `PASSWORD` constant with your MySQL root password.
   ```java
   private static final String PASSWORD = "your_password";
   ```

### 3. Build and Run

1. Open a terminal in the project root.
2. Run Maven to build the WAR file:
   ```bash
   mvn clean package
   ```
3. Copy the generated `target/shift-manager.war` file to your Tomcat `webapps` directory.
4. Start Tomcat.
5. Access the application at: `http://localhost:8080/shift-manager`

## Default Accounts

- **Admin**: username: `admin`, password: `admin123`
- **Employee**: username: `employee`, password: `emp123`
