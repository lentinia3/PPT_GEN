# PowerPoint Automation System Setup Guide

## Installation Requirements

```bash
# Create virtual environment
python -m venv ppt_automation_env
source ppt_automation_env/bin/activate  # On Windows: ppt_automation_env\Scripts\activate

# Install required packages
pip install python-pptx
pip install pandas openpyxl
pip install pillow
pip install matplotlib seaborn
pip install google-generativeai
pip install aiofiles
pip install numpy
```

## Quick Start Guide

### 1. Set Up Your Gemini API Key

```python
# Get your API key from: https://makersuite.google.com/app/apikey
GEMINI_API_KEY = "your-api-key-here"
```

### 2. Prepare Your Data

Your CSV/Excel file should have columns like:
- **Identification**: company_name, contact_name, date
- **Metrics**: revenue, growth_rate, market_share, etc.
- **Time Series**: q1_sales, q2_sales, q3_sales, q4_sales
- **Images**: logo_path, product_image_path
- **Text Content**: summary, key_insights, recommendations

### 3. Create PowerPoint Templates

In PowerPoint:
1. Create a new presentation
2. Set up master slides with placeholders
3. Name your placeholders (Developer tab → Selection Pane)
4. Save as template (.pptx)

### 4. Define Your Mapping Configuration

```python
from ppt_automation import TemplateConfig, SlideMapping

config = TemplateConfig(
    template_path="your_template.pptx",
    name="sales_template",
    slide_mappings=[
        SlideMapping(
            slide_layout=0,
            text_mappings={
                "Title": "company_name",
                "Subtitle": "report_date"
            },
            chart_mappings={
                "performance_chart": {
                    "type": "line",
                    "data_columns": ["jan", "feb", "mar", "apr"],
                    "context": "Monthly performance trend"
                }
            },
            image_mappings={"company_logo": "logo_path"},
            table_mappings={}
        )
    ],
    brand_colors={"primary": "#003366"},
    font_settings={"title": {"size": 24}}
)
```

## Advanced Features

### 1. Custom Chart Types

```python
# Add to ChartGenerator class
def create_combination_chart(self, data1, data2, title):
    fig, ax1 = plt.subplots(figsize=(10, 6))
    
    # Bar chart
    ax1.bar(data1.index, data1.values, alpha=0.7, color='blue')
    ax1.set_ylabel('Revenue ($)', color='blue')
    
    # Line chart on secondary axis
    ax2 = ax1.twinx()
    ax2.plot(data2.index, data2.values, color='red', marker='o')
    ax2.set_ylabel('Growth Rate (%)', color='red')
    
    plt.title(title)
    return self._fig_to_image(fig)
```

### 2. Dynamic Template Selection

```python
async def select_template_by_data(self, data_row):
    """AI-powered template selection based on data characteristics"""
    prompt = f"""
    Based on this data, recommend the best presentation template:
    {data_row.to_dict()}
    
    Templates available:
    - executive_summary: For high-level overviews
    - detailed_analysis: For in-depth metrics
    - visual_story: For image-heavy presentations
    
    Return only the template name.
    """
    
    response = await self.gemini.model.generate_content_async(prompt)
    return response.text.strip()
```

### 3. Batch Processing with Progress Tracking

```python
from tqdm import tqdm
import asyncio

async def process_with_progress(self, data_file, template_name):
    df = pd.read_csv(data_file)
    results = []
    
    with tqdm(total=len(df), desc="Generating presentations") as pbar:
        for idx, row in df.iterrows():
            result = await self._generate_single_presentation(
                row.to_dict(), 
                self.templates[template_name],
                f"presentation_{idx}.pptx"
            )
            results.append(result)
            pbar.update(1)
    
    return results
```

### 4. Data Validation and Error Handling

```python
def validate_data_for_template(df, template_config):
    """Ensure all required columns exist"""
    errors = []
    
    for mapping in template_config.slide_mappings:
        # Check text mappings
        for placeholder, column in mapping.text_mappings.items():
            if column not in df.columns:
                errors.append(f"Missing column: {column} for {placeholder}")
        
        # Check chart data columns
        for chart_name, config in mapping.chart_mappings.items():
            for col in config['data_columns']:
                if col not in df.columns:
                    errors.append(f"Missing data column: {col} for {chart_name}")
    
    return errors
```

## Workflow Best Practices

### 1. Data Preparation Pipeline

```python
def prepare_sales_data(raw_data_path):
    """Clean and prepare data for presentation generation"""
    df = pd.read_csv(raw_data_path)
    
    # Add calculated fields
    df['total_revenue'] = df[['q1_sales', 'q2_sales', 'q3_sales', 'q4_sales']].sum(axis=1)
    df['yoy_growth'] = ((df['total_revenue'] - df['previous_year_revenue']) / 
                        df['previous_year_revenue'] * 100).round(2)
    
    # Add narrative fields
    df['performance_summary'] = df.apply(
        lambda row: f"Achieved ${row['total_revenue']:,.0f} in revenue with "
                   f"{row['yoy_growth']}% YoY growth",
        axis=1
    )
    
    return df
```

### 2. Template Library Management

```python
class TemplateLibrary:
    def __init__(self):
        self.templates = {}
    
    def load_from_directory(self, template_dir):
        """Load all templates from a directory"""
        for template_file in Path(template_dir).glob("*.pptx"):
            config = self._load_template_config(template_file)
            self.templates[config.name] = config
    
    def get_template_for_industry(self, industry):
        """Get industry-specific template"""
        industry_mapping = {
            'retail': 'retail_performance_template',
            'tech': 'tech_metrics_template',
            'finance': 'financial_analysis_template'
        }
        return self.templates.get(industry_mapping.get(industry))
```

### 3. Output Management

```python
def organize_outputs(generated_files, df):
    """Organize generated files by category"""
    import shutil
    
    for idx, file_path in enumerate(generated_files):
        row = df.iloc[idx]
        
        # Create directory structure
        category_dir = Path(f"output/{row['industry']}/{row['region']}")
        category_dir.mkdir(parents=True, exist_ok=True)
        
        # Move and rename file
        new_name = f"{row['company_name']}_{row['quarter']}_report.pptx"
        new_path = category_dir / new_name
        shutil.move(file_path, new_path)
```

## Integration with Westport Pulse Directory

### 1. Web API Endpoint

```python
from fastapi import FastAPI, UploadFile, File
from fastapi.responses import FileResponse

app = FastAPI()

@app.post("/generate-presentations/")
async def generate_presentations(
    data_file: UploadFile = File(...),
    template_name: str = "default"
):
    # Save uploaded file
    file_path = f"temp/{data_file.filename}"
    with open(file_path, "wb") as f:
        f.write(await data_file.read())
    
    # Process with automation system
    automation = PowerPointAutomation(GEMINI_API_KEY)
    results = await automation.process_batch(
        file_path, 
        template_name
    )
    
    # Return zip file of all presentations
    return FileResponse(
        create_zip(results),
        media_type="application/zip",
        filename="presentations.zip"
    )
```

### 2. Dashboard Integration

```javascript
// Frontend integration for westportpulsect.com
async function generatePresentations() {
    const formData = new FormData();
    formData.append('data_file', document.getElementById('dataFile').files[0]);
    formData.append('template_name', document.getElementById('template').value);
    
    const response = await fetch('/api/generate-presentations/', {
        method: 'POST',
        body: formData
    });
    
    if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'presentations.zip';
        a.click();
    }
}
```

## Performance Optimization

### 1. Parallel Processing

```python
async def process_batch_parallel(self, df, template, max_concurrent=5):
    """Process multiple presentations concurrently"""
    semaphore = asyncio.Semaphore(max_concurrent)
    
    async def process_with_limit(row_data, index):
        async with semaphore:
            return await self._generate_single_presentation(
                row_data, 
                template,
                f"presentation_{index}.pptx"
            )
    
    tasks = [
        process_with_limit(row.to_dict(), idx) 
        for idx, row in df.iterrows()
    ]
    
    return await asyncio.gather(*tasks)
```

### 2. Caching for Repeated Elements

```python
from functools import lru_cache

@lru_cache(maxsize=100)
def get_cached_chart(chart_key, data_hash):
    """Cache generated charts for reuse"""
    return generate_chart(chart_key, data_hash)
```

## Troubleshooting

### Common Issues and Solutions

1. **Memory Issues with Large Batches**
   ```python
   # Process in chunks
   chunk_size = 10
   for i in range(0, len(df), chunk_size):
       chunk = df.iloc[i:i+chunk_size]
       await process_chunk(chunk)
   ```

2. **Template Placeholder Errors**
   ```python
   # Debug placeholder names
   for placeholder in slide.placeholders:
       print(f"Found: {placeholder.name}")
   ```

3. **Image Loading Issues**
   ```python
   # Validate image paths before processing
   def validate_image_paths(df, image_columns):
       for col in image_columns:
           invalid = df[~df[col].apply(os.path.exists)][col]
           if not invalid.empty:
               print(f"Invalid paths in {col}: {invalid.tolist()}")
   ```

## Next Steps

1. **Set up your Gemini API key**
2. **Create your first template**
3. **Prepare sample data**
4. **Run a test batch**
5. **Integrate with your Westport Pulse platform**

For support and updates, check the documentation at westportpulsect.com/docs/ppt-automation