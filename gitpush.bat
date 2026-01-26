@echo off
REM Simple Git commit & push script

REM Ask for commit message
set /p commitmsg="Enter commit message: "

REM Stage all changes
git add .

REM Commit with message
git commit -m "%commitmsg%"

REM Push to main branch
git push origin main

echo.
echo Done! Your changes have been pushed.
pause
