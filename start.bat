@echo off
cd /d "%~dp0"
echo.
echo  Spanish for Nancy - El cuerpo humano
echo  Abriendo http://localhost:5180 ...
echo  Deja esta ventana abierta mientras usas la aplicacion.
echo.
start "" "http://localhost:5180/"
python -m http.server 5180 --bind 127.0.0.1
