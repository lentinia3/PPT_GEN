#!/usr/bin/env node

/**
 * PPT Generator - Node.js Smart Launcher
 * Cross-platform launcher for starting all services
 */

const { spawn, exec } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m'
};

// Utility functions
const log = {
  info: (msg) => console.log(`${colors.cyan}ℹ${colors.reset} ${msg}`),
  success: (msg) => console.log(`${colors.green}✓${colors.reset} ${msg}`),
  error: (msg) => console.log(`${colors.red}✗${colors.reset} ${msg}`),
  warning: (msg) => console.log(`${colors.yellow}⚠${colors.reset} ${msg}`),
  header: (msg) => {
    console.log(`\n${colors.cyan}${'='.repeat(50)}${colors.reset}`);
    console.log(`${colors.cyan}    ${msg}${colors.reset}`);
    console.log(`${colors.cyan}${'='.repeat(50)}${colors.reset}\n`);
  }
};

// Check if a command exists
function commandExists(command) {
  return new Promise((resolve) => {
    const cmd = os.platform() === 'win32' ? 'where' : 'which';
    exec(`${cmd} ${command}`, (error) => {
      resolve(!error);
    });
  });
}

// Wait for a URL to be accessible
function waitForServer(url, timeout = 30000) {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const check = () => {
      http.get(url, (res) => {
        if (res.statusCode === 200 || res.statusCode === 404) {
          resolve(true);
        } else {
          retry();
        }
      }).on('error', retry);
    };
    
    const retry = () => {
      if (Date.now() - startTime < timeout) {
        setTimeout(check, 500);
      } else {
        resolve(false);
      }
    };
    
    check();
  });
}

// Setup backend
async function setupBackend() {
  log.info('Setting up backend...');
  
  const backendPath = path.join(__dirname, 'apps', 'backend');
  const venvPath = path.join(backendPath, 'venv');
  
  // Check if virtual environment exists
  if (!fs.existsSync(venvPath)) {
    log.warning('Virtual environment not found, creating...');
    
    await new Promise((resolve, reject) => {
      const process = exec('python -m venv venv', { cwd: backendPath });
      process.on('close', (code) => {
        if (code === 0) {
          log.success('Virtual environment created');
          resolve();
        } else {
          reject(new Error('Failed to create virtual environment'));
        }
      });
    });
    
    // Install dependencies
    log.info('Installing backend dependencies...');
    const pipPath = os.platform() === 'win32' 
      ? path.join(venvPath, 'Scripts', 'pip.exe')
      : path.join(venvPath, 'bin', 'pip');
    
    const reqFile = os.platform() === 'win32' && 
                    fs.existsSync(path.join(backendPath, 'requirements-windows.txt'))
                    ? 'requirements-windows.txt' 
                    : 'requirements.txt';
    
    await new Promise((resolve, reject) => {
      const process = exec(`"${pipPath}" install -q -r ${reqFile}`, { cwd: backendPath });
      process.on('close', (code) => {
        if (code === 0) {
          log.success('Backend dependencies installed');
          resolve();
        } else {
          reject(new Error('Failed to install backend dependencies'));
        }
      });
    });
  } else {
    log.success('Virtual environment exists');
  }
  
  // Start backend server
  log.info('Starting backend server...');
  const pythonPath = os.platform() === 'win32'
    ? path.join(venvPath, 'Scripts', 'python.exe')
    : path.join(venvPath, 'bin', 'python');
  
  const backend = spawn(pythonPath, ['start_server.py'], {
    cwd: backendPath,
    stdio: 'inherit',
    shell: os.platform() === 'win32'
  });
  
  backend.on('error', (err) => {
    log.error(`Backend error: ${err.message}`);
  });
  
  return backend;
}

// Setup frontend
async function setupFrontend() {
  log.info('Setting up frontend...');
  
  const frontendPath = path.join(__dirname, 'apps', 'frontend');
  
  // Check if node_modules exists
  if (!fs.existsSync(path.join(frontendPath, 'node_modules'))) {
    log.warning('Node modules not found, installing...');
    
    await new Promise((resolve, reject) => {
      const process = exec('npm install --silent', { cwd: frontendPath });
      process.on('close', (code) => {
        if (code === 0) {
          log.success('Frontend dependencies installed');
          resolve();
        } else {
          reject(new Error('Failed to install frontend dependencies'));
        }
      });
    });
  } else {
    log.success('Node modules exist');
  }
  
  // Start frontend server
  log.info('Starting frontend server...');
  const frontend = spawn('npm', ['run', 'dev'], {
    cwd: frontendPath,
    stdio: 'inherit',
    shell: os.platform() === 'win32'
  });
  
  frontend.on('error', (err) => {
    log.error(`Frontend error: ${err.message}`);
  });
  
  return frontend;
}

// Main launcher
async function main() {
  log.header('PPT Generator - Smart Launcher');
  
  // Check requirements
  log.info('Checking requirements...');
  
  const hasPython = await commandExists('python');
  const hasNode = await commandExists('node');
  
  if (!hasPython) {
    log.error('Python is not installed. Please install Python 3.8+ from https://python.org');
    process.exit(1);
  }
  log.success('Python detected');
  
  if (!hasNode) {
    log.error('Node.js is not installed. Please install from https://nodejs.org');
    process.exit(1);
  }
  log.success('Node.js detected');
  
  const processes = [];
  
  try {
    // Setup and start services
    const backend = await setupBackend();
    processes.push(backend);
    
    // Wait a bit for backend to initialize
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const frontend = await setupFrontend();
    processes.push(frontend);
    
    // Wait for services to be ready
    log.info('Waiting for services to be ready...');
    
    const backendReady = await waitForServer('http://localhost:8000', 15000);
    if (backendReady) {
      log.success('Backend is ready at http://localhost:8000');
    } else {
      log.warning('Backend may still be starting...');
    }
    
    const frontendReady = await waitForServer('http://localhost:5175', 15000);
    if (frontendReady) {
      log.success('Frontend is ready at http://localhost:5175');
    } else {
      log.warning('Frontend may still be starting...');
    }
    
    // Success message
    log.header('All Services Running!');
    console.log(`Backend API: ${colors.cyan}http://localhost:8000${colors.reset}`);
    console.log(`API Docs:    ${colors.cyan}http://localhost:8000/docs${colors.reset}`);
    console.log(`Frontend:    ${colors.cyan}http://localhost:5175${colors.reset}\n`);
    
    // Open browser
    log.info('Opening application in browser...');
    const platform = os.platform();
    const url = 'http://localhost:5175';
    
    if (platform === 'win32') {
      exec(`start ${url}`);
    } else if (platform === 'darwin') {
      exec(`open ${url}`);
    } else {
      exec(`xdg-open ${url}`);
    }
    
    console.log(`\n${colors.yellow}Press Ctrl+C to stop all services${colors.reset}\n`);
    
    // Handle shutdown
    process.on('SIGINT', () => {
      log.warning('\nShutting down services...');
      processes.forEach(p => p.kill());
      log.success('All services stopped');
      process.exit(0);
    });
    
  } catch (error) {
    log.error(`Failed to start services: ${error.message}`);
    processes.forEach(p => p.kill());
    process.exit(1);
  }
}

// Run the launcher
if (require.main === module) {
  main().catch(err => {
    log.error(`Launcher error: ${err.message}`);
    process.exit(1);
  });
}