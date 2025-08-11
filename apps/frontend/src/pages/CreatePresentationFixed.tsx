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

const CreatePresentationFixed: React.FC = () => {
  const navigate = useNavigate()
  
  // Current step state (0-5)
  const [currentStep, setCurrentStep] = useState(0)
  
  // Upload states
  const [templateFile, setTemplateFile] = useState<File | null>(null)
  const [templateStructure, setTemplateStructure] = useState<TemplateStructure | null>(null)
  const [dataFiles, setDataFiles] = useState<DataFile[]>([])
  const [dataMapping, setDataMapping] = useState<DataMapping>({})
  
  // Generation state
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
      tone: 'professional' as 'professional' | 'casual' | 'creative'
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
        setErrors({}) // Clear previous errors
        
        // Mock template analysis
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
          setCurrentStep(1) // Auto-advance to review step
        }, 1000)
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

  // Navigation handlers
  const handleNext = useCallback(() => {
    // Simple validation without state updates during render
    let canProceed = true
    const newErrors: Record<string, string> = {}

    if (currentStep === 0 && !templateFile) {
      newErrors.template = 'Please upload a PowerPoint template to continue'
      canProceed = false
    } else if (currentStep === 1 && !templateStructure) {
      newErrors.review = 'Template is still being processed'
      canProceed = false
    } else if (currentStep === 2 && dataFiles.length === 0) {
      newErrors.data = 'Please upload at least one data file to continue'
      canProceed = false
    } else if (currentStep === 3 && Object.keys(dataMapping).length === 0) {
      newErrors.mapping = 'Please map at least one data field to continue'
      canProceed = false
    } else if (currentStep === 4 && !formData.title.trim()) {
      newErrors.title = 'Please enter a presentation title'
      canProceed = false
    }

    if (canProceed) {
      setErrors({})
      setCurrentStep(prev => Math.min(prev + 1, steps.length - 1))
    } else {
      setErrors(newErrors)
    }
  }, [currentStep, templateFile, templateStructure, dataFiles, dataMapping, formData.title])

  const handlePrevious = useCallback(() => {
    setCurrentStep(prev => Math.max(prev - 1, 0))
  }, [])

  const goToStep = useCallback((stepIndex: number) => {
    if (stepIndex <= currentStep) {
      setCurrentStep(stepIndex)
    }
  }, [currentStep])

  // Mock generation process
  const handleGenerate = useCallback(() => {
    setCurrentStep(5) // Move to progress step
    setGenerationProgress(0)
    setGenerationStep('Initializing...')
    
    // Mock progress updates
    const progressSteps = [
      'Analyzing template structure...',
      'Processing data files...',
      'Mapping data to placeholders...',
      'Generating charts and visuals...',
      'Finalizing presentation...'
    ]
    
    progressSteps.forEach((step, index) => {
      setTimeout(() => {
        setGenerationStep(step)
        setGenerationProgress(((index + 1) / progressSteps.length) * 100)
        
        if (index === progressSteps.length - 1) {
          setTimeout(() => {
            setGenerationComplete(true)
            setGenerationStep('Presentation generated successfully!')
          }, 500)
        }
      }, (index + 1) * 1000)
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
                  onClick={() => goToStep(index)}
                  disabled={index > currentStep}
                  className={clsx(
                    'relative flex flex-col items-center group transition-all duration-200',
                    index <= currentStep ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                  )}
                >
                  {/* Step Circle */}
                  <div className={clsx(
                    'w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-200 relative z-10',
                    isCompleted ? 'bg-gradient-to-r from-blue-500 to-purple-500 border-transparent text-white' :
                    isCurrent ? 'bg-white border-blue-500 text-blue-600 shadow-lg' :
                    'bg-white border-gray-300 text-gray-400'
                  )}>
                    {isCompleted ? (
                      <CheckCircleIcon className="w-6 h-6" />
                    ) : (
                      <StepIcon className="w-6 h-6" />
                    )}
                  </div>
                  
                  {/* Step Label */}
                  <div className="text-center mt-2 min-w-0">
                    <div className={clsx(
                      'text-sm font-medium transition-colors duration-200',
                      isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-500'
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
        {/* Step 1: Template Upload */}
        {currentStep === 0 && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Upload Master Template</h2>
                <p className="text-gray-600">
                  Upload your master PowerPoint (.pptx) template. The system will attempt to extract
                  placeholders like <code className="bg-gray-100 px-2 py-1 rounded">{'{{PlaceholderName}}'}</code>.
                </p>
              </div>

              <div 
                className="border-2 border-dashed border-purple-300 rounded-xl p-12 text-center hover:border-purple-400 hover:bg-purple-50/30 transition-all duration-200 cursor-pointer"
                onClick={() => document.getElementById('template-upload')?.click()}
              >
                <ArrowUpTrayIcon className="w-16 h-16 text-purple-500 mx-auto mb-4" />
                <p className="text-xl font-semibold text-gray-900 mb-2">
                  Click to upload or drag and drop
                </p>
                <p className="text-gray-500 mb-4">
                  Accepts .pptx files<br />
                  <span className="text-sm">Accepted types: .pptx,.application/vnd.openxmlformats-officedocument.presentationml.presentation</span>
                </p>
                
                <input
                  id="template-upload"
                  type="file"
                  accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                  onChange={(e) => e.target.files && handleTemplateUpload(Array.from(e.target.files))}
                  className="hidden"
                />
                
                {templateFile && (
                  <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center justify-center">
                      <CheckCircleIcon className="w-8 h-8 text-green-600" />
                      <div className="ml-3">
                        <p className="font-medium text-green-800">{templateFile.name}</p>
                        <p className="text-sm text-green-600">
                          {(templateFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation()
                          setTemplateFile(null)
                          setTemplateStructure(null)
                          setCurrentStep(0)
                        }}
                        className="ml-auto p-1 text-green-600 hover:text-red-600 transition-colors"
                      >
                        <XMarkIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {errors.template && (
                <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center space-x-2">
                    <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                    <p className="text-sm font-medium text-red-800">{errors.template}</p>
                  </div>
                </div>
              )}
              
              <div className="flex justify-end mt-8">
                <button
                  onClick={handleNext}
                  disabled={!templateFile}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next: Review Placeholders →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Add other steps here as needed - keeping it simple for now */}
        {currentStep > 0 && (
          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Step {currentStep + 1}: {steps[currentStep].name}
              </h2>
              <p className="text-gray-600 mb-8">{steps[currentStep].description}</p>
              
              <div className="flex justify-between">
                <button
                  onClick={handlePrevious}
                  className="btn-secondary"
                >
                  ← Previous
                </button>
                <button
                  onClick={currentStep === 4 ? handleGenerate : handleNext}
                  className="btn-primary"
                >
                  {currentStep === 4 ? 'Generate Presentation' : 'Next →'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CreatePresentationFixed