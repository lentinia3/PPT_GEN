#!/usr/bin/env python3
"""
PPT Generator - Smart Launcher
Automatically sets up and starts both backend and frontend services
"""

import os
import sys
import subprocess
import time
import webbrowser
import platform
from pathlib import Path
import threading
import signal

# ANSI color codes for pretty output
class Colors:
    HEADER = '\033[95m'
    BLUE = '\033[94m'
    CYAN = '\033[96m'
    GREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'

def print_header():
    """Print application header"""
    print(f"{Colors.CYAN}{'='*50}{Colors.ENDC}")
    print(f"{Colors.CYAN}    PPT Generator - Smart Launcher{Colors.ENDC}")
    print(f"{Colors.CYAN}{'='*50}{Colors.ENDC}\n")

def check_python():
    """Check if Python is properly installed"""
    try:
        version = sys.version_info
        if version.major < 3 or (version.major == 3 and version.minor < 8):
            print(f"{Colors.FAIL}✗ Python 3.8+ required (found {version.major}.{version.minor}){Colors.ENDC}")
            return False
        print(f"{Colors.GREEN}✓ Python {version.major}.{version.minor} detected{Colors.ENDC}")
        return True
    except Exception as e:
        print(f"{Colors.FAIL}✗ Python check failed: {e}{Colors.ENDC}")
        return False

def check_node():
    """Check if Node.js is installed"""
    try:
        result = subprocess.run(['node', '--version'], capture_output=True, text=True)
        if result.returncode == 0:
            print(f"{Colors.GREEN}✓ Node.js {result.stdout.strip()} detected{Colors.ENDC}")
            return True
    except FileNotFoundError:
        pass
    print(f"{Colors.FAIL}✗ Node.js not found. Please install from https://nodejs.org{Colors.ENDC}")
    return False

def setup_backend():
    """Setup and start backend server"""
    backend_path = Path(__file__).parent / 'apps' / 'backend'
    venv_path = backend_path / 'venv'
    
    print(f"\n{Colors.BLUE}[Backend Setup]{Colors.ENDC}")
    
    # Create virtual environment if needed
    if not venv_path.exists():
        print("  Creating virtual environment...")
        subprocess.run([sys.executable, '-m', 'venv', str(venv_path)], 
                      cwd=backend_path, check=True)
        
        # Install dependencies
        print("  Installing dependencies...")
        pip_path = venv_path / 'Scripts' / 'pip.exe' if platform.system() == 'Windows' else venv_path / 'bin' / 'pip'
        
        req_file = 'requirements-windows.txt' if platform.system() == 'Windows' and \
                   (backend_path / 'requirements-windows.txt').exists() else 'requirements.txt'
        
        subprocess.run([str(pip_path), 'install', '-q', '-r', req_file], 
                      cwd=backend_path, check=True)
        print(f"  {Colors.GREEN}✓ Backend dependencies installed{Colors.ENDC}")
    else:
        print(f"  {Colors.GREEN}✓ Virtual environment exists{Colors.ENDC}")
    
    # Start backend server
    print("  Starting backend server...")
    python_path = venv_path / 'Scripts' / 'python.exe' if platform.system() == 'Windows' else venv_path / 'bin' / 'python'
    
    backend_process = subprocess.Popen(
        [str(python_path), 'start_server.py'],
        cwd=backend_path,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        creationflags=subprocess.CREATE_NEW_CONSOLE if platform.system() == 'Windows' else 0
    )
    
    print(f"  {Colors.GREEN}✓ Backend started on http://localhost:8000{Colors.ENDC}")
    return backend_process

def setup_frontend():
    """Setup and start frontend server"""
    frontend_path = Path(__file__).parent / 'apps' / 'frontend'
    
    print(f"\n{Colors.BLUE}[Frontend Setup]{Colors.ENDC}")
    
    # Install dependencies if needed
    if not (frontend_path / 'node_modules').exists():
        print("  Installing dependencies...")
        subprocess.run(['npm', 'install', '--silent'], 
                      cwd=frontend_path, check=True)
        print(f"  {Colors.GREEN}✓ Frontend dependencies installed{Colors.ENDC}")
    else:
        print(f"  {Colors.GREEN}✓ Node modules exist{Colors.ENDC}")
    
    # Start frontend server
    print("  Starting frontend server...")
    frontend_process = subprocess.Popen(
        ['npm', 'run', 'dev'],
        cwd=frontend_path,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        creationflags=subprocess.CREATE_NEW_CONSOLE if platform.system() == 'Windows' else 0
    )
    
    print(f"  {Colors.GREEN}✓ Frontend started on http://localhost:5175{Colors.ENDC}")
    return frontend_process

def wait_for_server(url, timeout=30):
    """Wait for a server to be ready"""
    import urllib.request
    import urllib.error
    
    start_time = time.time()
    while time.time() - start_time < timeout:
        try:
            urllib.request.urlopen(url)
            return True
        except (urllib.error.URLError, ConnectionRefusedError):
            time.sleep(0.5)
    return False

def main():
    """Main launcher function"""
    print_header()
    
    # Check requirements
    if not check_python() or not check_node():
        print(f"\n{Colors.FAIL}Please install missing requirements and try again.{Colors.ENDC}")
        input("\nPress Enter to exit...")
        return 1
    
    processes = []
    
    try:
        # Setup and start services
        backend_process = setup_backend()
        processes.append(backend_process)
        time.sleep(2)  # Give backend time to start
        
        frontend_process = setup_frontend()
        processes.append(frontend_process)
        
        # Wait for services to be ready
        print(f"\n{Colors.CYAN}Waiting for services to be ready...{Colors.ENDC}")
        
        if wait_for_server('http://localhost:8000/health', timeout=15):
            print(f"  {Colors.GREEN}✓ Backend is ready{Colors.ENDC}")
        else:
            print(f"  {Colors.WARNING}⚠ Backend may still be starting{Colors.ENDC}")
        
        if wait_for_server('http://localhost:5175', timeout=15):
            print(f"  {Colors.GREEN}✓ Frontend is ready{Colors.ENDC}")
        else:
            print(f"  {Colors.WARNING}⚠ Frontend may still be starting{Colors.ENDC}")
        
        # Success message
        print(f"\n{Colors.GREEN}{'='*50}{Colors.ENDC}")
        print(f"{Colors.GREEN}    All Services Running Successfully!{Colors.ENDC}")
        print(f"{Colors.GREEN}{'='*50}{Colors.ENDC}\n")
        
        print(f"Backend API: {Colors.CYAN}http://localhost:8000{Colors.ENDC}")
        print(f"API Docs:    {Colors.CYAN}http://localhost:8000/docs{Colors.ENDC}")
        print(f"Frontend:    {Colors.CYAN}http://localhost:5175{Colors.ENDC}\n")
        
        # Open browser
        print("Opening application in browser...")
        webbrowser.open('http://localhost:5175')
        
        print(f"\n{Colors.WARNING}Press Ctrl+C to stop all services{Colors.ENDC}")
        
        # Keep running
        while True:
            time.sleep(1)
            
    except KeyboardInterrupt:
        print(f"\n\n{Colors.CYAN}Shutting down services...{Colors.ENDC}")
        for process in processes:
            process.terminate()
            process.wait()
        print(f"{Colors.GREEN}✓ All services stopped{Colors.ENDC}")
        
    except Exception as e:
        print(f"\n{Colors.FAIL}Error: {e}{Colors.ENDC}")
        return 1
    
    return 0

if __name__ == '__main__':
    sys.exit(main())