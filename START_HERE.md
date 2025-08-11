# 🚀 PowerPoint Generator - START HERE

## ✅ Quick Start (Recommended)

Just run this single command:

```batch
quick-start.bat
```

This will:
1. Check prerequisites
2. Create necessary directories
3. Install all dependencies
4. Start both backend and frontend
5. Open your browser automatically

**That's it!** The app will open at http://localhost:5174

---

## 🔧 If You Encounter Issues

### Issue: "The system cannot find the file specified" (NumPy/C++ Compiler Error)

**Solution**: Use `quick-start.bat` instead of `start.bat`. It installs pre-built packages that don't need compilation.

### Issue: Port 5174 is in use

**Solution**: Edit `apps/frontend/vite.config.ts` and change the port number:
```javascript
server: {
  port: 3001,  // Change to any available port
```

### Issue: "Python not found"

**Solution**: 
1. Install Python 3.8+ from https://www.python.org/downloads/
2. During installation, check "Add Python to PATH"

### Issue: "Node not found"

**Solution**:
1. Install Node.js 16+ from https://nodejs.org/
2. Restart your terminal after installation

---

## 📊 Using the Application

### 1. Upload Data
- Drag and drop CSV/Excel files
- Or use the AI chat to describe what you need

### 2. Select Template
- Choose from professional templates
- Preview before selection

### 3. Generate
- Click "Generate Presentation"
- Watch real-time progress

### 4. AI Chat
Try commands like:
- "Create a sales report for Q3 2024"
- "Generate a pitch deck from my data"
- "Make a presentation with growth charts"

---

## 🔍 Verify Your Setup

Run this command to check everything:
```batch
python test_setup.py
```

---

## 📝 Configuration

Your Gemini API key is already configured! The app is ready to use.

If you need to change it, edit: `apps/backend/.env`

---

## 🌐 Access Points

- **App**: http://localhost:5174
- **API**: http://localhost:8000
- **API Docs**: http://localhost:8000/docs

---

## 💡 Tips

1. Start with **Basic Mode** if you're new
2. Try the **AI Chat** for quick presentations
3. Upload **sample data** to test features
4. Check the **API docs** for advanced usage

---

## ⚡ Ready!

Just run `quick-start.bat` and start creating AI-powered presentations!