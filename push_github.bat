@echo off
REM ============================================================
REM  Push kode SewaKos ke GitHub (jalankan dari folder sewakos)
REM  1. Buat repo KOSONG di https://github.com/new  (nama: sewakos,
REM     JANGAN centang "Add a README")
REM  2. Klik dua kali file ini, lalu tempel URL repo saat diminta
REM ============================================================
cd /d "%~dp0"
where git >nul 2>nul || (echo Git belum terpasang. Unduh di https://git-scm.com/download/win & pause & exit /b 1)
set /p REPO=Tempel URL repo GitHub (contoh https://github.com/username/sewakos.git):
if not exist .git git init -b main
git config user.email >nul 2>nul || (set /p GEMAIL=Email akun GitHub: & call git config user.email "%%GEMAIL%%")
git config user.name >nul 2>nul || (set /p GNAME=Nama kamu: & call git config user.name "%%GNAME%%")
git add .
git commit -m "SewaKos: front-end HTML/JS + back-end Express REST API (Modul 11)"
git remote remove origin 2>nul
git remote add origin %REPO%
git push -u origin main
echo.
echo Selesai. Buka %REPO% di browser untuk memastikan.
pause
