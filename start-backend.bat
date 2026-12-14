@echo off
chcp 65001 >nul
setlocal
set "JAVA_CMD=java"
if not defined JAVA_HOME if exist "D:\workbuddy\tools\jdk\jdk-17.0.21+9\bin\java.exe" set "JAVA_HOME=D:\workbuddy\tools\jdk\jdk-17.0.21+9"
if defined JAVA_HOME set "JAVA_CMD=%JAVA_HOME%\bin\java.exe"
if defined JAVA_HOME if not exist "%JAVA_CMD%" goto needjava
if not defined JAVA_HOME where java >nul 2>&1
if not defined JAVA_HOME if errorlevel 1 goto needjava
set "MVN_CMD=mvn"
if not defined MAVEN_HOME if exist "D:\workbuddy\tools\mvn\apache-maven-3.9.9\bin\mvn.cmd" set "MAVEN_HOME=D:\workbuddy\tools\mvn\apache-maven-3.9.9"
if defined MAVEN_HOME if exist "%MAVEN_HOME%\bin\mvn.cmd" set "MVN_CMD=%MAVEN_HOME%\bin\mvn.cmd"
cd /d "%~dp0backend"

if exist "target\rbac-skeleton-1.0.0.jar" goto runjar
echo [RBAC] jar not found, packaging ...
where mvn >nul 2>&1
if errorlevel 1 if not exist "%MVN_CMD%" goto needmaven
call "%MVN_CMD%" -B -DskipTests package
if errorlevel 1 goto fail

:runjar
echo [RBAC] backend starting on http://localhost:8088/api
"%JAVA_CMD%" -jar "target\rbac-skeleton-1.0.0.jar" --server.port=8088
goto end

:needjava
echo [RBAC] Java 17 was not found. Install JDK 17 or set JAVA_HOME.
goto fail

:needmaven
echo [RBAC] Maven was not found. Install Maven or set MAVEN_HOME.
goto fail

:fail
echo [RBAC] package failed, abort.
pause

:end
endlocal
