# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Environment Setup
```bash
# Create and activate virtual environment
python -m venv ppt_automation_env
# Windows activation:
ppt_automation_env\Scripts\activate
# Unix/MacOS activation:
source ppt_automation_env/bin/activate

# Install dependencies
pip install python-pptx pandas openpyxl pillow matplotlib seaborn google-generativeai aiofiles numpy
```

### Running the System
```python
# Run the main automation script
python ppt-automation-system.py

# Create sample data for testing
python -c "from ppt-automation-system import create_sample_data_file; create_sample_data_file()"

# Validate a PowerPoint template
python -c "from ppt-automation-system import validate_template; validate_template('templates/sales_template.pptx')"
```

## Architecture Overview

This is a PowerPoint automation system designed for automated presentation generation from data files. The system uses the Gemini API for AI-powered content enhancement.

### Core Components

1. **PowerPointAutomation** (lines 158-323): Main orchestrator that processes data batches and generates presentations
   - Manages template registration and data processing pipeline
   - Coordinates between all other components

2. **GeminiEnhancer** (lines 52-102): AI integration for content generation
   - Generates insights, summaries, and narratives from data
   - Suggests optimal visualizations and creates compelling chart titles

3. **ChartGenerator** (lines 104-156): Creates data visualizations optimized for storytelling
   - Supports multiple chart types (bar, line, scatter, heatmap)
   - Applies consistent styling and highlighting

4. **Data Models**:
   - `SlideMapping` (lines 34-41): Maps data columns to slide placeholders
   - `TemplateConfig` (lines 43-50): Defines template structure and styling

### Data Flow

1. CSV/Excel data → PowerPointAutomation.process_batch()
2. For each record:
   - Generate AI insights via GeminiEnhancer
   - Map data to template placeholders
   - Generate charts via ChartGenerator
   - Update slide elements (text, charts, images, tables)
3. Output saved to `generated_presentations/` directory

### Key Integration Points

- **Gemini API**: Requires API key configuration (line 327)
- **Template System**: PowerPoint templates with named placeholders
- **Data Sources**: CSV or Excel files with specific column structure
- **Web API**: FastAPI endpoint example provided in setup documentation

## Template Requirements

PowerPoint templates must have:
- Named placeholders accessible via slide.placeholders
- Consistent slide layouts matching SlideMapping configurations
- Placeholder types: text, image, chart, table

## Configuration Pattern

Templates are configured using TemplateConfig objects that define:
- Slide layout indices
- Mapping dictionaries for each element type
- Brand colors and font settings
- Chart positioning and sizing

See example configuration in lines 333-400 for the quarterly sales template structure.