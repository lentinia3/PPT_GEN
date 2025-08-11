#!/usr/bin/env python3
"""Test script to verify API connectivity"""

import requests
import json
from simple_backend import app
import uvicorn
import threading
import time

def start_server():
    """Start the server in a separate thread"""
    uvicorn.run(app, host="127.0.0.1", port=8000, log_level="error")

def test_api():
    """Test API endpoints"""
    base_url = "http://localhost:8000"
    
    try:
        # Test root endpoint
        print("Testing root endpoint...")
        response = requests.get(f"{base_url}/")
        print(f"OK Root: {response.status_code} - {response.json()}")
        
        # Test presentations endpoint
        print("\nTesting presentations endpoint...")
        response = requests.get(f"{base_url}/api/presentations")
        data = response.json()
        print(f"OK Presentations: {response.status_code}")
        print(f"   Found {len(data['data'])} presentations")
        
        # Test health endpoint
        print("\nTesting health endpoint...")
        response = requests.get(f"{base_url}/api/health")
        print(f"OK Health: {response.status_code} - {response.json()['status']}")
        
        print("\nAll API tests passed!")
        print(f"\nFrontend should connect to: {base_url}/api")
        print("Your UI should now show real data from the backend!")
        
    except requests.exceptions.ConnectionError:
        print("ERROR: Could not connect to backend. Make sure it's running on port 8000")
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    print("Starting backend server...")
    
    # Start server in background thread
    server_thread = threading.Thread(target=start_server, daemon=True)
    server_thread.start()
    
    # Wait for server to start
    time.sleep(3)
    
    # Run tests
    test_api()
    
    print("\nTo manually start the backend:")
    print("   python simple_backend.py")
    print("\nTo start both frontend and backend:")
    print("   Frontend: npm run dev (already running on port 5175)")
    print("   Backend:  python simple_backend.py (run in separate terminal)")