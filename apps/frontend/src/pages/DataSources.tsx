import React, { useState, useCallback } from 'react'
import {
  CloudArrowUpIcon,
  DocumentTextIcon,
  TableCellsIcon,
  CodeBracketIcon,
  TrashIcon,
  EyeIcon,
  ArrowDownTrayIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  ChartBarIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

// Mock data sources - in production, this would come from your backend
const mockDataSources = [
  {
    id: '1',
    name: 'Q4_Sales_Data_2024.csv',
    originalName: 'Q4 Sales Data 2024.csv',
    type: 'csv',
    size: 2456789, // bytes
    uploadedAt: '2024-01-15T10:30:00Z',
    lastUsed: '2024-01-15T11:45:00Z',
    status: 'processed',
    rows: 1247,
    columns: 8,
    columnNames: ['Date', 'Region', 'Product', 'Revenue', 'Units', 'Rep', 'Status', 'Quarter'],
    preview: [
      { Date: '2024-10-01', Region: 'North', Product: 'Widget A', Revenue: 15420, Units: 154, Rep: 'John Smith', Status: 'Closed', Quarter: 'Q4' },
      { Date: '2024-10-02', Region: 'South', Product: 'Widget B', Revenue: 8950, Units: 89, Rep: 'Jane Doe', Status: 'Pending', Quarter: 'Q4' },
      { Date: '2024-10-03', Region: 'East', Product: 'Widget C', Revenue: 12300, Units: 123, Rep: 'Bob Wilson', Status: 'Closed', Quarter: 'Q4' }
    ],
    usageCount: 5,
    insights: {
      totalRevenue: 1247830,
      avgOrderValue: 785,
      topRegion: 'North',
      growthTrend: 'positive'
    }
  },
  {
    id: '2',
    name: 'marketing_campaign_metrics.xlsx',
    originalName: 'Marketing Campaign Metrics.xlsx',
    type: 'excel',
    size: 5687432,
    uploadedAt: '2024-01-14T15:20:00Z',
    lastUsed: '2024-01-14T16:30:00Z',
    status: 'processed',
    rows: 892,
    columns: 12,
    columnNames: ['Campaign', 'Channel', 'Impressions', 'Clicks', 'CTR', 'Conversions', 'Cost', 'CPA', 'Revenue', 'ROI', 'Date', 'Status'],
    preview: [
      { Campaign: 'Summer Sale', Channel: 'Google Ads', Impressions: 125000, Clicks: 3750, CTR: 3.0, Conversions: 187, Cost: 2250, CPA: 12.03, Revenue: 18700, ROI: 730, Date: '2024-07-01', Status: 'Active' },
      { Campaign: 'Fall Promo', Channel: 'Facebook', Impressions: 98000, Clicks: 2940, CTR: 3.0, Conversions: 156, Cost: 1800, CPA: 11.54, Revenue: 15600, ROI: 767, Date: '2024-09-01', Status: 'Completed' }
    ],
    usageCount: 3,
    insights: {
      totalImpressions: 2450000,
      avgCTR: 2.8,
      bestChannel: 'Google Ads',
      totalROI: 745
    }
  },
  {
    id: '3',
    name: 'financial_report.json',
    originalName: 'Financial Report 2024.json',
    type: 'json',
    size: 1234567,
    uploadedAt: '2024-01-12T09:15:00Z',
    lastUsed: null,
    status: 'error',
    rows: 0,
    columns: 0,
    columnNames: [],
    preview: [],
    usageCount: 0,
    error: 'Invalid JSON format: unexpected token at line 245'
  },
  {
    id: '4',
    name: 'employee_survey_results.csv',
    originalName: 'Employee Survey Results 2024.csv',
    type: 'csv',
    size: 987654,
    uploadedAt: '2024-01-10T14:30:00Z',
    lastUsed: '2024-01-11T10:15:00Z',
    status: 'processing',
    rows: 456,
    columns: 15,
    columnNames: ['ID', 'Department', 'Role', 'Satisfaction', 'Engagement', 'Tenure', 'Manager_Rating', 'Peer_Rating', 'Self_Rating', 'Goals_Met', 'Training_Hours', 'Promotions', 'Salary_Band', 'Benefits_Usage', 'Survey_Date'],
    preview: [],
    usageCount: 1,
    progress: 75
  }
]

interface DataSource {
  id: string
  name: string
  originalName: string
  type: 'csv' | 'excel' | 'json'
  size: number
  uploadedAt: string
  lastUsed?: string | null
  status: 'processed' | 'processing' | 'error'
  rows: number
  columns: number
  columnNames: string[]
  preview?: any[]
  usageCount: number
  error?: string
  progress?: number
  insights?: any
}

const DataSources: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'processed' | 'processing' | 'error'>('all')
  const [typeFilter, setTypeFilter] = useState<'all' | 'csv' | 'excel' | 'json'>('all')
  const [sortBy, setSortBy] = useState<'name' | 'uploaded' | 'used' | 'size'>('uploaded')
  const [selectedDataSource, setSelectedDataSource] = useState<DataSource | null>(null)
  const [isDragOver, setIsDragOver] = useState(false)

  const filteredDataSources = mockDataSources
    .filter(ds => 
      (statusFilter === 'all' || ds.status === statusFilter) &&
      (typeFilter === 'all' || ds.type === typeFilter) &&
      (!searchQuery || ds.name.toLowerCase().includes(searchQuery.toLowerCase()))
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name)
        case 'uploaded':
          return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
        case 'used':
          const aUsed = a.lastUsed ? new Date(a.lastUsed).getTime() : 0
          const bUsed = b.lastUsed ? new Date(b.lastUsed).getTime() : 0
          return bUsed - aUsed
        case 'size':
          return b.size - a.size
        default:
          return 0
      }
    })

  const formatFileSize = (bytes: number) => {
    const units = ['B', 'KB', 'MB', 'GB']
    let size = bytes
    let unitIndex = 0
    while (size >= 1024 && unitIndex < units.length - 1) {
      size /= 1024
      unitIndex++
    }
    return `${size.toFixed(1)} ${units[unitIndex]}`
  }

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString))
  }

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'csv':
        return DocumentTextIcon
      case 'excel':
        return TableCellsIcon
      case 'json':
        return CodeBracketIcon
      default:
        return DocumentTextIcon
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processed':
        return 'text-green-700 bg-green-50 border-green-200'
      case 'processing':
        return 'text-blue-700 bg-blue-50 border-blue-200'
      case 'error':
        return 'text-red-700 bg-red-50 border-red-200'
      default:
        return 'text-gray-700 bg-gray-50 border-gray-200'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processed':
        return <CheckCircleIcon className="w-4 h-4" />
      case 'processing':
        return <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      case 'error':
        return <ExclamationTriangleIcon className="w-4 h-4" />
      default:
        return <ClockIcon className="w-4 h-4" />
    }
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    // Handle file drop logic here
    const files = Array.from(e.dataTransfer.files)
    console.log('Dropped files:', files)
    // In real app, upload files to backend
  }, [])

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Data Sources</h1>
            <p className="text-gray-600 mt-1">Manage your uploaded data files and connect new sources</p>
          </div>
          <button className="btn-primary inline-flex items-center">
            <PlusIcon className="w-4 h-4 mr-2" />
            Upload New Data
          </button>
        </div>

        {/* Stats Dashboard */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 gradient-primary rounded-xl flex items-center justify-center">
                <CloudArrowUpIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-green-600 font-medium">+2 this week</span>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 mb-1">{mockDataSources.length}</p>
              <p className="text-sm text-gray-600">Total Data Sources</p>
            </div>
          </div>

          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 gradient-success rounded-xl flex items-center justify-center">
                <CheckCircleIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-green-600 font-medium">100% success</span>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {mockDataSources.filter(ds => ds.status === 'processed').length}
              </p>
              <p className="text-sm text-gray-600">Successfully Processed</p>
            </div>
          </div>

          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 gradient-info rounded-xl flex items-center justify-center">
                <ChartBarIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-blue-600 font-medium">Active</span>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {mockDataSources.reduce((sum, ds) => sum + ds.usageCount, 0)}
              </p>
              <p className="text-sm text-gray-600">Total Usages</p>
            </div>
          </div>

          <div className="card-dashboard p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 gradient-warning rounded-xl flex items-center justify-center">
                <TableCellsIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-purple-600 font-medium">Rich data</span>
            </div>
            <div>
              <p className="text-3xl font-bold text-gray-900 mb-1">
                {formatFileSize(mockDataSources.reduce((sum, ds) => sum + ds.size, 0))}
              </p>
              <p className="text-sm text-gray-600">Total Storage Used</p>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Area */}
      <div 
        className={clsx(
          'border-2 border-dashed rounded-2xl p-8 mb-8 transition-all duration-300',
          isDragOver 
            ? 'border-blue-400 bg-blue-50' 
            : 'border-gray-300 hover:border-gray-400'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <div className="text-center">
          <CloudArrowUpIcon className={clsx(
            'mx-auto h-12 w-12 mb-4',
            isDragOver ? 'text-blue-500' : 'text-gray-400'
          )} />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {isDragOver ? 'Drop your files here' : 'Upload data files'}
          </h3>
          <p className="text-gray-600 mb-4">
            Drag and drop your CSV, Excel, or JSON files here, or click to browse
          </p>
          <div className="flex justify-center space-x-4">
            <button className="btn-primary">
              Choose Files
            </button>
            <button className="btn-secondary">
              Connect Database
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            Supported formats: CSV, XLSX, XLS, JSON • Max file size: 50MB
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search data sources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-11"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-3">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="input-field pr-10 appearance-none cursor-pointer min-w-[140px]"
              >
                <option value="all">All Status</option>
                <option value="processed">✅ Processed</option>
                <option value="processing">🔄 Processing</option>
                <option value="error">❌ Error</option>
              </select>
              <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as any)}
                className="input-field pr-10 appearance-none cursor-pointer min-w-[120px]"
              >
                <option value="all">All Types</option>
                <option value="csv">📄 CSV</option>
                <option value="excel">📊 Excel</option>
                <option value="json">⚙️ JSON</option>
              </select>
              <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="input-field pr-10 appearance-none cursor-pointer min-w-[140px]"
              >
                <option value="uploaded">Recently Uploaded</option>
                <option value="used">Recently Used</option>
                <option value="name">Name (A-Z)</option>
                <option value="size">File Size</option>
              </select>
              <svg className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Data Sources List */}
      <div className="space-y-4">
        {filteredDataSources.map((dataSource) => {
          const FileIcon = getFileIcon(dataSource.type)
          return (
            <div key={dataSource.id} className="card-elevated p-6 hover-lift">
              <div className="flex items-center space-x-6">
                {/* File Icon */}
                <div className={clsx(
                  'w-12 h-12 rounded-xl flex items-center justify-center',
                  dataSource.type === 'csv' ? 'bg-green-100' :
                  dataSource.type === 'excel' ? 'bg-blue-100' : 'bg-purple-100'
                )}>
                  <FileIcon className={clsx(
                    'w-6 h-6',
                    dataSource.type === 'csv' ? 'text-green-600' :
                    dataSource.type === 'excel' ? 'text-blue-600' : 'text-purple-600'
                  )} />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-1">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {dataSource.originalName}
                        </h3>
                        <span className={clsx(
                          'px-2 py-1 text-xs font-medium rounded-full border flex items-center space-x-1',
                          getStatusColor(dataSource.status)
                        )}>
                          {getStatusIcon(dataSource.status)}
                          <span className="capitalize">{dataSource.status}</span>
                        </span>
                      </div>

                      {/* Error Message */}
                      {dataSource.status === 'error' && dataSource.error && (
                        <div className="mb-2 text-sm text-red-600 bg-red-50 p-2 rounded-lg">
                          <ExclamationTriangleIcon className="w-4 h-4 inline mr-1" />
                          {dataSource.error}
                        </div>
                      )}

                      {/* Progress Bar */}
                      {dataSource.status === 'processing' && dataSource.progress && (
                        <div className="mb-2">
                          <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                            <span>Processing...</span>
                            <span>{dataSource.progress}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${dataSource.progress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      {/* Metadata */}
                      <div className="flex items-center space-x-6 text-sm text-gray-600">
                        <span>{formatFileSize(dataSource.size)}</span>
                        {dataSource.status === 'processed' && (
                          <>
                            <span>{dataSource.rows.toLocaleString()} rows</span>
                            <span>{dataSource.columns} columns</span>
                          </>
                        )}
                        <span>Used {dataSource.usageCount} times</span>
                        <span>Uploaded {formatDate(dataSource.uploadedAt)}</span>
                        {dataSource.lastUsed && (
                          <span>Last used {formatDate(dataSource.lastUsed)}</span>
                        )}
                      </div>

                      {/* Insights */}
                      {dataSource.insights && (
                        <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
                          {Object.entries(dataSource.insights).slice(0, 3).map(([key, value]) => (
                            <span key={key} className="bg-gray-100 px-2 py-1 rounded-full">
                              {key}: {typeof value === 'number' ? value.toLocaleString() : value}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-2 ml-4">
                      {dataSource.status === 'processed' && (
                        <>
                          <button
                            onClick={() => setSelectedDataSource(dataSource)}
                            className="btn-ghost text-sm p-2"
                            title="Preview Data"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          <button className="btn-ghost text-sm p-2" title="Download">
                            <ArrowDownTrayIcon className="w-4 h-4" />
                          </button>
                        </>
                      )}
                      <button className="btn-ghost text-sm p-2 text-red-600" title="Delete">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Empty State */}
      {filteredDataSources.length === 0 && (
        <div className="text-center py-12">
          <CloudArrowUpIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No data sources found</h3>
          <p className="text-gray-600 mb-6">
            Upload your first data file to get started with presentation generation
          </p>
          <button className="btn-primary">
            <PlusIcon className="w-4 h-4 mr-2" />
            Upload Data File
          </button>
        </div>
      )}

      {/* Data Preview Modal */}
      {selectedDataSource && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {selectedDataSource.originalName}
              </h2>
              <button
                onClick={() => setSelectedDataSource(null)}
                className="btn-ghost p-2"
              >
                ×
              </button>
            </div>
            
            <div className="p-6 overflow-auto max-h-[70vh]">
              {selectedDataSource.preview && selectedDataSource.preview.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {selectedDataSource.columnNames.map(column => (
                          <th key={column} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedDataSource.preview.map((row, index) => (
                        <tr key={index}>
                          {selectedDataSource.columnNames.map(column => (
                            <td key={column} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {row[column]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No preview data available</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataSources