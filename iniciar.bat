@echo off
echo ============================================
echo   Sistema de Orientacion Vocacional
echo ============================================

:: Iniciar backend en segundo plano
echo Iniciando backend...
start "BACKEND" cmd /k "cd /d "%~dp0backend" && uvicorn app.main:app --reload"

:: Esperar 3 segundos a que arranque
timeout /t 3 /nobreak > nul

:: Iniciar frontend en segundo plano
echo Iniciando frontend...
start "FRONTEND" cmd /k "cd /d "%~dp0frontend" && npx serve ."

:: Esperar 2 segundos
timeout /t 2 /nobreak > nul

:: Abrir navegador
echo Abriendo navegador...
start http://localhost:3000

echo.
echo ============================================
echo   Backend:  http://127.0.0.1:8000
echo   Frontend: http://localhost:3000
echo ============================================
echo.
echo NO cierres las ventanas negras que se abrieron.
pause
