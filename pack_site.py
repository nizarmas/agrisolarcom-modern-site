"""
AgriSolarCom Website Packager
Packs the live site into a portable ZIP for another computer or web hosting.
Run: python pack_site.py
Output: AgriSolarCom-Site.zip (next to this script)
"""

import os
import zipfile

SITE_DIR = os.path.dirname(os.path.abspath(__file__))
OUTPUT_ZIP = os.path.join(SITE_DIR, "AgriSolarCom-Site.zip")

EXCLUDE_DIRS = {
    ".git",
    "__pycache__",
    "Zip",
    "ppt-inbox",
    "data",
    "DOCS",
    "docs",
    "agent-transcripts",
}

# Packed copies of these are written from templates / current serve.py
EXCLUDE_FILES = {
    "pack_site.py",
    "AgriSolarCom-Site.zip",
    "README.txt",
    "run-site.bat",
}

EXCLUDE_EXT = {".pptx", ".ppt", ".docx", ".tsx"}

# Source dumps not used by the live pages
SKIP_NAME_PREFIXES = (
    "presentation-",
    "tadiran-",
    "orian-meeting-",
    "trisolarpresentation",
    "the-solar-pergola",
    "greenhouse-cucumber-rows",
    "greenhouse-agrivoltaic-",
)

LAUNCHER_BAT = r"""@echo off
setlocal
chcp 65001 >nul
echo ============================================
echo   AgriSolarCom Website
echo ============================================
echo.

cd /d "%~dp0"

where py >nul 2>nul
if %errorlevel%==0 (
  py serve.py
  goto :end
)

where python >nul 2>nul
if %errorlevel%==0 (
  python serve.py
  goto :end
)

echo ERROR: Python is not installed.
echo Download from https://www.python.org/downloads/
echo Check "Add Python to PATH" during install, then run this file again.
echo.
pause

:end
endlocal
"""

LAUNCHER_SH = """#!/bin/bash
echo "============================================"
echo "  AgriSolarCom Website"
echo "============================================"
echo ""
cd "$(dirname "$0")"
python3 serve.py 2>/dev/null || python serve.py
"""

README_PACK = """AgriSolarCom Website — portable package
========================================

This ZIP is the live site (HTML, CSS, JS, images, video).
No build step. No database.

------------------------------------------------
A) Copy to another computer
------------------------------------------------
1. Copy AgriSolarCom-Site.zip (USB, email, Drive, etc.)
2. Extract the ZIP to any folder
3. Install Python 3 if needed: https://www.python.org/downloads/
   On Windows, check "Add Python to PATH"
4. Windows: double-click start-site.bat
   Mac / Linux: run  ./start-site.sh
5. The site opens at http://localhost:8080/
   The same window also prints a network address (other devices on the LAN)

Stop the server with Ctrl+C.

------------------------------------------------
B) Put the site on the public internet
------------------------------------------------
This is a static website. Upload the EXTRACTED folder so that
index.html is in the web root (do not upload the ZIP itself).

Easy options:
  • Netlify: https://app.netlify.com/drop  — drag the extracted folder
  • Cloudflare Pages — connect a folder or Git repo
  • Any web host (cPanel): upload into public_html
  • GitHub Pages — put these files in the repo root

On a VPS (Linux server):
  unzip, then either:
    python3 serve.py
  or point nginx / Apache at this folder as the document root.

Firewall: if you use serve.py on a server, open TCP port 8080
(or put nginx on port 80/443 in front of the files).

------------------------------------------------
Pages
------------------------------------------------
Home, Technology, Grower Benefits, Projects, Turnkey, About,
FAQ, Contact, Calculator (password protected).

Calculator password: 7932
"""


def prune_walk_dirs(root: str, dirs: list) -> None:
    if os.path.normpath(root) == os.path.normpath(SITE_DIR):
        dirs[:] = [d for d in dirs if d not in EXCLUDE_DIRS]
    else:
        dirs[:] = [d for d in dirs if d not in {".git", "__pycache__"}]


def should_exclude(rel_path: str) -> bool:
    parts = rel_path.replace("\\", "/").split("/")
    if parts and parts[0] in EXCLUDE_DIRS:
        return True
    name = os.path.basename(rel_path)
    if name in EXCLUDE_FILES:
        return True
    _, ext = os.path.splitext(rel_path)
    if ext.lower() in EXCLUDE_EXT:
        return True
    if ext.lower() == ".py" and name != "serve.py":
        return True
    if len(parts) == 1 and ext.lower() in {".jpg", ".jpeg", ".png"}:
        return True
    if name.endswith("-source.png"):
        return True
    lower = name.lower()
    if any(lower.startswith(prefix) for prefix in SKIP_NAME_PREFIXES):
        return True
    return False


def main() -> None:
    print("Packing AgriSolarCom site...")
    count = 0
    serve_src = os.path.join(SITE_DIR, "serve.py")
    with zipfile.ZipFile(OUTPUT_ZIP, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("start-site.bat", LAUNCHER_BAT)
        zf.writestr("start-site.sh", LAUNCHER_SH)
        zf.write(serve_src, "serve.py")
        zf.writestr("README.txt", README_PACK)

        for root, dirs, files in os.walk(SITE_DIR):
            prune_walk_dirs(root, dirs)
            for name in files:
                full = os.path.join(root, name)
                rel = os.path.relpath(full, SITE_DIR)
                if should_exclude(rel):
                    continue
                if os.path.normpath(full) == os.path.normpath(serve_src):
                    continue
                zf.write(full, rel.replace("\\", "/"))
                count += 1
                print(f"  + {rel}")

    size_mb = os.path.getsize(OUTPUT_ZIP) / (1024 * 1024)
    print(f"\nDone! Packed {count} site files + launcher.")
    print(f"Output: {OUTPUT_ZIP}")
    print(f"Size: {size_mb:.1f} MB")


if __name__ == "__main__":
    main()
