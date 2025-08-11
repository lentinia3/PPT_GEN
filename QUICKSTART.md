# 🚀 PowerPoint Generator - Quick Start Guide

## Prerequisites

Before starting, ensure you have:
- ✅ Python 3.8+ installed ([Download Python](https://www.python.org/downloads/))
- ✅ Node.js 16+ installed ([Download Node.js](https://nodejs.org/))
- ✅ Your Gemini API key (already configured in `.env`)

## 🎯 Quick Start (Windows)

### Step 1: Run Setup
Open Command Prompt or PowerShell in the project folder and run:
```batch
setup.bat
```
This will create all necessary directories.

### Step 2: Start the Application
```batch
start.bat
```
This will:
1. Install all dependencies (first time only)
2. Start the backend server on http://localhost:8000
3. Start the frontend on http://localhost:5174
4. Open your browser automatically

## 🎯 Quick Start (Mac/Linux)

### Step 1: Make scripts executable
```bash
chmod +x start.sh setup.sh
```

### Step 2: Run Setup
```bash
./setup.sh
```

### Step 3: Start the Application
```bash
./start.sh
```

## 📱 Using the Application

### 1. Dashboard
- View your presentation history
- See generation statistics
- Quick access to create new presentations

### 2. Create Presentation
Click "Create New Presentation" and follow the workflow:

#### Step 1: Upload Data
- Drag and drop your CSV/Excel file
- Or paste data directly
- Or use the AI chat to describe what you need

#### Step 2: Select Template
- Choose from professional templates
- Preview each template
- Or start with a blank template

#### Step 3: Configure Settings
- **Basic Mode**: Simple options, smart defaults
- **Advanced Mode**: More customization options
- **Expert Mode**: Full control over all settings

#### Step 4: Generate
- Click "Generate Presentation"
- Watch real-time progress
- Preview slides as they're created

### 3. AI Chat Interface
Use natural language to create presentations:
- "Create a quarterly sales report for Q3 2024"
- "Generate a pitch deck for our new product"
- "Make a presentation from this data with growth charts"

## 🛠️ Manual Setup (if scripts don't work)

### Backend Setup
```bash
cd apps/backend

# Create virtual environment
python -m venv venv

# Activate it (Windows)
venv\Scripts\activate

# Activate it (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start server
python start_server.py
```

### Frontend Setup (new terminal)
```bash
cd apps/frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## 📊 Features Available

### AI-Powered Features
- ✅ **Smart Narratives**: AI generates insights from your data
- ✅ **Chart Selection**: AI picks the best visualizations
- ✅ **Dynamic Layouts**: Adaptive slide designs
- ✅ **Natural Language**: Chat interface for easy creation

### Data Input Options
- CSV files
- Excel files (xlsx, xls)
- Direct paste
- JSON data
- Natural language descriptions

### Export Options
- PowerPoint (.pptx)
- PDF (coming soon)
- Images (coming soon)

## 🔧 Troubleshooting

### Problem: "Python not found"
**Solution**: Install Python from https://python.org and add to PATH

### Problem: "Node not found"
**Solution**: Install Node.js from https://nodejs.org

### Problem: "Port already in use"
**Solution**: 
- Backend: Change port in `apps/backend/.env` (PORT=8001)
- Frontend: Change port in `apps/frontend/vite.config.ts`

### Problem: "API key error"
**Solution**: Check your Gemini API key in `apps/backend/.env`

### Problem: "Cannot connect to backend"
**Solution**: 
1. Ensure backend is running (check http://localhost:8000/docs)
2. Check CORS settings in backend `.env`
3. Verify frontend `.env` has correct API_URL

## 📝 Test Your Setup

Run the test script to verify everything is configured:
```bash
python test_setup.py
```

## 🎨 Customization

### Add Your Own Templates
1. Create a PowerPoint template
2. Save it to `apps/backend/templates/`
3. Restart the backend server
4. Template will appear in the gallery

### Change Branding
Edit `apps/frontend/src/App.tsx` to update:
- Application name
- Logo
- Color scheme
- Footer text

## 📞 Support

If you encounter issues:
1. Check the [Troubleshooting](#-troubleshooting) section
2. Run `python test_setup.py` to verify setup
3. Check console logs for error messages
4. Ensure all prerequisites are installed

## 🎉 Ready to Go!

Your PowerPoint Generator is now ready. Open http://localhost:5174 and start creating amazing presentations with AI!

---

**Tips:**
- Start with Basic Mode if you're new
- Try the AI chat for quick presentations
- Upload sample data to test the features
- Check API docs at http://localhost:8000/docs