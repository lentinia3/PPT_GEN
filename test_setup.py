#!/usr/bin/env python3
"""
Quick test script to verify the setup is working correctly
"""

import os
import sys
import json
from pathlib import Path

def check_python_version():
    """Check if Python version is 3.8+"""
    version = sys.version_info
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        return False, f"Python {version.major}.{version.minor}"
    return True, f"Python {version.major}.{version.minor}"

def check_file_exists(filepath, description):
    """Check if a file exists"""
    if Path(filepath).exists():
        return True, f"✓ {description}"
    return False, f"✗ {description} (missing)"

def check_env_var(var_name, description):
    """Check if environment variable is set"""
    value = os.getenv(var_name)
    if value:
        # Hide API key for security
        if "KEY" in var_name or "SECRET" in var_name:
            value = value[:8] + "..." if len(value) > 8 else "***"
        return True, f"✓ {description}: {value}"
    return False, f"✗ {description} (not set)"

def check_directory(dirpath, description):
    """Check if directory exists"""
    path = Path(dirpath)
    if path.exists() and path.is_dir():
        return True, f"✓ {description}"
    return False, f"✗ {description} (missing)"

def main():
    print("=" * 60)
    print("PowerPoint Generator Setup Verification")
    print("=" * 60)
    print()
    
    all_good = True
    
    # Check Python version
    print("1. Python Environment:")
    ok, msg = check_python_version()
    print(f"   {msg}")
    if not ok:
        all_good = False
        print("   ⚠ Please install Python 3.8 or higher")
    
    # Check environment files
    print("\n2. Environment Files:")
    checks = [
        check_file_exists(".env", "Root .env file"),
        check_file_exists("apps/backend/.env", "Backend .env file"),
        check_file_exists("apps/frontend/.env", "Frontend .env file"),
    ]
    for ok, msg in checks:
        print(f"   {msg}")
        if not ok:
            all_good = False
    
    # Check API keys
    print("\n3. API Keys (from backend .env):")
    # Load backend .env
    backend_env_path = Path("apps/backend/.env")
    if backend_env_path.exists():
        with open(backend_env_path) as f:
            for line in f:
                if "GEMINI_API_KEY" in line:
                    key = line.split("=")[1].strip()
                    if key and key != "your-key-here":
                        print(f"   ✓ Gemini API Key: {key[:8]}...")
                    else:
                        print("   ✗ Gemini API Key not configured")
                        all_good = False
    
    # Check directories
    print("\n4. Required Directories:")
    dirs = [
        check_directory("apps/backend", "Backend application"),
        check_directory("apps/frontend", "Frontend application"),
        check_directory("apps/backend/app", "Backend source code"),
        check_directory("apps/frontend/src", "Frontend source code"),
    ]
    for ok, msg in dirs:
        print(f"   {msg}")
        if not ok:
            all_good = False
    
    # Check package files
    print("\n5. Package Configuration:")
    packages = [
        check_file_exists("package.json", "Root package.json"),
        check_file_exists("apps/backend/requirements.txt", "Python requirements"),
        check_file_exists("apps/frontend/package.json", "Frontend package.json"),
        check_file_exists("docker-compose.yml", "Docker Compose config"),
    ]
    for ok, msg in packages:
        print(f"   {msg}")
        if not ok:
            all_good = False
    
    # Check startup scripts
    print("\n6. Startup Scripts:")
    scripts = [
        check_file_exists("start.bat", "Windows startup script"),
        check_file_exists("setup.bat", "Windows setup script"),
        check_file_exists("apps/backend/start_server.py", "Backend server script"),
    ]
    for ok, msg in scripts:
        print(f"   {msg}")
        if not ok:
            all_good = False
    
    print("\n" + "=" * 60)
    if all_good:
        print("✅ All checks passed! Your setup is ready.")
        print("\nNext steps:")
        print("1. Run 'setup.bat' to create necessary directories")
        print("2. Run 'start.bat' to launch the application")
        print("3. Open http://localhost:5173 in your browser")
    else:
        print("⚠ Some checks failed. Please fix the issues above.")
        print("\nTroubleshooting:")
        print("1. Make sure you're in the project root directory")
        print("2. Check that all files were created properly")
        print("3. Verify your API keys are correctly set")
    print("=" * 60)

if __name__ == "__main__":
    main()