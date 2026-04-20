# ============================================================
# FINAL-PUSH.ps1  —  Run this ONE time. That's it.
# ============================================================

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "   Natours - Final Clean Push" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Step 1 - Wipe old git history
Write-Host "[1/6] Removing old git history..." -ForegroundColor Yellow
if (Test-Path ".git") {
    Remove-Item -Recurse -Force ".git"
    Write-Host "      Done." -ForegroundColor Green
}

# Step 2 - Remove compiled/secret files physically from disk
Write-Host "[2/6] Removing compiled and secret files..." -ForegroundColor Yellow
$filesToDelete = @(
    "public\js\bundle.js",
    "public\js\bundle.js.map",
    "public\js\mapbox.js",
    "app.bundled.js",
    "app.js.map",
    "public\overview.html",
    "public\tour.html"
)
foreach ($f in $filesToDelete) {
    if (Test-Path $f) {
        Remove-Item -Force $f
        Write-Host "      Deleted: $f" -ForegroundColor Gray
    }
}
if (Test-Path ".parcel-cache") {
    Remove-Item -Recurse -Force ".parcel-cache"
    Write-Host "      Deleted: .parcel-cache" -ForegroundColor Gray
}
Write-Host "      Done." -ForegroundColor Green

# Step 3 - Fresh git init
Write-Host "[3/6] Initialising fresh git repo..." -ForegroundColor Yellow
git init
git branch -M main
Write-Host "      Done." -ForegroundColor Green

# Step 4 - Stage all files
Write-Host "[4/6] Staging all clean files..." -ForegroundColor Yellow
git add .
Write-Host "      Done." -ForegroundColor Green

# Step 5 - First commit
Write-Host "[5/6] Creating first commit..." -ForegroundColor Yellow
git commit -m "initial commit: natours full-stack app with HTML frontend"
Write-Host "      Done." -ForegroundColor Green

# Step 6 - Add remote and FORCE push
Write-Host "[6/6] Pushing to GitHub (force)..." -ForegroundColor Yellow
git remote add origin https://github.com/HitikVachheta07/Natours-project.git
git push --force -u origin main

Write-Host ""
if ($LASTEXITCODE -eq 0) {
    Write-Host "======================================" -ForegroundColor Green
    Write-Host "  SUCCESS! Pushed to GitHub cleanly." -ForegroundColor Green
    Write-Host "======================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "  Test locally  : npm start" -ForegroundColor White
    Write-Host "  Open browser  : http://127.0.0.1:7000" -ForegroundColor White
    Write-Host "  Deploy to AWS : Trigger Jenkins pipeline" -ForegroundColor White
} else {
    Write-Host "  Push FAILED. See error above." -ForegroundColor Red
}
