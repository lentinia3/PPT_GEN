import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { 
  CloudArrowUpIcon,
  DocumentTextIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'
import type { UploadedFile, FileValidation } from '../types'

interface FileUploadProps {
  onFilesUpload: (files: File[]) => void
  onFileRemove: (fileId: string) => void
  uploadedFiles: UploadedFile[]
  isUploading: boolean
  maxFiles?: number
  validation?: FileValidation
  disabled?: boolean
  className?: string
}

const defaultValidation: FileValidation = {
  maxSize: 10 * 1024 * 1024, // 10MB
  allowedTypes: [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain',
    'text/markdown',
  ],
  maxFiles: 5,
}

const fileTypeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  'application/pdf': DocumentTextIcon,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': DocumentTextIcon,
  'application/msword': DocumentTextIcon,
  'application/vnd.openxmlformats-officedocument.presentationml.presentation': DocumentTextIcon,
  'text/plain': DocumentTextIcon,
  'text/markdown': DocumentTextIcon,
}

const getFileTypeLabel = (mimeType: string): string => {
  const labels: Record<string, string> = {
    'application/pdf': 'PDF',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'Word',
    'application/msword': 'Word',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation': 'PowerPoint',
    'text/plain': 'Text',
    'text/markdown': 'Markdown',
  }
  return labels[mimeType] || 'File'
}

const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

const FileUpload: React.FC<FileUploadProps> = ({
  onFilesUpload,
  onFileRemove,
  uploadedFiles,
  isUploading,
  maxFiles = 5,
  validation = defaultValidation,
  disabled = false,
  className,
}) => {
  const [dragActive, setDragActive] = useState(false)
  const [errors, setErrors] = useState<string[]>([])

  const validateFiles = useCallback((files: File[]): { validFiles: File[]; errors: string[] } => {
    const validFiles: File[] = []
    const fileErrors: string[] = []

    // Check if adding files would exceed max limit
    const totalFiles = uploadedFiles.length + files.length
    if (totalFiles > validation.maxFiles) {
      fileErrors.push(`Maximum ${validation.maxFiles} files allowed. Currently have ${uploadedFiles.length} files.`)
      return { validFiles, errors: fileErrors }
    }

    files.forEach((file) => {
      // Check file size
      if (file.size > validation.maxSize) {
        fileErrors.push(`${file.name} is too large (${formatFileSize(file.size)}). Max size: ${formatFileSize(validation.maxSize)}`)
        return
      }

      // Check file type
      if (!validation.allowedTypes.includes(file.type)) {
        const allowedExtensions = validation.allowedTypes
          .map(type => {
            const ext = type.split('/')[1]
            return ext === 'vnd.openxmlformats-officedocument.wordprocessingml.document' ? 'docx' :
                   ext === 'vnd.openxmlformats-officedocument.presentationml.presentation' ? 'pptx' :
                   ext === 'msword' ? 'doc' : ext
          })
          .join(', ')
        fileErrors.push(`${file.name} is not a supported file type. Allowed: ${allowedExtensions}`)
        return
      }

      // Check for duplicates
      const isDuplicate = uploadedFiles.some(uploaded => 
        uploaded.name === file.name && uploaded.size === file.size
      )
      if (isDuplicate) {
        fileErrors.push(`${file.name} has already been uploaded`)
        return
      }

      validFiles.push(file)
    })

    return { validFiles, errors: fileErrors }
  }, [uploadedFiles, validation])

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: any[]) => {
    setErrors([])
    
    // Handle rejected files
    const rejectionErrors = rejectedFiles.map(rejection => 
      rejection.errors.map((error: any) => `${rejection.file.name}: ${error.message}`).join(', ')
    )

    // Validate accepted files
    const { validFiles, errors: validationErrors } = validateFiles(acceptedFiles)
    
    const allErrors = [...rejectionErrors, ...validationErrors]
    if (allErrors.length > 0) {
      setErrors(allErrors)
    }

    if (validFiles.length > 0) {
      onFilesUpload(validFiles)
    }
  }, [validateFiles, onFilesUpload])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    disabled: disabled || isUploading,
    multiple: true,
    maxFiles,
    maxSize: validation.maxSize,
    accept: validation.allowedTypes.reduce((acc, type) => ({ ...acc, [type]: [] }), {}),
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  })

  const removeFile = (fileId: string) => {
    onFileRemove(fileId)
    setErrors([])
  }

  return (
    <div className={clsx('w-full', className)}>
      {/* Upload Area */}
      <div
        {...getRootProps()}
        className={clsx(
          'relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200',
          {
            'border-blue-300 bg-blue-50': isDragActive || dragActive,
            'border-gray-300 bg-gray-50 hover:border-gray-400 hover:bg-gray-100': !isDragActive && !disabled,
            'border-gray-200 bg-gray-100 cursor-not-allowed opacity-50': disabled,
            'border-red-300 bg-red-50': errors.length > 0,
          }
        )}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center space-y-4">
          <div className={clsx(
            'w-12 h-12 rounded-full flex items-center justify-center',
            isDragActive ? 'bg-blue-100' : 'bg-gray-200'
          )}>
            {isUploading ? (
              <ArrowPathIcon className="w-6 h-6 text-gray-500 animate-spin" />
            ) : (
              <CloudArrowUpIcon className={clsx(
                'w-6 h-6',
                isDragActive ? 'text-blue-600' : 'text-gray-500'
              )} />
            )}
          </div>
          
          <div>
            <p className="text-lg font-medium text-gray-900 mb-1">
              {isDragActive ? 'Drop files here' : 'Upload files'}
            </p>
            <p className="text-sm text-gray-600">
              {isDragActive 
                ? 'Release to upload your files' 
                : 'Drag and drop files here, or click to browse'
              }
            </p>
          </div>
          
          <div className="text-xs text-gray-500 space-y-1">
            <p>Supported formats: PDF, Word, PowerPoint, Text, Markdown</p>
            <p>Max file size: {formatFileSize(validation.maxSize)} • Max files: {validation.maxFiles}</p>
          </div>
        </div>
      </div>

      {/* Errors */}
      {errors.length > 0 && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-start space-x-3">
            <ExclamationTriangleIcon className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-medium text-red-800 mb-2">Upload errors:</h4>
              <ul className="text-sm text-red-700 space-y-1">
                {errors.map((error, index) => (
                  <li key={index} className="flex items-start space-x-1">
                    <span className="w-1 h-1 bg-red-500 rounded-full flex-shrink-0 mt-2"></span>
                    <span>{error}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Uploaded Files */}
      {uploadedFiles.length > 0 && (
        <div className="mt-6 space-y-3">
          <h4 className="text-sm font-medium text-gray-900">
            Uploaded Files ({uploadedFiles.length}/{validation.maxFiles})
          </h4>
          
          <div className="space-y-2">
            {uploadedFiles.map((file) => {
              const IconComponent = fileTypeIcons[file.type] || DocumentTextIcon
              const isProcessing = file.status === 'processing' || file.status === 'uploading'
              const hasError = file.status === 'error'
              const isCompleted = file.status === 'completed'
              
              return (
                <div
                  key={file.id}
                  className={clsx(
                    'flex items-center space-x-3 p-3 rounded-lg border',
                    {
                      'bg-white border-gray-200': isCompleted,
                      'bg-yellow-50 border-yellow-200': isProcessing,
                      'bg-red-50 border-red-200': hasError,
                    }
                  )}
                >
                  <div className={clsx(
                    'w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0',
                    {
                      'bg-gray-100': isCompleted,
                      'bg-yellow-100': isProcessing,
                      'bg-red-100': hasError,
                    }
                  )}>
                    {isProcessing ? (
                      <ArrowPathIcon className="w-5 h-5 text-yellow-600 animate-spin" />
                    ) : hasError ? (
                      <ExclamationTriangleIcon className="w-5 h-5 text-red-600" />
                    ) : (
                      <IconComponent className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {file.name}
                      </p>
                      <div className="flex items-center space-x-2 flex-shrink-0">
                        {isCompleted && (
                          <CheckCircleIcon className="w-4 h-4 text-green-500" />
                        )}
                        <span className={clsx(
                          'text-xs px-2 py-1 rounded-full font-medium',
                          {
                            'bg-gray-100 text-gray-700': isCompleted,
                            'bg-yellow-100 text-yellow-700': isProcessing,
                            'bg-red-100 text-red-700': hasError,
                          }
                        )}>
                          {getFileTypeLabel(file.type)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-gray-500">
                        {formatFileSize(file.size)}
                        {file.metadata?.pageCount && ` • ${file.metadata.pageCount} pages`}
                        {file.metadata?.wordCount && ` • ${file.metadata.wordCount.toLocaleString()} words`}
                      </p>
                      
                      {isProcessing && file.progress !== undefined && (
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-gray-200 rounded-full h-1">
                            <div 
                              className="bg-blue-600 h-1 rounded-full transition-all duration-300"
                              style={{ width: `${file.progress}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500">{file.progress}%</span>
                        </div>
                      )}
                    </div>
                    
                    {hasError && file.error && (
                      <p className="text-xs text-red-600 mt-1">{file.error}</p>
                    )}
                  </div>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      removeFile(file.id)
                    }}
                    disabled={isProcessing}
                    className={clsx(
                      'p-1 rounded-full transition-colors duration-200 flex-shrink-0',
                      isProcessing
                        ? 'cursor-not-allowed opacity-50'
                        : 'hover:bg-gray-200 text-gray-400 hover:text-gray-600'
                    )}
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default FileUpload