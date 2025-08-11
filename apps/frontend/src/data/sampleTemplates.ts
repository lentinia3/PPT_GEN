/**
 * Sample Templates Configuration
 * Pre-defined presentation templates with styling and layout configurations
 */

export interface SlideTemplate {
  id: string;
  type: 'title' | 'content' | 'chart' | 'comparison' | 'summary';
  title: string;
  subtitle?: string;
  layout: 'single' | 'two-column' | 'three-column' | 'full-width';
  elements: SlideElement[];
  styling: SlideStyles;
}

export interface SlideElement {
  id: string;
  type: 'text' | 'chart' | 'table' | 'image' | 'bullet-points' | 'metrics';
  position: { x: number; y: number; width: number; height: number };
  content?: any;
  styling?: ElementStyles;
}

export interface SlideStyles {
  background: string;
  primaryColor: string;
  secondaryColor: string;
  textColor: string;
  fontFamily: string;
  fontSize: {
    title: number;
    subtitle: number;
    body: number;
  };
}

export interface ElementStyles {
  backgroundColor?: string;
  borderColor?: string;
  textAlign?: 'left' | 'center' | 'right';
  fontWeight?: 'normal' | 'bold';
  padding?: number;
}

export interface PresentationTemplate {
  id: string;
  name: string;
  description: string;
  category: 'business' | 'sales' | 'marketing' | 'financial' | 'executive';
  slides: SlideTemplate[];
  globalStyles: SlideStyles;
  dataMapping: DataMapping[];
}

export interface DataMapping {
  slideId: string;
  elementId: string;
  dataField: string;
  chartType?: 'bar' | 'line' | 'pie' | 'area' | 'scatter';
  aggregation?: 'sum' | 'average' | 'count' | 'max' | 'min';
}

// Global styling themes
export const PRESENTATION_THEMES = {
  corporate: {
    background: '#ffffff',
    primaryColor: '#2563eb',
    secondaryColor: '#64748b',
    textColor: '#1e293b',
    fontFamily: 'Inter, sans-serif',
    fontSize: {
      title: 32,
      subtitle: 24,
      body: 16
    }
  },
  modern: {
    background: '#f8fafc',
    primaryColor: '#7c3aed',
    secondaryColor: '#a78bfa',
    textColor: '#1e1b4b',
    fontFamily: 'Poppins, sans-serif',
    fontSize: {
      title: 36,
      subtitle: 26,
      body: 18
    }
  },
  executive: {
    background: '#fefefe',
    primaryColor: '#059669',
    secondaryColor: '#6b7280',
    textColor: '#374151',
    fontFamily: 'Georgia, serif',
    fontSize: {
      title: 34,
      subtitle: 24,
      body: 16
    }
  },
  dark: {
    background: '#1e293b',
    primaryColor: '#06b6d4',
    secondaryColor: '#64748b',
    textColor: '#f1f5f9',
    fontFamily: 'Inter, sans-serif',
    fontSize: {
      title: 32,
      subtitle: 24,
      body: 16
    }
  }
};

// Sales Performance Template
export const SALES_TEMPLATE: PresentationTemplate = {
  id: 'sales-performance',
  name: 'Sales Performance Report',
  description: 'Comprehensive sales analysis with quarterly breakdowns and key metrics',
  category: 'sales',
  globalStyles: PRESENTATION_THEMES.corporate,
  slides: [
    {
      id: 'title-slide',
      type: 'title',
      title: 'Q4 2024 Sales Performance',
      subtitle: 'Executive Summary & Key Insights',
      layout: 'single',
      elements: [
        {
          id: 'main-title',
          type: 'text',
          position: { x: 10, y: 30, width: 80, height: 20 },
          styling: { textAlign: 'center', fontWeight: 'bold' }
        },
        {
          id: 'subtitle',
          type: 'text',
          position: { x: 10, y: 55, width: 80, height: 15 },
          styling: { textAlign: 'center' }
        }
      ],
      styling: PRESENTATION_THEMES.corporate
    },
    {
      id: 'overview-slide',
      type: 'summary',
      title: 'Executive Overview',
      layout: 'two-column',
      elements: [
        {
          id: 'key-metrics',
          type: 'metrics',
          position: { x: 5, y: 20, width: 40, height: 60 },
          content: {
            metrics: [
              { label: 'Total Revenue', field: 'totalRevenue', format: 'currency' },
              { label: 'Average Growth Rate', field: 'avgGrowthRate', format: 'percentage' },
              { label: 'Market Share', field: 'avgMarketShare', format: 'percentage' },
              { label: 'Customer Acquisition', field: 'totalCustomers', format: 'number' }
            ]
          }
        },
        {
          id: 'revenue-chart',
          type: 'chart',
          position: { x: 50, y: 20, width: 45, height: 60 },
          content: { chartType: 'bar', dataField: 'revenue' }
        }
      ],
      styling: PRESENTATION_THEMES.corporate
    },
    {
      id: 'quarterly-trends',
      type: 'chart',
      title: 'Quarterly Sales Trends',
      layout: 'full-width',
      elements: [
        {
          id: 'quarterly-chart',
          type: 'chart',
          position: { x: 10, y: 25, width: 80, height: 55 },
          content: { chartType: 'line', dataFields: ['q1_sales', 'q2_sales', 'q3_sales', 'q4_sales'] }
        }
      ],
      styling: PRESENTATION_THEMES.corporate
    },
    {
      id: 'performance-analysis',
      type: 'comparison',
      title: 'Performance Analysis',
      layout: 'three-column',
      elements: [
        {
          id: 'growth-chart',
          type: 'chart',
          position: { x: 3, y: 25, width: 28, height: 45 },
          content: { chartType: 'bar', dataField: 'growth_rate' }
        },
        {
          id: 'market-share-chart',
          type: 'chart',
          position: { x: 36, y: 25, width: 28, height: 45 },
          content: { chartType: 'pie', dataField: 'market_share' }
        },
        {
          id: 'retention-chart',
          type: 'chart',
          position: { x: 69, y: 25, width: 28, height: 45 },
          content: { chartType: 'bar', dataField: 'retention_rate' }
        }
      ],
      styling: PRESENTATION_THEMES.corporate
    }
  ],
  dataMapping: [
    { slideId: 'overview-slide', elementId: 'key-metrics', dataField: 'summary' },
    { slideId: 'overview-slide', elementId: 'revenue-chart', dataField: 'revenue', chartType: 'bar' },
    { slideId: 'quarterly-trends', elementId: 'quarterly-chart', dataField: 'quarterly', chartType: 'line' },
    { slideId: 'performance-analysis', elementId: 'growth-chart', dataField: 'growth_rate', chartType: 'bar' },
    { slideId: 'performance-analysis', elementId: 'market-share-chart', dataField: 'market_share', chartType: 'pie' },
    { slideId: 'performance-analysis', elementId: 'retention-chart', dataField: 'retention_rate', chartType: 'bar' }
  ]
};

// Marketing Campaign Template
export const MARKETING_TEMPLATE: PresentationTemplate = {
  id: 'marketing-campaign',
  name: 'Marketing Campaign Analysis',
  description: 'Campaign performance analysis with customer acquisition and engagement metrics',
  category: 'marketing',
  globalStyles: PRESENTATION_THEMES.modern,
  slides: [
    {
      id: 'title-slide',
      type: 'title',
      title: 'Marketing Campaign Results',
      subtitle: 'Performance Analysis & ROI Insights',
      layout: 'single',
      elements: [
        {
          id: 'main-title',
          type: 'text',
          position: { x: 10, y: 30, width: 80, height: 20 },
          styling: { textAlign: 'center', fontWeight: 'bold' }
        }
      ],
      styling: PRESENTATION_THEMES.modern
    },
    {
      id: 'campaign-overview',
      type: 'content',
      title: 'Campaign Performance Overview',
      layout: 'two-column',
      elements: [
        {
          id: 'acquisition-metrics',
          type: 'metrics',
          position: { x: 5, y: 20, width: 40, height: 60 },
          content: {
            metrics: [
              { label: 'Total Customer Acquisition', field: 'totalCustomers', format: 'number' },
              { label: 'Average Retention Rate', field: 'avgRetentionRate', format: 'percentage' },
              { label: 'Campaign ROI', field: 'avgProfitMargin', format: 'percentage' }
            ]
          }
        },
        {
          id: 'acquisition-chart',
          type: 'chart',
          position: { x: 50, y: 20, width: 45, height: 60 },
          content: { chartType: 'bar', dataField: 'customer_acquisition' }
        }
      ],
      styling: PRESENTATION_THEMES.modern
    },
    {
      id: 'roi-analysis',
      type: 'chart',
      title: 'Return on Investment Analysis',
      layout: 'full-width',
      elements: [
        {
          id: 'roi-chart',
          type: 'chart',
          position: { x: 10, y: 25, width: 80, height: 55 },
          content: { chartType: 'area', dataField: 'profit_margin' }
        }
      ],
      styling: PRESENTATION_THEMES.modern
    }
  ],
  dataMapping: [
    { slideId: 'campaign-overview', elementId: 'acquisition-metrics', dataField: 'summary' },
    { slideId: 'campaign-overview', elementId: 'acquisition-chart', dataField: 'customer_acquisition', chartType: 'bar' },
    { slideId: 'roi-analysis', elementId: 'roi-chart', dataField: 'profit_margin', chartType: 'area' }
  ]
};

// Financial Report Template
export const FINANCIAL_TEMPLATE: PresentationTemplate = {
  id: 'financial-report',
  name: 'Financial Performance Report',
  description: 'Comprehensive financial analysis with revenue, growth, and profitability metrics',
  category: 'financial',
  globalStyles: PRESENTATION_THEMES.executive,
  slides: [
    {
      id: 'title-slide',
      type: 'title',
      title: 'Financial Performance Report',
      subtitle: '2024 Annual Review',
      layout: 'single',
      elements: [
        {
          id: 'main-title',
          type: 'text',
          position: { x: 10, y: 30, width: 80, height: 20 },
          styling: { textAlign: 'center', fontWeight: 'bold' }
        }
      ],
      styling: PRESENTATION_THEMES.executive
    },
    {
      id: 'financial-summary',
      type: 'summary',
      title: 'Financial Summary',
      layout: 'two-column',
      elements: [
        {
          id: 'financial-metrics',
          type: 'metrics',
          position: { x: 5, y: 20, width: 40, height: 60 },
          content: {
            metrics: [
              { label: 'Total Revenue', field: 'totalRevenue', format: 'currency' },
              { label: 'Growth Rate', field: 'avgGrowthRate', format: 'percentage' },
              { label: 'Profit Margin', field: 'avgProfitMargin', format: 'percentage' },
              { label: 'Market Share', field: 'avgMarketShare', format: 'percentage' }
            ]
          }
        },
        {
          id: 'revenue-trend',
          type: 'chart',
          position: { x: 50, y: 20, width: 45, height: 60 },
          content: { chartType: 'line', dataField: 'revenue' }
        }
      ],
      styling: PRESENTATION_THEMES.executive
    },
    {
      id: 'profitability-analysis',
      type: 'chart',
      title: 'Profitability Analysis',
      layout: 'full-width',
      elements: [
        {
          id: 'profit-chart',
          type: 'chart',
          position: { x: 10, y: 25, width: 80, height: 55 },
          content: { chartType: 'bar', dataField: 'profit_margin' }
        }
      ],
      styling: PRESENTATION_THEMES.executive
    }
  ],
  dataMapping: [
    { slideId: 'financial-summary', elementId: 'financial-metrics', dataField: 'summary' },
    { slideId: 'financial-summary', elementId: 'revenue-trend', dataField: 'revenue', chartType: 'line' },
    { slideId: 'profitability-analysis', elementId: 'profit-chart', dataField: 'profit_margin', chartType: 'bar' }
  ]
};

// Executive Dashboard Template
export const EXECUTIVE_TEMPLATE: PresentationTemplate = {
  id: 'executive-dashboard',
  name: 'Executive Dashboard',
  description: 'High-level executive summary with key business metrics and trends',
  category: 'executive',
  globalStyles: PRESENTATION_THEMES.dark,
  slides: [
    {
      id: 'title-slide',
      type: 'title',
      title: 'Executive Dashboard',
      subtitle: 'Key Business Metrics & Performance Indicators',
      layout: 'single',
      elements: [
        {
          id: 'main-title',
          type: 'text',
          position: { x: 10, y: 30, width: 80, height: 20 },
          styling: { textAlign: 'center', fontWeight: 'bold' }
        }
      ],
      styling: PRESENTATION_THEMES.dark
    },
    {
      id: 'kpi-overview',
      type: 'summary',
      title: 'Key Performance Indicators',
      layout: 'full-width',
      elements: [
        {
          id: 'kpi-grid',
          type: 'metrics',
          position: { x: 10, y: 25, width: 80, height: 55 },
          content: {
            metrics: [
              { label: 'Total Revenue', field: 'totalRevenue', format: 'currency' },
              { label: 'Growth Rate', field: 'avgGrowthRate', format: 'percentage' },
              { label: 'Market Share', field: 'avgMarketShare', format: 'percentage' },
              { label: 'Customer Retention', field: 'avgRetentionRate', format: 'percentage' },
              { label: 'Profit Margin', field: 'avgProfitMargin', format: 'percentage' },
              { label: 'New Customers', field: 'totalCustomers', format: 'number' }
            ]
          }
        }
      ],
      styling: PRESENTATION_THEMES.dark
    }
  ],
  dataMapping: [
    { slideId: 'kpi-overview', elementId: 'kpi-grid', dataField: 'summary' }
  ]
};

// Export all templates
export const PRESENTATION_TEMPLATES: PresentationTemplate[] = [
  SALES_TEMPLATE,
  MARKETING_TEMPLATE,
  FINANCIAL_TEMPLATE,
  EXECUTIVE_TEMPLATE
];

// Utility functions for template management
export const getTemplateById = (id: string): PresentationTemplate | undefined => {
  return PRESENTATION_TEMPLATES.find(template => template.id === id);
};

export const getTemplatesByCategory = (category: string): PresentationTemplate[] => {
  return PRESENTATION_TEMPLATES.filter(template => template.category === category);
};

export const getAvailableCategories = (): string[] => {
  return Array.from(new Set(PRESENTATION_TEMPLATES.map(template => template.category)));
};

export const applyThemeToTemplate = (template: PresentationTemplate, themeKey: keyof typeof PRESENTATION_THEMES): PresentationTemplate => {
  const theme = PRESENTATION_THEMES[themeKey];
  return {
    ...template,
    globalStyles: theme,
    slides: template.slides.map(slide => ({
      ...slide,
      styling: theme
    }))
  };
};

// Sample data integration helpers
export const mapDataToTemplate = (template: PresentationTemplate, data: any): PresentationTemplate => {
  return {
    ...template,
    slides: template.slides.map(slide => ({
      ...slide,
      elements: slide.elements.map(element => {
        const mapping = template.dataMapping.find(m => m.slideId === slide.id && m.elementId === element.id);
        if (mapping && data[mapping.dataField]) {
          return {
            ...element,
            content: {
              ...element.content,
              data: data[mapping.dataField]
            }
          };
        }
        return element;
      })
    }))
  };
};

export const generateTemplatePreview = (template: PresentationTemplate) => {
  return {
    id: template.id,
    name: template.name,
    description: template.description,
    slideCount: template.slides.length,
    category: template.category,
    preview: template.slides[0], // Use first slide as preview
    theme: template.globalStyles
  };
};