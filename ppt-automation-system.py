# PowerPoint Automation System for Sales Team
# Designed for Westport Pulse Directory

import os
import pandas as pd
import numpy as np
from datetime import datetime
import json
import asyncio
from typing import Dict, List, Any, Optional
from dataclasses import dataclass
from pathlib import Path

# PowerPoint libraries
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN
from pptx.chart.data import CategoryChartData

# For image processing
from PIL import Image
import requests
from io import BytesIO

# For Gemini API integration
import google.generativeai as genai

# For advanced charts
import matplotlib.pyplot as plt
import seaborn as sns
from matplotlib.backends.backend_agg import FigureCanvasAgg

@dataclass
class SlideMapping:
    """Defines how data maps to slide elements"""
    slide_layout: int
    text_mappings: Dict[str, str]  # {placeholder_name: column_name}
    chart_mappings: Dict[str, Dict]  # {chart_name: {type, data_columns, options}}
    image_mappings: Dict[str, str]  # {placeholder_name: image_column/path}
    table_mappings: Dict[str, List[str]]  # {table_name: [column_names]}

@dataclass
class TemplateConfig:
    """Configuration for PowerPoint templates"""
    template_path: str
    name: str
    slide_mappings: List[SlideMapping]
    brand_colors: Dict[str, str]
    font_settings: Dict[str, Any]

class GeminiEnhancer:
    """Handles AI-powered content suggestions using Gemini API"""
    
    def __init__(self, api_key: str):
        genai.configure(api_key=api_key)
        self.model = genai.GenerativeModel('gemini-pro')
    
    async def generate_insights(self, data: Dict[str, Any]) -> Dict[str, str]:
        """Generate AI-powered insights for the data"""
        prompt = f"""
        Analyze this business data and provide:
        1. A compelling executive summary (2-3 sentences)
        2. Three key insights
        3. A recommended action item
        4. A story narrative that connects the data points
        
        Data: {json.dumps(data, indent=2)}
        
        Format as JSON with keys: summary, insights, action, narrative
        """
        
        response = await self.model.generate_content_async(prompt)
        return json.loads(response.text)
    
    async def enhance_chart_title(self, chart_data: Dict, context: str) -> str:
        """Generate compelling chart titles"""
        prompt = f"""
        Create a compelling, insight-driven title for this chart.
        Context: {context}
        Data: {json.dumps(chart_data)}
        
        Make it action-oriented and highlight the key finding.
        Maximum 10 words.
        """
        
        response = await self.model.generate_content_async(prompt)
        return response.text.strip()
    
    async def suggest_visualization(self, data_columns: List[str], data_sample: pd.DataFrame) -> str:
        """Suggest best visualization type for given data"""
        prompt = f"""
        Suggest the best chart type for this data:
        Columns: {data_columns}
        Sample data: {data_sample.head().to_string()}
        
        Choose from: bar, line, pie, scatter, heatmap, combo
        Return only the chart type.
        """
        
        response = await self.model.generate_content_async(prompt)
        return response.text.strip().lower()

class ChartGenerator:
    """Advanced chart generation with storytelling focus"""
    
    def __init__(self, style_config: Dict[str, Any]):
        self.style_config = style_config
        sns.set_style("whitegrid")
        plt.rcParams.update({
            'font.size': 10,
            'axes.titlesize': 12,
            'axes.labelsize': 10,
            'xtick.labelsize': 9,
            'ytick.labelsize': 9,
            'legend.fontsize': 9,
            'figure.dpi': 300
        })
    
    def create_storytelling_chart(self, 
                                  data: pd.DataFrame, 
                                  chart_type: str,
                                  title: str,
                                  highlight_point: Optional[Any] = None) -> BytesIO:
        """Create charts optimized for storytelling"""
        fig, ax = plt.subplots(figsize=(10, 6))
        
        if chart_type == 'bar':
            bars = ax.bar(data.index, data.values.flatten())
            if highlight_point:
                bars[highlight_point].set_color('red')
        
        elif chart_type == 'line':
            ax.plot(data.index, data.values, marker='o', linewidth=2)
            if highlight_point:
                ax.axvline(x=highlight_point, color='red', linestyle='--', alpha=0.7)
        
        elif chart_type == 'scatter':
            ax.scatter(data.iloc[:, 0], data.iloc[:, 1], s=100, alpha=0.6)
            
        elif chart_type == 'heatmap':
            sns.heatmap(data, annot=True, fmt='.1f', cmap='RdYlBu_r', ax=ax)
        
        ax.set_title(title, fontsize=14, fontweight='bold', pad=20)
        ax.spines['top'].set_visible(False)
        ax.spines['right'].set_visible(False)
        
        plt.tight_layout()
        
        # Save to BytesIO
        img_buffer = BytesIO()
        plt.savefig(img_buffer, format='png', bbox_inches='tight')
        img_buffer.seek(0)
        plt.close()
        
        return img_buffer

class PowerPointAutomation:
    """Main automation system for PowerPoint generation"""
    
    def __init__(self, gemini_api_key: str, output_dir: str = "generated_presentations"):
        self.gemini = GeminiEnhancer(gemini_api_key)
        self.chart_gen = ChartGenerator({})
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(exist_ok=True)
        self.templates: Dict[str, TemplateConfig] = {}
    
    def register_template(self, template_config: TemplateConfig):
        """Register a PowerPoint template with mappings"""
        self.templates[template_config.name] = template_config
    
    async def process_batch(self, 
                           data_file: str, 
                           template_name: str,
                           output_prefix: str = "presentation") -> List[str]:
        """Process multiple records and generate PowerPoints"""
        # Load data
        df = pd.read_csv(data_file) if data_file.endswith('.csv') else pd.read_excel(data_file)
        
        # Get template
        template = self.templates.get(template_name)
        if not template:
            raise ValueError(f"Template {template_name} not found")
        
        generated_files = []
        
        # Process each record
        for idx, row in df.iterrows():
            print(f"Processing record {idx + 1}/{len(df)}...")
            
            # Convert row to dict
            record_data = row.to_dict()
            
            # Generate AI insights
            insights = await self.gemini.generate_insights(record_data)
            record_data.update(insights)
            
            # Generate presentation
            output_file = await self._generate_single_presentation(
                record_data, 
                template, 
                f"{output_prefix}_{idx + 1}.pptx"
            )
            
            generated_files.append(output_file)
        
        return generated_files
    
    async def _generate_single_presentation(self, 
                                          data: Dict[str, Any], 
                                          template: TemplateConfig,
                                          output_name: str) -> str:
        """Generate a single PowerPoint from data"""
        # Load template
        prs = Presentation(template.template_path)
        
        # Process each slide mapping
        for slide_idx, mapping in enumerate(template.slide_mappings):
            if slide_idx >= len(prs.slides):
                # Add new slide if needed
                slide = prs.slides.add_slide(prs.slide_layouts[mapping.slide_layout])
            else:
                slide = prs.slides[slide_idx]
            
            # Update text placeholders
            await self._update_text_placeholders(slide, mapping.text_mappings, data)
            
            # Update charts
            await self._update_charts(slide, mapping.chart_mappings, data)
            
            # Update images
            await self._update_images(slide, mapping.image_mappings, data)
            
            # Update tables
            await self._update_tables(slide, mapping.table_mappings, data)
        
        # Save presentation
        output_path = self.output_dir / output_name
        prs.save(str(output_path))
        
        return str(output_path)
    
    async def _update_text_placeholders(self, slide, text_mappings: Dict, data: Dict):
        """Update text placeholders with data"""
        for placeholder in slide.placeholders:
            if placeholder.name in text_mappings:
                column_name = text_mappings[placeholder.name]
                if column_name in data:
                    placeholder.text = str(data[column_name])
    
    async def _update_charts(self, slide, chart_mappings: Dict, data: Dict):
        """Generate and insert charts"""
        for chart_name, chart_config in chart_mappings.items():
            # Prepare chart data
            chart_data = pd.DataFrame({
                col: [data.get(col, 0)] for col in chart_config['data_columns']
            })
            
            # Get AI-enhanced title
            title = await self.gemini.enhance_chart_title(
                chart_data.to_dict(), 
                chart_config.get('context', '')
            )
            
            # Generate chart image
            chart_image = self.chart_gen.create_storytelling_chart(
                chart_data,
                chart_config['type'],
                title,
                chart_config.get('highlight')
            )
            
            # Add to slide
            left = Inches(chart_config.get('left', 1))
            top = Inches(chart_config.get('top', 2))
            width = Inches(chart_config.get('width', 8))
            height = Inches(chart_config.get('height', 4))
            
            slide.shapes.add_picture(chart_image, left, top, width, height)
    
    async def _update_images(self, slide, image_mappings: Dict, data: Dict):
        """Update image placeholders"""
        for placeholder_name, image_source in image_mappings.items():
            if image_source in data:
                image_path = data[image_source]
                if image_path and os.path.exists(image_path):
                    # Find placeholder and replace with image
                    for shape in slide.shapes:
                        if hasattr(shape, 'name') and shape.name == placeholder_name:
                            left = shape.left
                            top = shape.top
                            width = shape.width
                            height = shape.height
                            slide.shapes.add_picture(image_path, left, top, width, height)
                            # Remove original placeholder
                            sp = shape._element
                            sp.getparent().remove(sp)
    
    async def _update_tables(self, slide, table_mappings: Dict, data: Dict):
        """Update or create tables with data"""
        for table_name, columns in table_mappings.items():
            # Create table data
            table_data = [[col] + [str(data.get(col, ''))] for col in columns]
            
            # Add table to slide
            rows = len(columns) + 1
            cols = 2
            left = Inches(1)
            top = Inches(2)
            width = Inches(8)
            height = Inches(0.5 * rows)
            
            table = slide.shapes.add_table(rows, cols, left, top, width, height).table
            
            # Header row
            table.cell(0, 0).text = "Metric"
            table.cell(0, 1).text = "Value"
            
            # Data rows
            for i, (metric, value) in enumerate(table_data):
                table.cell(i + 1, 0).text = metric
                table.cell(i + 1, 1).text = value

# Example usage and configuration
async def main():
    # Initialize system
    automation = PowerPointAutomation(
        gemini_api_key="YOUR_GEMINI_API_KEY",
        output_dir="sales_presentations"
    )
    
    # Define a sales template configuration
    sales_template = TemplateConfig(
        template_path="templates/sales_template.pptx",
        name="quarterly_sales",
        slide_mappings=[
            # Title slide
            SlideMapping(
                slide_layout=0,
                text_mappings={
                    "Title": "company_name",
                    "Subtitle": "quarter"
                },
                chart_mappings={},
                image_mappings={"Logo": "logo_path"},
                table_mappings={}
            ),
            # Executive Summary
            SlideMapping(
                slide_layout=1,
                text_mappings={
                    "Title": "summary_title",
                    "Content": "summary"
                },
                chart_mappings={},
                image_mappings={},
                table_mappings={}
            ),
            # Sales Performance
            SlideMapping(
                slide_layout=5,
                text_mappings={"Title": "performance_title"},
                chart_mappings={
                    "sales_chart": {
                        "type": "bar",
                        "data_columns": ["q1_sales", "q2_sales", "q3_sales", "q4_sales"],
                        "context": "quarterly sales performance",
                        "left": 0.5,
                        "top": 1.5,
                        "width": 9,
                        "height": 5
                    }
                },
                image_mappings={},
                table_mappings={}
            ),
            # Key Metrics
            SlideMapping(
                slide_layout=5,
                text_mappings={"Title": "metrics_title"},
                chart_mappings={},
                image_mappings={},
                table_mappings={
                    "metrics_table": [
                        "revenue", "growth_rate", "market_share", 
                        "customer_acquisition", "retention_rate"
                    ]
                }
            )
        ],
        brand_colors={
            "primary": "#003366",
            "secondary": "#0066CC",
            "accent": "#FF6600"
        },
        font_settings={
            "title": {"name": "Arial", "size": 28, "bold": True},
            "body": {"name": "Arial", "size": 12}
        }
    )
    
    # Register template
    automation.register_template(sales_template)
    
    # Process batch of sales data
    generated_files = await automation.process_batch(
        data_file="sales_data.csv",
        template_name="quarterly_sales",
        output_prefix="Q4_2024_Sales"
    )
    
    print(f"Generated {len(generated_files)} presentations")
    for file in generated_files:
        print(f"  - {file}")

if __name__ == "__main__":
    # Run the async main function
    asyncio.run(main())

# Additional utility functions for the sales team

def create_sample_data_file():
    """Create a sample CSV file for testing"""
    sample_data = {
        'company_name': ['Acme Corp', 'TechStart Inc', 'Global Retail Co'],
        'quarter': ['Q4 2024', 'Q4 2024', 'Q4 2024'],
        'q1_sales': [150000, 75000, 300000],
        'q2_sales': [175000, 85000, 320000],
        'q3_sales': [200000, 95000, 350000],
        'q4_sales': [225000, 110000, 380000],
        'revenue': [750000, 365000, 1350000],
        'growth_rate': ['15%', '12%', '8%'],
        'market_share': ['22%', '8%', '35%'],
        'customer_acquisition': [150, 75, 200],
        'retention_rate': ['92%', '88%', '95%'],
        'logo_path': ['logos/acme.png', 'logos/techstart.png', 'logos/global.png']
    }
    
    df = pd.DataFrame(sample_data)
    df.to_csv('sales_data.csv', index=False)
    print("Sample data file created: sales_data.csv")

def validate_template(template_path: str):
    """Validate that a PowerPoint template has required placeholders"""
    try:
        prs = Presentation(template_path)
        print(f"Template validation for: {template_path}")
        print(f"Number of slides: {len(prs.slides)}")
        
        for idx, slide in enumerate(prs.slides):
            print(f"\nSlide {idx + 1}:")
            print(f"  Layout: {slide.slide_layout.name}")
            print("  Placeholders:")
            for placeholder in slide.placeholders:
                print(f"    - {placeholder.name}: {placeholder.placeholder_format.type}")
        
        return True
    except Exception as e:
        print(f"Error validating template: {e}")
        return False
