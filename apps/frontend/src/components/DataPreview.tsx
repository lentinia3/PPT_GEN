import React, { useState } from 'react'
import { 
  DocumentTextIcon,
  EyeIcon,
  EyeSlashIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ClipboardDocumentListIcon,
  DocumentIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'
import type { UploadedFile } from '../types'

interface DataPreviewProps {
  sourceType: 'upload' | 'text' | 'url' | 'chat'
  sourceData?: any
  uploadedFiles?: UploadedFile[]
  className?: string
  showValidation?: boolean
  onDataChange?: (data: any) => void
}

interface DataStats {
  wordCount: number
  charCount: number
  estimatedSlides: number
  language?: string
  readingTime: number
}

const DataPreview: React.FC<DataPreviewProps> = ({
  sourceType,
  sourceData,
  uploadedFiles = [],
  className = '',
  showValidation = true,
  onDataChange
}) => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [activeTab, setActiveTab] = useState(0)

  const calculateStats = (text: string): DataStats => {
    const words = text.trim() ? text.trim().split(/\s+/).length : 0
    const chars = text.length
    const estimatedSlides = Math.max(1, Math.ceil(words / 150)) // ~150 words per slide
    const readingTime = Math.max(1, Math.ceil(words / 200)) // ~200 words per minute

    return {
      wordCount: words,
      charCount: chars,
      estimatedSlides,
      readingTime
    }
  }

  const getAllText = (): string => {
    switch (sourceType) {
      case 'text':
        return sourceData?.text || ''
      case 'url':
        return sourceData?.extractedText || sourceData?.url || ''
      case 'upload':
        return uploadedFiles
          .map(file => file.extractedText)
          .filter(Boolean)
          .join('\n\n') || ''
      case 'chat':
        return sourceData?.description || sourceData?.content || ''
      default:
        return ''
    }
  }

  const getValidationStatus = () => {
    const text = getAllText()
    const stats = calculateStats(text)

    if (!text.trim()) {
      return {
        status: 'error',
        message: 'No content provided',
        icon: ExclamationTriangleIcon
      }
    }

    if (stats.wordCount < 50) {
      return {
        status: 'warning',
        message: 'Content might be too short for a meaningful presentation',
        icon: ExclamationTriangleIcon
      }
    }

    if (stats.wordCount > 5000) {
      return {
        status: 'warning',
        message: 'Content is quite long and may need to be condensed',
        icon: InformationCircleIcon
      }
    }

    return {
      status: 'success',
      message: 'Content looks good for presentation generation',
      icon: CheckCircleIcon
    }
  }

  const truncateText = (text: string, maxLength: number = 500) => {
    if (text.length <= maxLength) return text
    return text.substring(0, maxLength) + '...'
  }

  const renderFilePreview = (file: UploadedFile, index: number) => (
    <div key={file.id} className="border border-gray-200 rounded-lg p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <DocumentIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-900">{file.name}</h4>
            <p className="text-xs text-gray-500">
              {(file.size / 1024).toFixed(1)} KB • {file.type}
            </p>
          </div>
        </div>
        <div className={clsx(
          'px-2 py-1 rounded-full text-xs font-medium',
          {
            'bg-green-100 text-green-800': file.status === 'completed',
            'bg-yellow-100 text-yellow-800': file.status === 'processing',
            'bg-red-100 text-red-800': file.status === 'error'
          }
        )}>
          {file.status}
        </div>
      </div>

      {file.extractedText && (
        <div className="text-sm text-gray-600 bg-gray-50 rounded p-3">
          <p className="font-medium mb-2">Extracted Content:</p>
          <p className="whitespace-pre-wrap">
            {truncateText(file.extractedText, 300)}
          </p>
          {file.extractedText.length > 300 && (
            <button
              onClick={() => setActiveTab(index)}
              className="text-blue-600 hover:text-blue-700 text-xs mt-2"
            >
              View full content
            </button>
          )}
        </div>
      )}

      {file.metadata && (
        <div className="text-xs text-gray-500 space-y-1">
          {file.metadata.pageCount && (
            <p>Pages: {file.metadata.pageCount}</p>
          )}
          {file.metadata.wordCount && (
            <p>Words: {file.metadata.wordCount.toLocaleString()}</p>
          )}
        </div>
      )}
    </div>
  )

  const text = getAllText()
  const stats = calculateStats(text)
  const validation = showValidation ? getValidationStatus() : null

  if (!text && uploadedFiles.length === 0) {
    return (
      <div className={clsx('bg-gray-50 border border-gray-200 rounded-lg p-8', className)}>
        <div className="text-center text-gray-500">
          <ClipboardDocumentListIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm">No content to preview yet</p>
          <p className="text-xs mt-1">Add content to see a preview and statistics</p>
        </div>
      </div>
    )
  }

  return (
    <div className={clsx('bg-white border border-gray-200 rounded-lg', className)}>
      {/* Header */}
      <div className="px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <DocumentTextIcon className="w-5 h-5 text-gray-600" />
            <div>
              <h3 className="text-sm font-medium text-gray-900">Content Preview</h3>
              <p className="text-xs text-gray-500">
                {sourceType === 'upload' ? `${uploadedFiles.length} file(s)` : `${sourceType} content`}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center space-x-1 text-sm text-gray-600 hover:text-gray-900"
          >
            {isExpanded ? (
              <>
                <EyeSlashIcon className="w-4 h-4" />
                <span>Collapse</span>
                <ChevronUpIcon className="w-4 h-4" />
              </>
            ) : (
              <>
                <EyeIcon className="w-4 h-4" />
                <span>Expand</span>
                <ChevronDownIcon className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-lg font-semibold text-gray-900">{stats.wordCount}</p>
            <p className="text-xs text-gray-600">Words</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900">{stats.estimatedSlides}</p>
            <p className="text-xs text-gray-600">Est. Slides</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900">{stats.readingTime}</p>
            <p className="text-xs text-gray-600">Min Read</p>
          </div>
          <div>
            <p className="text-lg font-semibold text-gray-900">{(stats.charCount / 1000).toFixed(1)}K</p>
            <p className="text-xs text-gray-600">Characters</p>
          </div>
        </div>
      </div>

      {/* Validation Status */}
      {validation && (
        <div className={clsx(
          'px-4 py-3 border-b border-gray-200',
          {
            'bg-green-50': validation.status === 'success',
            'bg-yellow-50': validation.status === 'warning',
            'bg-red-50': validation.status === 'error'
          }
        )}>
          <div className="flex items-center space-x-2">
            <validation.icon className={clsx(
              'w-4 h-4',
              {
                'text-green-600': validation.status === 'success',
                'text-yellow-600': validation.status === 'warning',
                'text-red-600': validation.status === 'error'
              }
            )} />
            <p className={clsx(
              'text-sm font-medium',
              {
                'text-green-800': validation.status === 'success',
                'text-yellow-800': validation.status === 'warning',
                'text-red-800': validation.status === 'error'
              }
            )}>
              {validation.message}
            </p>
          </div>
        </div>
      )}

      {/* Content Preview */}
      {isExpanded && (
        <div className="px-4 py-4 max-h-96 overflow-y-auto">
          {sourceType === 'upload' && uploadedFiles.length > 0 ? (
            <div className="space-y-4">
              {/* Tab Navigation for multiple files */}
              {uploadedFiles.length > 1 && (
                <div className="flex space-x-1 border-b border-gray-200">
                  {uploadedFiles.map((file, index) => (
                    <button
                      key={file.id}
                      onClick={() => setActiveTab(index)}
                      className={clsx(
                        'px-3 py-2 text-sm font-medium border-b-2 transition-colors',
                        activeTab === index
                          ? 'border-blue-500 text-blue-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700'
                      )}
                    >
                      {file.name.length > 20 ? file.name.substring(0, 20) + '...' : file.name}
                    </button>
                  ))}
                </div>
              )}

              {/* File Content */}
              {uploadedFiles.length === 1 ? (
                renderFilePreview(uploadedFiles[0], 0)
              ) : (
                uploadedFiles[activeTab] && renderFilePreview(uploadedFiles[activeTab], activeTab)
              )}
            </div>
          ) : (
            <div className="prose prose-sm max-w-none">
              <div className="bg-gray-50 rounded-lg p-4">
                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-mono">
                  {text || 'No content available'}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick Actions */}
      {isExpanded && text && onDataChange && (
        <div className="px-4 py-3 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Quick Actions:</span>
            <div className="flex space-x-2">
              {stats.wordCount > 2000 && (
                <button
                  onClick={() => {
                    // Suggest condensing content
                    const condensed = text.substring(0, Math.floor(text.length * 0.6))
                    onDataChange({ ...sourceData, text: condensed })
                  }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Suggest Condensing
                </button>
              )}
              {stats.wordCount < 100 && (
                <button
                  onClick={() => {
                    // Suggest expanding content
                    console.log('Suggest expanding content')
                  }}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Suggest Expanding
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataPreview