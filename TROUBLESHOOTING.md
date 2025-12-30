# Troubleshooting Guide

## Issue: "mvn" is not recognized

The system cannot find the Maven command line tool (`mvn`). This is required to build the Java project.

### Solution 1: Run via IDE (Recommended)

If you have **IntelliJ IDEA**, **Eclipse**, or **VS Code** (with Java extensions):

1. Open this project folder in your IDE.
2. The IDE should detect the `pom.xml` file and automatically download dependencies.
3. Create a **Run Configuration** for a "Maven Build" with the goal `package`.
4. Or, if you have a Tomcat server configured in your IDE, deploy the project to it.

### Solution 2: Install Maven

1. Download Apache Maven from [https://maven.apache.org/download.cgi](https://maven.apache.org/download.cgi).
2. Extract the zip file to a location like `C:\Program Files\Apache\maven`.
3. Add the `bin` directory (e.g., `C:\Program Files\Apache\maven\bin`) to your System **PATH** environment variable.
4. Restart your terminal/VS Code.
5. Run `mvn clean package`.

## Issue: Network Error / Login Failed

If you see "Network Error" when logging in:

1. **Server Not Running**: Ensure your Tomcat server is running and the `.war` file is deployed.
2. **Database Connection**: Check `src/main/java/com/shiftmanager/dao/DBConnection.java` and ensure the password matches your MySQL installation.
3. **Protocol**: Do not open `index.html` directly (file://). You must access it via `http://localhost:8080/shift-manager`.
