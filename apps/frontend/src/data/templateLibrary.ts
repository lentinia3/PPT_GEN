/**
 * Template Library - Strategic PowerPoint Templates
 * Comprehensive template management with consulting best practices
 */

import { 
  PresentationTemplate, 
  SlideTemplate, 
  SlideStyles, 
  DataMapping 
} from './sampleTemplates';

/**
 * Extended Template Interface with Strategic Elements
 */
export interface StrategicTemplate extends PresentationTemplate {
  narrativeStructure: NarrativeStructure;
  metadata: TemplateMetadata;
  presentationFlow: PresentationFlow;
  qualityChecks?: QualityChecks;
  chartConfigurations?: ChartConfig;
}

export interface NarrativeStructure {
  framework: string;
  situation?: string;
  complication?: string;
  resolution?: string;
  keyQuestions: string[];
  principle?: string;
  structure?: string;
}

export interface TemplateMetadata {
  author: string;
  created: string;
  tags: string[];
  estimatedDuration: string;
  targetAudience: string;
  version?: string;
  thumbnail?: string;
}

export interface PresentationFlow {
  sections: PresentationSection[];
  transitions?: TransitionPhrase[];
  executiveTips?: string[];
}

export interface PresentationSection {
  name: string;
  slides: string[];
  duration: string;
  objective: string;
}

export interface TransitionPhrase {
  from: string;
  to: string;
  phrase: string;
}

export interface QualityChecks {
  soWhatTest?: boolean;
  meceValidation?: boolean;
  pyramidStructure?: boolean;
  dataAccuracy?: boolean;
  visualClarity?: boolean;
  executiveReadiness?: ExecutiveReadiness;
}

export interface ExecutiveReadiness {
  checkpoints: string[];
}

export interface ChartConfig {
  defaultColors: string[];
  gridLines?: boolean;
  animations?: boolean;
  responsiveDesign?: boolean;
  exportFormats?: string[];
}

/**
 * Template Categories for Organization
 */
export enum TemplateCategory {
  SALES = 'sales',
  MARKETING = 'marketing',
  FINANCIAL = 'financial',
  EXECUTIVE = 'executive',
  OPERATIONAL = 'operational',
  STRATEGIC = 'strategic',
  BLANK = 'blank'
}

/**
 * Template Themes
 */
export const TEMPLATE_THEMES = {
  corporate: {
    name: 'Corporate Professional',
    primary: '#003d7a',
    secondary: '#0066cc',
    accent: '#00a859',
    background: '#ffffff',
    text: '#2c3e50',
    font: 'Calibri, Arial, sans-serif'
  },
  modern: {
    name: 'Modern Dynamic',
    primary: '#7c3aed',
    secondary: '#a855f7',
    accent: '#22d3ee',
    background: '#ffffff',
    text: '#1f2937',
    font: 'Segoe UI, Helvetica, sans-serif'
  },
  executive: {
    name: 'Executive Formal',
    primary: '#1e40af',
    secondary: '#64748b',
    accent: '#059669',
    background: '#ffffff',
    text: '#1e293b',
    font: 'Georgia, Times New Roman, serif'
  },
  minimal: {
    name: 'Minimal Clean',
    primary: '#000000',
    secondary: '#666666',
    accent: '#0066cc',
    background: '#ffffff',
    text: '#333333',
    font: 'Helvetica Neue, Arial, sans-serif'
  }
};

/**
 * Template Library Class
 */
export class TemplateLibrary {
  private static instance: TemplateLibrary;
  private templates: Map<string, StrategicTemplate> = new Map();
  private customTemplates: Map<string, StrategicTemplate> = new Map();

  private constructor() {
    this.loadDefaultTemplates();
  }

  static getInstance(): TemplateLibrary {
    if (!TemplateLibrary.instance) {
      TemplateLibrary.instance = new TemplateLibrary();
    }
    return TemplateLibrary.instance;
  }

  /**
   * Load default templates
   */
  private async loadDefaultTemplates() {
    // In production, these would be loaded from the backend
    const templateIds = [
      'sales-report-strategic',
      'marketing-campaign-strategic',
      'executive-summary-strategic',
      'blank-template-starter'
    ];

    // Simulate loading templates
    templateIds.forEach(id => {
      this.templates.set(id, this.createMockTemplate(id));
    });
  }

  /**
   * Create mock template for demonstration
   */
  private createMockTemplate(id: string): StrategicTemplate {
    const baseTemplate: PresentationTemplate = {
      id,
      name: this.getTemplateNameById(id),
      description: this.getTemplateDescriptionById(id),
      category: this.getTemplateCategoryById(id),
      slides: [],
      globalStyles: this.getTemplateStylesById(id),
      dataMapping: []
    };

    return {
      ...baseTemplate,
      narrativeStructure: this.getNarrativeStructureById(id),
      metadata: this.getTemplateMetadataById(id),
      presentationFlow: this.getPresentationFlowById(id),
      qualityChecks: {
        soWhatTest: true,
        meceValidation: true,
        pyramidStructure: true,
        dataAccuracy: true,
        visualClarity: true
      }
    };
  }

  /**
   * Get all templates
   */
  getAllTemplates(): StrategicTemplate[] {
    return [
      ...Array.from(this.templates.values()),
      ...Array.from(this.customTemplates.values())
    ];
  }

  /**
   * Get template by ID
   */
  getTemplateById(id: string): StrategicTemplate | undefined {
    return this.templates.get(id) || this.customTemplates.get(id);
  }

  /**
   * Get templates by category
   */
  getTemplatesByCategory(category: TemplateCategory): StrategicTemplate[] {
    return this.getAllTemplates().filter(t => t.category === category);
  }

  /**
   * Search templates
   */
  searchTemplates(query: string): StrategicTemplate[] {
    const lowercaseQuery = query.toLowerCase();
    return this.getAllTemplates().filter(template => 
      template.name.toLowerCase().includes(lowercaseQuery) ||
      template.description.toLowerCase().includes(lowercaseQuery) ||
      template.metadata.tags.some(tag => tag.toLowerCase().includes(lowercaseQuery))
    );
  }

  /**
   * Get recommended templates based on context
   */
  getRecommendedTemplates(context: {
    audience?: string;
    objective?: string;
    dataType?: string;
    duration?: number;
  }): StrategicTemplate[] {
    let templates = this.getAllTemplates();

    if (context.audience) {
      templates = templates.filter(t => 
        t.metadata.targetAudience.toLowerCase().includes(context.audience!.toLowerCase())
      );
    }

    if (context.objective) {
      templates = templates.filter(t =>
        t.narrativeStructure.keyQuestions.some(q => 
          q.toLowerCase().includes(context.objective!.toLowerCase())
        )
      );
    }

    if (context.duration) {
      templates = templates.filter(t => {
        const estimatedMinutes = this.parseDuration(t.metadata.estimatedDuration);
        return estimatedMinutes <= context.duration!;
      });
    }

    return templates.slice(0, 5); // Return top 5 recommendations
  }

  /**
   * Generate template preview data
   */
  generatePreviewData(templateId: string): any {
    const template = this.getTemplateById(templateId);
    if (!template) return null;

    return {
      id: template.id,
      name: template.name,
      description: template.description,
      category: template.category,
      slideCount: template.slides.length,
      estimatedDuration: template.metadata.estimatedDuration,
      targetAudience: template.metadata.targetAudience,
      narrativeApproach: template.narrativeStructure.framework,
      keyQuestions: template.narrativeStructure.keyQuestions.slice(0, 3),
      thumbnail: template.metadata.thumbnail || this.generateThumbnail(template),
      theme: template.globalStyles,
      tags: template.metadata.tags,
      qualityChecks: template.qualityChecks,
      sections: template.presentationFlow.sections.map(s => ({
        name: s.name,
        duration: s.duration,
        slideCount: s.slides.length
      }))
    };
  }

  /**
   * Map data to template structure
   */
  mapDataToTemplate(templateId: string, data: any): StrategicTemplate | null {
    const template = this.getTemplateById(templateId);
    if (!template) return null;

    // Deep clone template
    const mappedTemplate = JSON.parse(JSON.stringify(template));

    // Apply data mappings
    mappedTemplate.slides = mappedTemplate.slides.map((slide: any) => {
      const mappedSlide = { ...slide };
      
      if (slide.elements) {
        mappedSlide.elements = slide.elements.map((element: any) => {
          const mapping = template.dataMapping.find(
            m => m.slideId === slide.id && m.elementId === element.id
          );
          
          if (mapping && data[mapping.dataField]) {
            return {
              ...element,
              content: {
                ...element.content,
                data: this.processDataForElement(
                  data[mapping.dataField],
                  element.type,
                  mapping
                )
              }
            };
          }
          
          return element;
        });
      }
      
      return mappedSlide;
    });

    return mappedTemplate;
  }

  /**
   * Process data for specific element types
   */
  private processDataForElement(data: any, elementType: string, mapping: DataMapping): any {
    switch (elementType) {
      case 'chart':
        return this.processChartData(data, mapping.chartType, mapping.aggregation);
      case 'metrics':
        return this.processMetricsData(data, mapping.aggregation);
      case 'table':
        return this.processTableData(data);
      default:
        return data;
    }
  }

  /**
   * Process chart data
   */
  private processChartData(data: any, chartType?: string, aggregation?: string): any {
    // Transform data based on chart type
    const processed = {
      labels: [],
      datasets: [],
      type: chartType || 'bar'
    };

    if (Array.isArray(data)) {
      // Handle array data
      if (data.length > 0 && typeof data[0] === 'object') {
        processed.labels = data.map((d, i) => d.label || d.name || `Item ${i + 1}`);
        processed.datasets = [{
          label: 'Value',
          data: data.map(d => d.value || d.amount || 0),
          backgroundColor: this.getChartColors(data.length)
        }];
      }
    } else if (typeof data === 'object') {
      // Handle object data
      processed.labels = Object.keys(data);
      processed.datasets = [{
        label: 'Value',
        data: Object.values(data),
        backgroundColor: this.getChartColors(Object.keys(data).length)
      }];
    }

    // Apply aggregation if specified
    if (aggregation) {
      processed.datasets[0].data = this.applyAggregation(
        processed.datasets[0].data,
        aggregation
      );
    }

    return processed;
  }

  /**
   * Process metrics data
   */
  private processMetricsData(data: any, aggregation?: string): any {
    if (Array.isArray(data)) {
      return data.map(metric => ({
        ...metric,
        formattedValue: this.formatMetricValue(metric.value, metric.format)
      }));
    }
    
    return {
      value: data,
      formattedValue: this.formatMetricValue(data, 'number')
    };
  }

  /**
   * Process table data
   */
  private processTableData(data: any): any {
    if (Array.isArray(data)) {
      // Extract headers from first item
      if (data.length > 0 && typeof data[0] === 'object') {
        return {
          headers: Object.keys(data[0]),
          rows: data.map(item => Object.values(item))
        };
      }
    }
    
    return data;
  }

  /**
   * Apply aggregation function
   */
  private applyAggregation(data: number[], type?: string): number[] {
    switch (type) {
      case 'sum':
        return [data.reduce((a, b) => a + b, 0)];
      case 'average':
        return [data.reduce((a, b) => a + b, 0) / data.length];
      case 'max':
        return [Math.max(...data)];
      case 'min':
        return [Math.min(...data)];
      case 'count':
        return [data.length];
      default:
        return data;
    }
  }

  /**
   * Format metric value
   */
  private formatMetricValue(value: any, format?: string): string {
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(value);
      case 'percentage':
        return `${(value * 100).toFixed(1)}%`;
      case 'number':
        return new Intl.NumberFormat('en-US').format(value);
      default:
        return String(value);
    }
  }

  /**
   * Get chart colors
   */
  private getChartColors(count: number): string[] {
    const colors = ['#003d7a', '#0066cc', '#00a859', '#ffd93d', '#ff6b35', '#8e44ad'];
    const result = [];
    for (let i = 0; i < count; i++) {
      result.push(colors[i % colors.length]);
    }
    return result;
  }

  /**
   * Validate data against template requirements
   */
  validateDataForTemplate(templateId: string, data: any): ValidationResult {
    const template = this.getTemplateById(templateId);
    if (!template) {
      return {
        isValid: false,
        errors: ['Template not found'],
        warnings: []
      };
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    // Check required data fields
    template.dataMapping.forEach(mapping => {
      if (!data[mapping.dataField]) {
        warnings.push(`Missing data for field: ${mapping.dataField}`);
      }
    });

    // Validate data structure
    if (template.id.includes('sales') && !data.revenue) {
      errors.push('Sales template requires revenue data');
    }

    if (template.id.includes('marketing') && !data.campaign) {
      errors.push('Marketing template requires campaign data');
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  /**
   * Create custom template
   */
  createCustomTemplate(
    name: string,
    baseTemplateId?: string,
    customization?: Partial<StrategicTemplate>
  ): string {
    const id = `custom-${Date.now()}`;
    
    let newTemplate: StrategicTemplate;
    
    if (baseTemplateId) {
      const baseTemplate = this.getTemplateById(baseTemplateId);
      if (baseTemplate) {
        newTemplate = {
          ...JSON.parse(JSON.stringify(baseTemplate)),
          id,
          name,
          ...customization
        };
      } else {
        throw new Error('Base template not found');
      }
    } else {
      newTemplate = this.createBlankTemplate(id, name, customization);
    }

    this.customTemplates.set(id, newTemplate);
    this.saveCustomTemplate(newTemplate);
    
    return id;
  }

  /**
   * Create blank template
   */
  private createBlankTemplate(
    id: string,
    name: string,
    customization?: Partial<StrategicTemplate>
  ): StrategicTemplate {
    return {
      id,
      name,
      description: customization?.description || 'Custom template',
      category: customization?.category || 'blank',
      slides: customization?.slides || [],
      globalStyles: customization?.globalStyles || TEMPLATE_THEMES.corporate as any,
      dataMapping: customization?.dataMapping || [],
      narrativeStructure: customization?.narrativeStructure || {
        framework: 'Custom',
        keyQuestions: []
      },
      metadata: customization?.metadata || {
        author: 'User',
        created: new Date().toISOString(),
        tags: [],
        estimatedDuration: 'Variable',
        targetAudience: 'General'
      },
      presentationFlow: customization?.presentationFlow || {
        sections: [],
        transitions: []
      }
    };
  }

  /**
   * Save custom template
   */
  private saveCustomTemplate(template: StrategicTemplate): void {
    // Save to localStorage for persistence
    const customTemplates = this.getStoredCustomTemplates();
    customTemplates[template.id] = template;
    localStorage.setItem('customTemplates', JSON.stringify(customTemplates));
  }

  /**
   * Load stored custom templates
   */
  private getStoredCustomTemplates(): { [key: string]: StrategicTemplate } {
    const stored = localStorage.getItem('customTemplates');
    return stored ? JSON.parse(stored) : {};
  }

  /**
   * Delete custom template
   */
  deleteCustomTemplate(id: string): boolean {
    if (this.customTemplates.has(id)) {
      this.customTemplates.delete(id);
      
      const stored = this.getStoredCustomTemplates();
      delete stored[id];
      localStorage.setItem('customTemplates', JSON.stringify(stored));
      
      return true;
    }
    return false;
  }

  /**
   * Export template configuration
   */
  exportTemplate(templateId: string): string {
    const template = this.getTemplateById(templateId);
    if (!template) throw new Error('Template not found');
    
    return JSON.stringify(template, null, 2);
  }

  /**
   * Import template configuration
   */
  importTemplate(templateJson: string): string {
    try {
      const template = JSON.parse(templateJson) as StrategicTemplate;
      template.id = `imported-${Date.now()}`;
      
      this.customTemplates.set(template.id, template);
      this.saveCustomTemplate(template);
      
      return template.id;
    } catch (error) {
      throw new Error('Invalid template format');
    }
  }

  /**
   * Helper methods for template metadata
   */
  private getTemplateNameById(id: string): string {
    const names: { [key: string]: string } = {
      'sales-report-strategic': 'Strategic Sales Performance Report',
      'marketing-campaign-strategic': 'Marketing Campaign Performance Analysis',
      'executive-summary-strategic': 'Executive Business Review',
      'blank-template-starter': 'Blank Strategic Template'
    };
    return names[id] || 'Unknown Template';
  }

  private getTemplateDescriptionById(id: string): string {
    const descriptions: { [key: string]: string } = {
      'sales-report-strategic': 'Comprehensive quarterly sales analysis with strategic insights',
      'marketing-campaign-strategic': 'Campaign ROI analysis with optimization recommendations',
      'executive-summary-strategic': 'High-impact executive summary for board presentations',
      'blank-template-starter': 'Customizable template for building from scratch'
    };
    return descriptions[id] || '';
  }

  private getTemplateCategoryById(id: string): TemplateCategory {
    if (id.includes('sales')) return TemplateCategory.SALES;
    if (id.includes('marketing')) return TemplateCategory.MARKETING;
    if (id.includes('executive')) return TemplateCategory.EXECUTIVE;
    if (id.includes('blank')) return TemplateCategory.BLANK;
    return TemplateCategory.STRATEGIC;
  }

  private getTemplateStylesById(id: string): SlideStyles {
    if (id.includes('executive')) return TEMPLATE_THEMES.executive as any;
    if (id.includes('marketing')) return TEMPLATE_THEMES.modern as any;
    return TEMPLATE_THEMES.corporate as any;
  }

  private getNarrativeStructureById(id: string): NarrativeStructure {
    const structures: { [key: string]: NarrativeStructure } = {
      'sales-report-strategic': {
        framework: 'SCR',
        situation: 'Current market position and quarterly performance',
        complication: 'Performance gaps and growth challenges',
        resolution: 'Strategic recommendations and action plan',
        keyQuestions: [
          'How did we perform against targets?',
          'What drove performance variance?',
          'Where are our growth opportunities?'
        ]
      },
      'marketing-campaign-strategic': {
        framework: 'Performance Story Arc',
        keyQuestions: [
          'Did the campaign achieve its objectives?',
          'What was the true ROI?',
          'How should we optimize future campaigns?'
        ]
      },
      'executive-summary-strategic': {
        framework: 'Executive Pyramid',
        principle: 'Answer First',
        structure: 'Conclusion → Arguments → Evidence',
        keyQuestions: [
          'What is the bottom line?',
          'What are the key drivers?',
          'What action is required?'
        ]
      },
      'blank-template-starter': {
        framework: 'Flexible',
        keyQuestions: []
      }
    };
    return structures[id] || { framework: 'Custom', keyQuestions: [] };
  }

  private getTemplateMetadataById(id: string): TemplateMetadata {
    return {
      author: 'Strategic Consulting Framework',
      created: new Date().toISOString(),
      tags: this.getTemplateTagsById(id),
      estimatedDuration: this.getTemplateDurationById(id),
      targetAudience: this.getTemplateAudienceById(id),
      version: '1.0.0'
    };
  }

  private getTemplateTagsById(id: string): string[] {
    const tags: { [key: string]: string[] } = {
      'sales-report-strategic': ['sales', 'quarterly', 'performance', 'strategic'],
      'marketing-campaign-strategic': ['marketing', 'campaign', 'roi', 'analytics'],
      'executive-summary-strategic': ['executive', 'board', 'strategy', 'summary'],
      'blank-template-starter': ['blank', 'custom', 'flexible']
    };
    return tags[id] || [];
  }

  private getTemplateDurationById(id: string): string {
    const durations: { [key: string]: string } = {
      'sales-report-strategic': '15-20 minutes',
      'marketing-campaign-strategic': '12-15 minutes',
      'executive-summary-strategic': '8-10 minutes',
      'blank-template-starter': 'Variable'
    };
    return durations[id] || 'Variable';
  }

  private getTemplateAudienceById(id: string): string {
    const audiences: { [key: string]: string } = {
      'sales-report-strategic': 'C-Suite, Board of Directors, Sales Leadership',
      'marketing-campaign-strategic': 'CMO, Marketing Leadership, Finance',
      'executive-summary-strategic': 'Board of Directors, C-Suite',
      'blank-template-starter': 'Flexible'
    };
    return audiences[id] || 'General';
  }

  private getPresentationFlowById(id: string): PresentationFlow {
    return {
      sections: [
        {
          name: 'Opening',
          slides: [],
          duration: '2 minutes',
          objective: 'Set context and preview key messages'
        },
        {
          name: 'Analysis',
          slides: [],
          duration: '5 minutes',
          objective: 'Present data and insights'
        },
        {
          name: 'Recommendations',
          slides: [],
          duration: '3 minutes',
          objective: 'Drive action and decisions'
        }
      ]
    };
  }

  private parseDuration(duration: string): number {
    const match = duration.match(/(\d+)/);
    return match ? parseInt(match[1]) : 15;
  }

  private generateThumbnail(template: StrategicTemplate): string {
    // In production, this would generate or retrieve actual thumbnail
    return `/api/templates/${template.id}/thumbnail`;
  }
}

/**
 * Validation Result Interface
 */
interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Template Selection Helper
 */
export class TemplateSelector {
  private library: TemplateLibrary;

  constructor() {
    this.library = TemplateLibrary.getInstance();
  }

  /**
   * Get best template for scenario
   */
  getBestTemplateForScenario(scenario: {
    presentationType: string;
    audience: string;
    dataAvailable: string[];
    timeAvailable: number;
    objective: string;
  }): StrategicTemplate | null {
    const recommendations = this.library.getRecommendedTemplates({
      audience: scenario.audience,
      objective: scenario.objective,
      duration: scenario.timeAvailable
    });

    if (recommendations.length === 0) return null;

    // Score templates based on scenario match
    const scored = recommendations.map(template => ({
      template,
      score: this.scoreTemplateForScenario(template, scenario)
    }));

    scored.sort((a, b) => b.score - a.score);
    
    return scored[0]?.template || null;
  }

  private scoreTemplateForScenario(
    template: StrategicTemplate,
    scenario: any
  ): number {
    let score = 0;

    // Match presentation type
    if (template.category === scenario.presentationType) score += 30;

    // Match audience
    if (template.metadata.targetAudience.includes(scenario.audience)) score += 25;

    // Match objective keywords
    const objectiveWords = scenario.objective.toLowerCase().split(' ');
    objectiveWords.forEach(word => {
      if (template.narrativeStructure.keyQuestions.some(q => 
        q.toLowerCase().includes(word)
      )) {
        score += 5;
      }
    });

    // Match data availability
    const requiredData = template.dataMapping.map(m => m.dataField);
    const dataMatch = requiredData.filter(field => 
      scenario.dataAvailable.includes(field)
    ).length;
    score += (dataMatch / requiredData.length) * 20;

    // Time fit
    const templateDuration = this.parseDuration(template.metadata.estimatedDuration);
    if (templateDuration <= scenario.timeAvailable) score += 15;

    return score;
  }

  private parseDuration(duration: string): number {
    const match = duration.match(/(\d+)/);
    return match ? parseInt(match[1]) : 15;
  }
}

/**
 * Export singleton instance
 */
export const templateLibrary = TemplateLibrary.getInstance();
export const templateSelector = new TemplateSelector();

/**
 * Export template utilities
 */
export const templateUtils = {
  /**
   * Generate sample data for template
   */
  generateSampleData: (templateId: string): any => {
    const template = templateLibrary.getTemplateById(templateId);
    if (!template) return null;

    const sampleData: any = {};

    // Generate sample data based on template requirements
    template.dataMapping.forEach(mapping => {
      if (!sampleData[mapping.dataField]) {
        sampleData[mapping.dataField] = generateFieldData(
          mapping.dataField,
          mapping.chartType
        );
      }
    });

    return sampleData;
  },

  /**
   * Convert template to PowerPoint format
   */
  convertToPowerPoint: (template: StrategicTemplate, data?: any): any => {
    // This would integrate with the backend API
    return {
      template: template.id,
      data: data || {},
      options: {
        format: 'pptx',
        quality: 'high',
        animations: true
      }
    };
  },

  /**
   * Calculate presentation duration
   */
  calculateDuration: (template: StrategicTemplate): number => {
    let totalMinutes = 0;
    
    template.presentationFlow.sections.forEach(section => {
      const duration = section.duration.match(/(\d+)/);
      if (duration) {
        totalMinutes += parseInt(duration[1]);
      }
    });

    return totalMinutes || 15;
  },

  /**
   * Get template recommendations based on data
   */
  getTemplateRecommendationsForData: (data: any): StrategicTemplate[] => {
    const dataFields = Object.keys(data);
    const templates = templateLibrary.getAllTemplates();

    return templates.filter(template => {
      const requiredFields = template.dataMapping.map(m => m.dataField);
      const matchCount = requiredFields.filter(field => 
        dataFields.includes(field)
      ).length;
      
      return matchCount >= requiredFields.length * 0.7; // 70% match threshold
    }).slice(0, 3);
  }
};

/**
 * Generate sample field data
 */
function generateFieldData(field: string, chartType?: string): any {
  // Generate appropriate sample data based on field name
  if (field.includes('revenue')) {
    return generateRevenueData();
  } else if (field.includes('customer')) {
    return generateCustomerData();
  } else if (field.includes('market')) {
    return generateMarketData();
  } else if (chartType === 'pie') {
    return generatePieData();
  } else if (chartType === 'line') {
    return generateTimeSeriesData();
  } else {
    return generateGenericData();
  }
}

function generateRevenueData(): any {
  return {
    q1: 12500000,
    q2: 13200000,
    q3: 14100000,
    q4: 15800000,
    total: 55600000,
    growth: 0.18
  };
}

function generateCustomerData(): any {
  return {
    total: 14237,
    new: 3421,
    retained: 10816,
    churn: 892,
    nps: 67,
    satisfaction: 0.89
  };
}

function generateMarketData(): any {
  return {
    size: 2400000000,
    share: 0.234,
    growth: 0.087,
    competitors: 5,
    position: 2
  };
}

function generatePieData(): any {
  return [
    { label: 'Segment A', value: 35 },
    { label: 'Segment B', value: 28 },
    { label: 'Segment C', value: 22 },
    { label: 'Other', value: 15 }
  ];
}

function generateTimeSeriesData(): any {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  return months.map((month, i) => ({
    month,
    value: 100 + Math.random() * 50 + i * 10
  }));
}

function generateGenericData(): any {
  return Array.from({ length: 5 }, (_, i) => ({
    label: `Item ${i + 1}`,
    value: Math.floor(Math.random() * 100)
  }));
}

/**
 * Export all types and utilities
 */
export {
  StrategicTemplate,
  NarrativeStructure,
  TemplateMetadata,
  PresentationFlow,
  PresentationSection,
  TransitionPhrase,
  QualityChecks,
  ChartConfig,
  TemplateCategory,
  TEMPLATE_THEMES,
  ValidationResult
};