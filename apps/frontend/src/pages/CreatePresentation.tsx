import React, { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { 
  ChevronLeftIcon,
  PresentationChartBarIcon,
  EyeIcon,
  DocumentTextIcon,
  ArrowsPointingOutIcon,
  RocketLaunchIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowUpTrayIcon,
  TableCellsIcon,
  PhotoIcon,
  ChartBarIcon,
  XMarkIcon,
  PlayIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

const steps = [
  { id: 'template', name: 'Template', description: 'Upload PowerPoint template', icon: PresentationChartBarIcon },
  { id: 'review', name: 'Review', description: 'Review template structure', icon: EyeIcon },
  { id: 'data', name: 'Data', description: 'Upload data files', icon: DocumentTextIcon },
  { id: 'map', name: 'Map', description: 'Map data to placeholders', icon: ArrowsPointingOutIcon },
  { id: 'generate', name: 'Generate', description: 'Configure and generate', icon: RocketLaunchIcon },
  { id: 'progress', name: 'Progress', description: 'Track generation progress', icon: ClockIcon },
]

interface TemplateStructure {
  slideCount: number
  placeholders: {
    id: string
    type: 'text' | 'image' | 'chart' | 'table'
    name: string
    slideIndex: number
  }[]
}

interface DataFile {
  id: string
  name: string
  size: number
  type: string
  columns?: string[]
  rowCount?: number
  preview?: any[][]
}

interface DataMapping {
  [placeholderId: string]: {
    dataFile: string
    column: string
    type: 'text' | 'image' | 'chart' | 'table'
  }
}

const CreatePresentation: React.FC = () => {
  const navigate = useNavigate()
  
  // Current step state (0-5)
  const [currentStep, setCurrentStep] = useState(0)
  
  // Upload states
  const [templateFile, setTemplateFile] = useState<File | null>(null)
  const [templateStructure, setTemplateStructure] = useState<TemplateStructure | null>(null)
  const [dataFiles, setDataFiles] = useState<DataFile[]>([])
  const [dataMapping, setDataMapping] = useState<DataMapping>({})
  
  // Generation state
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationProgress, setGenerationProgress] = useState(0)
  const [generationStep, setGenerationStep] = useState('')
  const [generationComplete, setGenerationComplete] = useState(false)
  
  // Form data
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    settings: {
      outputFormat: 'pptx',
      generateImages: true,
      generateCharts: true,
      tone: 'professional' as const
    }
  })
  
  // Validation errors
  const [errors, setErrors] = useState<Record<string, string>>({})

  // File upload handlers
  const handleTemplateUpload = useCallback(async (files: File[]) => {
    if (files.length > 0) {
      const file = files[0]
      if (file.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation') {
        setTemplateFile(file)
        // Mock template analysis - in real implementation, this would call an API
        setTimeout(() => {
          setTemplateStructure({
            slideCount: 8,
            placeholders: [
              { id: 'title-1', type: 'text', name: 'Title Slide - Main Title', slideIndex: 0 },
              { id: 'subtitle-1', type: 'text', name: 'Title Slide - Subtitle', slideIndex: 0 },
              { id: 'content-2', type: 'text', name: 'Content Slide 1 - Title', slideIndex: 1 },
              { id: 'table-2', type: 'table', name: 'Content Slide 1 - Data Table', slideIndex: 1 },
              { id: 'chart-3', type: 'chart', name: 'Chart Slide - Revenue Chart', slideIndex: 2 },
              { id: 'image-4', type: 'image', name: 'Image Slide - Product Photo', slideIndex: 3 }
            ]
          })
        }, 1000)
        setCurrentStep(1)
      } else {
        setErrors({ template: 'Please upload a valid PowerPoint (.pptx) file' })
      }
    }
  }, [])

  const handleDataUpload = useCallback(async (files: File[]) => {
    const newDataFiles: DataFile[] = []
    
    for (const file of files) {
      if (file.type === 'text/csv' || file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') {
        const dataFile: DataFile = {
          id: Math.random().toString(36).substr(2, 9),
          name: file.name,
          size: file.size,
          type: file.type,
          columns: ['Name', 'Revenue', 'Growth', 'Region'], // Mock data
          rowCount: 150,
          preview: [
            ['Company A', '$2.1M', '15%', 'North'],
            ['Company B', '$1.8M', '12%', 'South'],
            ['Company C', '$3.2M', '25%', 'East']
          ]
        }
        newDataFiles.push(dataFile)
      }
    }
    
    setDataFiles(prev => [...prev, ...newDataFiles])
  }, [])

  const handleDataFileRemove = useCallback((fileId: string) => {
    setDataFiles(prev => prev.filter(f => f.id !== fileId))
  }, [])

  // Navigation handlers
  const validateStep = useCallback((): string[] => {
    const errors: string[] = []
    
    switch (currentStep) {
      case 0: // Template step
        if (!templateFile) {
          errors.push('Please upload a PowerPoint template to continue')
        }
        break
      case 1: // Review step
        if (!templateStructure) {
          errors.push('Template is still being processed')
        }
        break
      case 2: // Data step
        if (dataFiles.length === 0) {
          errors.push('Please upload at least one data file to continue')
        }
        break
      case 3: // Map step
        const mappedPlaceholders = Object.keys(dataMapping)
        if (mappedPlaceholders.length === 0) {
          errors.push('Please map at least one data field to continue')
        }
        break
      case 4: // Generate step
        if (!formData.title.trim()) {
          errors.push('Please enter a presentation title')
        }
        break
    }
    
    return errors
  }, [currentStep, templateFile, templateStructure, dataFiles, dataMapping, formData.title])

  const canProceedToNext = useCallback((): boolean => {
    const validationErrors = validateStep()
    return validationErrors.length === 0
  }, [validateStep])

  const handleNext = useCallback(() => {
    const validationErrors = validateStep()
    
    if (validationErrors.length === 0) {
      setErrors({})
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1))
    } else {
      // Set the first validation error for display
      const errorKey = currentStep === 0 ? 'template' : 
                       currentStep === 1 ? 'review' : 
                       currentStep === 2 ? 'data' : 
                       currentStep === 3 ? 'mapping' : 'title'
      setErrors({ [errorKey]: validationErrors[0] })
    }
  }, [validateStep, currentStep, steps.length])

  const handlePrevious = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 0))
  }, [])

  const goToStep = useCallback((stepIndex: number) => {
    setCurrentStep(stepIndex)
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!canProceedToNext()) return
    
    setIsGenerating(true)
    setCurrentStep(5) // Move to progress step
    
    // Mock generation process
    const steps = [
      'Analyzing template structure...',
      'Processing data files...',
      'Mapping data to placeholders...',
      'Generating slide content...',
      'Creating charts and visualizations...',
      'Finalizing presentation...'
    ]
    
    for (let i = 0; i < steps.length; i++) {
      setGenerationStep(steps[i])
      setGenerationProgress((i + 1) / steps.length * 100)
      await new Promise(resolve => setTimeout(resolve, 1500))
    }
    
    setGenerationComplete(true)
    setIsGenerating(false)
  }, [canProceedToNext])

  // Data mapping handlers
  const updateMapping = useCallback((placeholderId: string, dataFile: string, column: string) => {
    setDataMapping(prev => ({
      ...prev,
      [placeholderId]: {
        dataFile,
        column,
        type: templateStructure?.placeholders.find(p => p.id === placeholderId)?.type || 'text'
      }
    }))
  }, [templateStructure])

  const removeMapping = useCallback((placeholderId: string) => {
    setDataMapping(prev => {
      const newMapping = { ...prev }
      delete newMapping[placeholderId]
      return newMapping
    })
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/dashboard')}
              className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
            >
              <ChevronLeftIcon className="w-5 h-5 mr-2" />
              <span className="font-medium">Back to Dashboard</span>
            </button>

            <div className="text-center">
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Create Presentation
              </h1>
              <p className="text-sm text-gray-600 mt-1">
                Step {currentStep + 1} of {steps.length} • {steps[currentStep]?.description}
              </p>
            </div>

            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">Template-First Workflow</div>
              <div className="text-xs text-gray-500">Professional • Clean • Efficient</div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between relative">
            {/* Progress Line */}
            <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-200">
              <div 
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500 ease-out"
                style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
              />
            </div>
            
            {steps.map((step, index) => {
              const isCompleted = index < currentStep
              const isCurrent = index === currentStep
              const StepIcon = step.icon
              
              return (
                <button
                  key={step.id}
                  onClick={() => index <= currentStep && goToStep(index)}
                  disabled={index > currentStep}
                  className={clsx(
                    'relative flex flex-col items-center group transition-all duration-200',
                    index <= currentStep ? 'cursor-pointer' : 'cursor-not-allowed',
                    'z-10'
                  )}
                >
                  {/* Step Circle */}
                  <div className={clsx(
                    'w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-200 shadow-sm',
                    isCurrent
                      ? 'bg-gradient-to-r from-blue-500 to-purple-500 border-transparent text-white shadow-lg scale-110'
                      : isCompleted
                      ? 'bg-green-500 border-green-500 text-white'
                      : 'bg-white border-gray-300 text-gray-400 group-hover:border-gray-400'
                  )}>
                    {isCompleted ? (
                      <CheckCircleIcon className="w-6 h-6" />
                    ) : (
                      <StepIcon className="w-6 h-6" />
                    )}
                  </div>
                  
                  {/* Step Label */}
                  <div className="mt-2 text-center">
                    <div className={clsx(
                      'text-sm font-medium transition-colors',
                      isCurrent
                        ? 'text-purple-600'
                        : isCompleted
                        ? 'text-green-600'
                        : 'text-gray-500'
                    )}>
                      {step.name}
                    </div>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-8">
            {/* Step 0: Template Upload */}
            {currentStep === 0 && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Upload PowerPoint Template</h2>
                  <p className="text-lg text-gray-600">Start by uploading your PowerPoint template (.pptx file)</p>
                </div>

                {errors.template && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                      <p className="text-sm font-medium text-red-800">{errors.template}</p>
                    </div>
                  </div>
                )}

                {/* Template Upload Zone */}
                <div className="max-w-2xl mx-auto">
                  <div className={clsx(
                    'border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200',
                    'border-purple-300 bg-purple-50/30 hover:bg-purple-50/50',
                    'group cursor-pointer'
                  )}
                    onClick={() => document.getElementById('template-upload')?.click()}
                  >
                    <input
                      id="template-upload"
                      type="file"
                      accept=".pptx"
                      multiple={false}
                      onChange={(e) => e.target.files && handleTemplateUpload(Array.from(e.target.files))}
                      className="hidden"
                    />
                    
                    <ArrowUpTrayIcon className="w-16 h-16 text-purple-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Click to upload or drag and drop</h3>
                    <p className="text-gray-600 mb-4">PowerPoint template file (.pptx)</p>
                    <div className="text-sm text-gray-500">
                      Maximum file size: 25MB
                    </div>
                  </div>

                  {/* Sample Template Options */}
                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-medium text-blue-900 mb-2">Or try a sample template:</h4>
                    <div className="flex space-x-3">
                      <button className="text-sm text-blue-600 hover:text-blue-700 bg-white px-3 py-1 rounded border border-blue-200">
                        Business Report Template
                      </button>
                      <button className="text-sm text-blue-600 hover:text-blue-700 bg-white px-3 py-1 rounded border border-blue-200">
                        Sales Dashboard Template
                      </button>
                    </div>
                  </div>
                </div>

                {/* Uploaded Template Display */}
                {templateFile && (
                  <div className="max-w-2xl mx-auto">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center space-x-3">
                        <CheckCircleIcon className="w-8 h-8 text-green-600" />
                        <div className="flex-1">
                          <h4 className="font-medium text-green-900">{templateFile.name}</h4>
                          <p className="text-sm text-green-700">
                            {(templateFile.size / (1024 * 1024)).toFixed(1)} MB • Processing template...
                          </p>
                        </div>
                        <button
                          onClick={() => setTemplateFile(null)}
                          className="text-gray-400 hover:text-gray-600"
                        >
                          <XMarkIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 1: Review Template Structure */}
            {currentStep === 1 && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Review Template Structure</h2>
                  <p className="text-lg text-gray-600">Analyze your template placeholders and slide structure</p>
                </div>

                {errors.review && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                      <p className="text-sm font-medium text-red-800">{errors.review}</p>
                    </div>
                  </div>
                )}

                {templateStructure ? (
                  <div className="space-y-6">
                    {/* Template Overview */}
                    <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">Template Overview</h3>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                          <PresentationChartBarIcon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-gray-900">{templateStructure.slideCount}</div>
                          <div className="text-sm text-gray-600">Slides</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                          <ArrowsPointingOutIcon className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-gray-900">{templateStructure.placeholders.length}</div>
                          <div className="text-sm text-gray-600">Placeholders</div>
                        </div>
                        <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                          <CheckCircleIcon className="w-8 h-8 text-green-600 mx-auto mb-2" />
                          <div className="text-2xl font-bold text-gray-900">Ready</div>
                          <div className="text-sm text-gray-600">Status</div>
                        </div>
                      </div>
                    </div>

                    {/* Placeholder Details */}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">Available Placeholders</h3>
                      <div className="space-y-3">
                        {templateStructure.placeholders.map((placeholder) => {
                          const iconMap = {
                            text: DocumentTextIcon,
                            image: PhotoIcon,
                            chart: ChartBarIcon,
                            table: TableCellsIcon
                          }
                          const PlaceholderIcon = iconMap[placeholder.type]
                          
                          return (
                            <div key={placeholder.id} className="flex items-center p-4 bg-white border border-gray-200 rounded-lg">
                              <PlaceholderIcon className={clsx(
                                'w-6 h-6 mr-3',
                                placeholder.type === 'text' && 'text-blue-600',
                                placeholder.type === 'image' && 'text-green-600',
                                placeholder.type === 'chart' && 'text-purple-600',
                                placeholder.type === 'table' && 'text-orange-600'
                              )} />
                              <div className="flex-1">
                                <h4 className="font-medium text-gray-900">{placeholder.name}</h4>
                                <p className="text-sm text-gray-600">
                                  Slide {placeholder.slideIndex + 1} • {placeholder.type.charAt(0).toUpperCase() + placeholder.type.slice(1)} placeholder
                                </p>
                              </div>
                              <span className={clsx(
                                'px-2 py-1 text-xs font-medium rounded',
                                placeholder.type === 'text' && 'bg-blue-100 text-blue-700',
                                placeholder.type === 'image' && 'bg-green-100 text-green-700',
                                placeholder.type === 'chart' && 'bg-purple-100 text-purple-700',
                                placeholder.type === 'table' && 'bg-orange-100 text-orange-700'
                              )}>
                                {placeholder.type}
                              </span>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-600">Analyzing template structure...</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 2: Data Upload */}
            {currentStep === 2 && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Upload Data Files</h2>
                  <p className="text-lg text-gray-600">Upload Excel or CSV files containing your data</p>
                </div>

                {errors.data && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                      <p className="text-sm font-medium text-red-800">{errors.data}</p>
                    </div>
                  </div>
                )}

                {/* Data Upload Zone */}
                <div className="max-w-4xl mx-auto">
                  <div className={clsx(
                    'border-2 border-dashed rounded-xl p-12 text-center transition-all duration-200',
                    'border-blue-300 bg-blue-50/30 hover:bg-blue-50/50',
                    'group cursor-pointer'
                  )}
                    onClick={() => document.getElementById('data-upload')?.click()}
                  >
                    <input
                      id="data-upload"
                      type="file"
                      accept=".csv,.xlsx,.xls"
                      multiple
                      onChange={(e) => e.target.files && handleDataUpload(Array.from(e.target.files))}
                      className="hidden"
                    />
                    
                    <DocumentTextIcon className="w-16 h-16 text-blue-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Click to upload or drag and drop</h3>
                    <p className="text-gray-600 mb-4">CSV or Excel files (.csv, .xlsx, .xls)</p>
                    <div className="text-sm text-gray-500">
                      Support for multiple files • Maximum file size: 10MB each
                    </div>
                  </div>

                  {/* Sample Data Options */}
                  <div className="mt-6 p-4 bg-green-50 rounded-lg">
                    <h4 className="font-medium text-green-900 mb-2">Or try sample data:</h4>
                    <div className="flex space-x-3">
                      <button className="text-sm text-green-600 hover:text-green-700 bg-white px-3 py-1 rounded border border-green-200">
                        Sales Data Sample
                      </button>
                      <button className="text-sm text-green-600 hover:text-green-700 bg-white px-3 py-1 rounded border border-green-200">
                        Marketing Metrics
                      </button>
                    </div>
                  </div>
                </div>

                {/* Uploaded Files Display */}
                {dataFiles.length > 0 && (
                  <div className="max-w-4xl mx-auto mt-8">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Uploaded Data Files</h3>
                    <div className="space-y-3">
                      {dataFiles.map((file) => (
                        <div key={file.id} className="flex items-center p-4 bg-white border border-gray-200 rounded-lg">
                          <DocumentTextIcon className="w-8 h-8 text-blue-600 mr-3" />
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{file.name}</h4>
                            <p className="text-sm text-gray-600">
                              {(file.size / (1024 * 1024)).toFixed(1)} MB •
                              {file.columns?.length || 0} columns •
                              {file.rowCount || 0} rows
                            </p>
                            <div className="flex space-x-2 mt-1">
                              {file.columns?.slice(0, 4).map((col, idx) => (
                                <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                                  {col}
                                </span>
                              ))}
                              {file.columns && file.columns.length > 4 && (
                                <span className="text-xs text-gray-500">+{file.columns.length - 4} more</span>
                              )}
                            </div>
                          </div>
                          <button
                            onClick={() => handleDataFileRemove(file.id)}
                            className="text-gray-400 hover:text-red-600 ml-3"
                          >
                            <XMarkIcon className="w-5 h-5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Data Mapping */}
            {currentStep === 3 && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Map Data to Placeholders</h2>
                  <p className="text-lg text-gray-600">Connect your data columns to PowerPoint placeholders</p>
                </div>

                {errors.mapping && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                      <p className="text-sm font-medium text-red-800">{errors.mapping}</p>
                    </div>
                  </div>
                )}

                {templateStructure && dataFiles.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Available Placeholders */}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">Template Placeholders</h3>
                      <div className="space-y-3">
                        {templateStructure.placeholders.map((placeholder) => {
                          const iconMap = {
                            text: DocumentTextIcon,
                            image: PhotoIcon,
                            chart: ChartBarIcon,
                            table: TableCellsIcon
                          }
                          const PlaceholderIcon = iconMap[placeholder.type]
                          const isMapping = dataMapping[placeholder.id]
                          
                          return (
                            <div key={placeholder.id} className={clsx(
                              'p-4 border-2 rounded-lg transition-all',
                              isMapping ? 'border-green-300 bg-green-50' : 'border-gray-200 bg-white'
                            )}>
                              <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                  <PlaceholderIcon className={clsx(
                                    'w-6 h-6 mr-3',
                                    placeholder.type === 'text' && 'text-blue-600',
                                    placeholder.type === 'image' && 'text-green-600',
                                    placeholder.type === 'chart' && 'text-purple-600',
                                    placeholder.type === 'table' && 'text-orange-600'
                                  )} />
                                  <div>
                                    <h4 className="font-medium text-gray-900">{placeholder.name}</h4>
                                    <p className="text-sm text-gray-600">
                                      Slide {placeholder.slideIndex + 1} • {placeholder.type}
                                    </p>
                                  </div>
                                </div>
                                {isMapping && (
                                  <button
                                    onClick={() => removeMapping(placeholder.id)}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <XMarkIcon className="w-5 h-5" />
                                  </button>
                                )}
                              </div>
                              
                              {isMapping && (
                                <div className="mt-3 p-3 bg-white rounded border">
                                  <p className="text-sm font-medium text-green-800">
                                    Mapped to: {dataFiles.find(f => f.id === isMapping.dataFile)?.name} → {isMapping.column}
                                  </p>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    {/* Data Mapping Interface */}
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900 mb-4">Available Data</h3>
                      <div className="space-y-4">
                        {dataFiles.map((dataFile) => (
                          <div key={dataFile.id} className="bg-white border border-gray-200 rounded-lg p-4">
                            <h4 className="font-medium text-gray-900 mb-3">{dataFile.name}</h4>
                            <div className="grid grid-cols-2 gap-2">
                              {dataFile.columns?.map((column) => (
                                <button
                                  key={column}
                                  className="text-left p-2 text-sm border border-gray-200 rounded hover:bg-blue-50 hover:border-blue-300 transition-colors"
                                  onClick={() => {
                                    // For demo, auto-map to first available placeholder
                                    const availablePlaceholder = templateStructure.placeholders.find(
                                      p => !dataMapping[p.id]
                                    )
                                    if (availablePlaceholder) {
                                      updateMapping(availablePlaceholder.id, dataFile.id, column)
                                    }
                                  }}
                                >
                                  <div className="font-medium text-gray-900">{column}</div>
                                  <div className="text-gray-500">Click to map</div>
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Mapping Summary */}
                      {Object.keys(dataMapping).length > 0 && (
                        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                          <h4 className="font-medium text-green-900 mb-2">Mapping Summary</h4>
                          <p className="text-sm text-green-700">
                            {Object.keys(dataMapping).length} placeholders mapped to data columns
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <ArrowsPointingOutIcon className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <p>Upload template and data files to begin mapping</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 4: Generate Settings */}
            {currentStep === 4 && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Configure Generation</h2>
                  <p className="text-lg text-gray-600">Review settings and start presentation generation</p>
                </div>

                {errors.title && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                      <p className="text-sm font-medium text-red-800">{errors.title}</p>
                    </div>
                  </div>
                )}

                {/* Presentation Configuration */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Basic Settings */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Presentation Details</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Presentation Title *
                        </label>
                        <input
                          type="text"
                          value={formData.title}
                          onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Enter presentation title"
                          className={clsx(
                            'w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500',
                            errors.title ? 'border-red-300' : 'border-gray-300'
                          )}
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Description (Optional)
                        </label>
                        <textarea
                          value={formData.description}
                          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                          placeholder="Brief description of your presentation"
                          rows={3}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Output Format
                        </label>
                        <select
                          value={formData.settings.outputFormat}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            settings: { ...prev.settings, outputFormat: e.target.value }
                          }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        >
                          <option value="pptx">PowerPoint (.pptx)</option>
                          <option value="pdf">PDF Document</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Advanced Options */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-4">Generation Options</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div>
                          <h4 className="font-medium text-gray-900">Generate Images</h4>
                          <p className="text-sm text-gray-600">Create relevant images for placeholders</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.settings.generateImages}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              settings: { ...prev.settings, generateImages: e.target.checked }
                            }))}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>

                      <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div>
                          <h4 className="font-medium text-gray-900">Generate Charts</h4>
                          <p className="text-sm text-gray-600">Create data visualizations from your data</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            checked={formData.settings.generateCharts}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              settings: { ...prev.settings, generateCharts: e.target.checked }
                            }))}
                            className="sr-only peer"
                          />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                        </label>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Presentation Tone
                        </label>
                        <select
                          value={formData.settings.tone}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            settings: { ...prev.settings, tone: e.target.value as 'professional' | 'casual' | 'creative' }
                          }))}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                        >
                          <option value="professional">Professional</option>
                          <option value="casual">Casual</option>
                          <option value="creative">Creative</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Generation Summary */}
                <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">Generation Summary</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                      <PresentationChartBarIcon className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-lg font-semibold text-gray-900">{templateStructure?.slideCount || 0}</div>
                      <div className="text-sm text-gray-600">Template Slides</div>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                      <DocumentTextIcon className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                      <div className="text-lg font-semibold text-gray-900">{dataFiles.length}</div>
                      <div className="text-sm text-gray-600">Data Files</div>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                      <ArrowsPointingOutIcon className="w-8 h-8 text-green-600 mx-auto mb-2" />
                      <div className="text-lg font-semibold text-gray-900">{Object.keys(dataMapping).length}</div>
                      <div className="text-sm text-gray-600">Mapped Fields</div>
                    </div>
                    <div className="text-center p-4 bg-white rounded-lg shadow-sm">
                      <RocketLaunchIcon className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                      <div className="text-lg font-semibold text-gray-900">Ready</div>
                      <div className="text-sm text-gray-600">Status</div>
                    </div>
                  </div>
                </div>

                {/* Generate Button */}
                <div className="text-center">
                  <button
                    onClick={handleGenerate}
                    disabled={!canProceedToNext()}
                    className={clsx(
                      'px-12 py-4 rounded-xl font-semibold text-lg transition-all duration-200 flex items-center mx-auto',
                      canProceedToNext()
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 shadow-lg hover:shadow-xl transform hover:scale-105'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    )}
                  >
                    <PlayIcon className="w-6 h-6 mr-2" />
                    Generate Presentation
                  </button>
                </div>
              </div>
            )}

            {/* Step 5: Progress Tracking */}
            {currentStep === 5 && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Generating Presentation</h2>
                  <p className="text-lg text-gray-600">
                    {generationComplete ? 'Your presentation is ready!' : 'Please wait while we create your presentation'}
                  </p>
                </div>

                {!generationComplete ? (
                  <div className="max-w-2xl mx-auto">
                    {/* Progress Bar */}
                    <div className="bg-gray-200 rounded-full h-3 mb-6">
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${generationProgress}%` }}
                      />
                    </div>
                    
                    {/* Progress Percentage */}
                    <div className="text-center mb-6">
                      <div className="text-3xl font-bold text-gray-900 mb-2">{Math.round(generationProgress)}%</div>
                      <div className="text-gray-600">{generationStep}</div>
                    </div>

                    {/* Generation Steps */}
                    <div className="space-y-3">
                      {[
                        'Analyzing template structure...',
                        'Processing data files...',
                        'Mapping data to placeholders...',
                        'Generating slide content...',
                        'Creating charts and visualizations...',
                        'Finalizing presentation...'
                      ].map((step, index) => {
                        const isComplete = generationProgress > (index + 1) / 6 * 100
                        const isCurrent = step === generationStep
                        
                        return (
                          <div key={index} className={clsx(
                            'flex items-center p-3 rounded-lg',
                            isComplete ? 'bg-green-50 text-green-800' : isCurrent ? 'bg-blue-50 text-blue-800' : 'bg-gray-50 text-gray-600'
                          )}>
                            {isComplete ? (
                              <CheckCircleIcon className="w-5 h-5 text-green-600 mr-3" />
                            ) : isCurrent ? (
                              <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mr-3" />
                            ) : (
                              <div className="w-5 h-5 bg-gray-300 rounded-full mr-3" />
                            )}
                            <span className={clsx('font-medium', isCurrent && 'text-blue-900')}>{step}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ) : (
                  // Generation Complete
                  <div className="max-w-2xl mx-auto text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                      <CheckCircleIcon className="w-12 h-12 text-green-600" />
                    </div>
                    
                    <h3 className="text-2xl font-semibold text-gray-900 mb-4">Presentation Generated Successfully!</h3>
                    <p className="text-gray-600 mb-8">
                      Your presentation has been created with all data mapped to the template placeholders.
                    </p>
                    
                    <div className="flex justify-center space-x-4">
                      <button 
                        onClick={() => navigate('/dashboard')}
                        className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors flex items-center"
                      >
                        <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                        Download
                      </button>
                      <button 
                        onClick={() => navigate('/dashboard')}
                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 transition-all flex items-center"
                      >
                        View Presentation
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Navigation */}
          <div className="bg-gray-50 px-8 py-6 border-t border-gray-100">
            <div className="flex items-center justify-between">
              <button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                className={clsx(
                  'flex items-center px-6 py-3 rounded-lg font-medium transition-all duration-200',
                  currentStep === 0
                    ? 'opacity-50 cursor-not-allowed bg-gray-200 text-gray-400'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 shadow-sm'
                )}
              >
                <ChevronLeftIcon className="w-5 h-5 mr-2" />
                Previous
              </button>

              {currentStep < 4 && (
                <button
                  onClick={handleNext}
                  disabled={!canProceedToNext()}
                  className={clsx(
                    'flex items-center px-8 py-3 rounded-lg font-medium transition-all duration-200',
                    canProceedToNext()
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 shadow-lg'
                      : 'opacity-50 cursor-not-allowed bg-gray-300 text-gray-500'
                  )}
                >
                  Next Step
                  <ChevronLeftIcon className="w-5 h-5 ml-2 rotate-180" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreatePresentation