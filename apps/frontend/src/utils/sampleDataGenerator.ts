/**
 * Sample Data Generator Utility
 * Generates realistic business data for PowerPoint presentations
 */

export interface SampleDataRow {
  company_name: string;
  date: string;
  revenue: number;
  growth_rate: number;
  market_share: number;
  q1_sales: number;
  q2_sales: number;
  q3_sales: number;
  q4_sales: number;
  customer_acquisition: number;
  retention_rate: number;
  profit_margin: number;
}

export interface DataGenerationOptions {
  rowCount?: number;
  industry?: 'tech' | 'marketing' | 'finance' | 'retail' | 'healthcare';
  year?: number;
  includeGrowth?: boolean;
  minRevenue?: number;
  maxRevenue?: number;
}

// Company name generators by industry
const COMPANY_NAMES = {
  tech: [
    'TechFlow Solutions', 'DataDrive Analytics', 'CloudSync Enterprise', 'InnovateTech Corp',
    'SmartSolutions Inc', 'GlobalTech Partners', 'NextGen Systems', 'ProActive Solutions',
    'CodeCraft Labs', 'DevOps Masters', 'AI Innovations', 'CyberSafe Technologies',
    'WebScale Solutions', 'MobileTech Pro', 'BlockChain Ventures', 'IoT Dynamics'
  ],
  marketing: [
    'Digital Marketing Pro', 'Brand Builders LLC', 'Creative Campaign Co', 'MediaMax Solutions',
    'AdVantage Group', 'Strategic Reach Inc', 'Omnichannel Partners', 'Content Kings',
    'Social Media Experts', 'Engagement Masters', 'Viral Marketing Co', 'Growth Hackers Inc',
    'Conversion Optimizers', 'Brand Storytellers', 'Influencer Network', 'Performance Marketing'
  ],
  finance: [
    'FinanceFirst Corp', 'Capital Advisors LLC', 'Investment Partners', 'Wealth Management Pro',
    'Asset Growth Group', 'Financial Solutions Inc', 'Strategic Finance Co', 'Treasury Experts LLC',
    'Portfolio Masters', 'Risk Management Pro', 'Credit Solutions Inc', 'Banking Innovation Co',
    'Fintech Pioneers', 'Investment Analytics', 'Wealth Advisors Group', 'Capital Growth Partners'
  ],
  retail: [
    'RetailMax Corp', 'ShopSmart Solutions', 'E-Commerce Leaders', 'Customer Experience Pro',
    'Omni-Channel Retail', 'Inventory Masters', 'Point of Sale Tech', 'Retail Analytics Co',
    'Store Operations Inc', 'Merchandising Pro', 'Supply Chain Experts', 'Retail Innovation'
  ],
  healthcare: [
    'HealthTech Solutions', 'Medical Analytics Pro', 'Patient Care Systems', 'Healthcare Innovation',
    'MedTech Pioneers', 'Clinical Solutions Inc', 'Digital Health Co', 'Wellness Technology',
    'Medical Device Corp', 'Telemedicine Pro', 'Health Data Analytics', 'Care Coordination Inc'
  ]
};

/**
 * Generates random number within range
 */
const randomInRange = (min: number, max: number): number => {
  return Math.random() * (max - min) + min;
};

/**
 * Formats number to specified decimal places
 */
const formatNumber = (num: number, decimals: number = 1): number => {
  return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
};

/**
 * Generates a single row of sample data
 */
const generateSampleRow = (
  companyName: string,
  options: DataGenerationOptions
): SampleDataRow => {
  const { year = 2024, minRevenue = 1000000, maxRevenue = 20000000 } = options;
  
  // Base revenue
  const revenue = Math.floor(randomInRange(minRevenue, maxRevenue));
  
  // Growth rate (5% to 40%)
  const growth_rate = formatNumber(randomInRange(5, 40));
  
  // Market share (5% to 45%)
  const market_share = formatNumber(randomInRange(5, 45));
  
  // Quarterly sales (distribute revenue across quarters with some variation)
  const baseQuarterly = revenue / 4;
  const q1_sales = Math.floor(baseQuarterly * randomInRange(0.8, 1.1));
  const q2_sales = Math.floor(baseQuarterly * randomInRange(0.9, 1.2));
  const q3_sales = Math.floor(baseQuarterly * randomInRange(0.85, 1.15));
  const q4_sales = revenue - q1_sales - q2_sales - q3_sales; // Ensure total matches
  
  // Customer metrics
  const customer_acquisition = Math.floor(randomInRange(500, 10000));
  const retention_rate = formatNumber(randomInRange(80, 95));
  
  // Profit margin (15% to 35%)
  const profit_margin = formatNumber(randomInRange(15, 35));
  
  return {
    company_name: companyName,
    date: `${year}-01-01`,
    revenue,
    growth_rate,
    market_share,
    q1_sales,
    q2_sales,
    q3_sales,
    q4_sales,
    customer_acquisition,
    retention_rate,
    profit_margin
  };
};

/**
 * Generates multiple rows of sample data
 */
export const generateSampleData = (options: DataGenerationOptions = {}): SampleDataRow[] => {
  const {
    rowCount = 8,
    industry = 'tech'
  } = options;
  
  const companyNames = COMPANY_NAMES[industry];
  const selectedCompanies = companyNames
    .sort(() => Math.random() - 0.5)
    .slice(0, Math.min(rowCount, companyNames.length));
  
  return selectedCompanies.map(name => generateSampleRow(name, options));
};

/**
 * Converts data array to CSV format
 */
export const convertToCSV = (data: SampleDataRow[]): string => {
  if (data.length === 0) return '';
  
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header as keyof SampleDataRow];
        return typeof value === 'string' && value.includes(',') 
          ? `"${value}"` 
          : value;
      }).join(',')
    )
  ];
  
  return csvRows.join('\n');
};

/**
 * Downloads CSV file
 */
export const downloadCSV = (data: SampleDataRow[], filename: string): void => {
  const csv = convertToCSV(data);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

/**
 * Loads sample CSV file from public directory
 */
export const loadSampleCSV = async (filename: string): Promise<SampleDataRow[]> => {
  try {
    const response = await fetch(`/samples/${filename}`);
    if (!response.ok) {
      throw new Error(`Failed to load ${filename}: ${response.statusText}`);
    }
    
    const csvText = await response.text();
    return parseCSV(csvText);
  } catch (error) {
    console.error('Error loading sample CSV:', error);
    throw error;
  }
};

/**
 * Parses CSV text to data array
 */
export const parseCSV = (csvText: string): SampleDataRow[] => {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',');
  const data: SampleDataRow[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',');
    if (values.length === headers.length) {
      const row: any = {};
      headers.forEach((header, index) => {
        const value = values[index].replace(/"/g, ''); // Remove quotes
        // Convert numeric fields
        if (['revenue', 'growth_rate', 'market_share', 'q1_sales', 'q2_sales', 'q3_sales', 'q4_sales', 'customer_acquisition', 'retention_rate', 'profit_margin'].includes(header)) {
          row[header] = parseFloat(value);
        } else {
          row[header] = value;
        }
      });
      data.push(row);
    }
  }
  
  return data;
};

/**
 * Gets available sample files
 */
export const getAvailableSamples = (): Array<{name: string, filename: string, description: string}> => {
  return [
    {
      name: 'Q4 2024 Sales Report',
      filename: 'sales_q4_2024.csv',
      description: 'Comprehensive sales performance data with quarterly breakdowns and key metrics'
    },
    {
      name: 'Marketing Campaign Results',
      filename: 'marketing_campaign.csv',
      description: 'Marketing campaign performance data with customer acquisition and retention metrics'
    },
    {
      name: 'Financial Performance Report',
      filename: 'financial_report.csv',
      description: 'Financial performance data with revenue, growth rates, and profitability metrics'
    }
  ];
};

/**
 * Generates time series data for charts
 */
export const generateTimeSeriesData = (
  data: SampleDataRow[],
  metric: 'q1_sales' | 'q2_sales' | 'q3_sales' | 'q4_sales' = 'q1_sales'
): Array<{name: string, value: number}> => {
  return data.map(row => ({
    name: row.company_name.split(' ')[0], // Use first word of company name
    value: row[metric]
  }));
};

/**
 * Calculates summary statistics
 */
export const calculateSummaryStats = (data: SampleDataRow[]) => {
  if (data.length === 0) return null;
  
  const totalRevenue = data.reduce((sum, row) => sum + row.revenue, 0);
  const avgGrowthRate = data.reduce((sum, row) => sum + row.growth_rate, 0) / data.length;
  const avgMarketShare = data.reduce((sum, row) => sum + row.market_share, 0) / data.length;
  const avgRetentionRate = data.reduce((sum, row) => sum + row.retention_rate, 0) / data.length;
  const avgProfitMargin = data.reduce((sum, row) => sum + row.profit_margin, 0) / data.length;
  const totalCustomers = data.reduce((sum, row) => sum + row.customer_acquisition, 0);
  
  return {
    totalRevenue: Math.round(totalRevenue),
    avgGrowthRate: formatNumber(avgGrowthRate),
    avgMarketShare: formatNumber(avgMarketShare),
    avgRetentionRate: formatNumber(avgRetentionRate),
    avgProfitMargin: formatNumber(avgProfitMargin),
    totalCustomers,
    companyCount: data.length
  };
};