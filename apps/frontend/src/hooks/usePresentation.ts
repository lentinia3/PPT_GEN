import { useState, useCallback, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiService } from '../services/api'
import type {
  Presentation,
  CreatePresentationForm,
  GenerationJob,
  UploadedFile,
  ChatMessage,
  UIMode
} from '../types'

// Query keys
export const presentationKeys = {
  all: ['presentations'] as const,
  lists: () => [...presentationKeys.all, 'list'] as const,
  list: (filters: string) => [...presentationKeys.lists(), filters] as const,
  details: () => [...presentationKeys.all, 'detail'] as const,
  detail: (id: string) => [...presentationKeys.details(), id] as const,
  generation: (jobId: string) => ['generation', jobId] as const,
  chat: (presentationId: string) => ['chat', presentationId] as const,
}

// Custom hook for presentation management
export function usePresentation(presentationId?: string) {
  const queryClient = useQueryClient()
  const [currentStep, setCurrentStep] = useState(0)
  const [uiMode, setUiMode] = useState<UIMode>('basic')
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [generationJob, setGenerationJob] = useState<GenerationJob | null>(null)

  // Get presentation details
  const {
    data: presentation,
    isLoading: isLoadingPresentation,
    error: presentationError,
    refetch: refetchPresentation
  } = useQuery({
    queryKey: presentationKeys.detail(presentationId || ''),
    queryFn: () => apiService.getPresentation(presentationId!),
    enabled: !!presentationId,
    staleTime: 1000 * 60 * 5, // 5 minutes
  })

  // Create presentation mutation
  const createPresentationMutation = useMutation({
    mutationFn: (data: CreatePresentationForm) => apiService.createPresentation(data),
    onSuccess: (newPresentation) => {
      console.log('Presentation created successfully:', newPresentation.title)
      queryClient.invalidateQueries({ queryKey: presentationKeys.lists() })
      // Navigate to the new presentation would be handled by the component
    },
    onError: (error) => {
      console.error('Failed to create presentation:', error)
    },
  })

  // Update presentation mutation
  const updatePresentationMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Presentation> }) =>
      apiService.updatePresentation(id, data),
    onSuccess: (updatedPresentation) => {
      console.log('Presentation updated successfully:', updatedPresentation.title)
      queryClient.setQueryData(
        presentationKeys.detail(updatedPresentation.id),
        updatedPresentation
      )
      queryClient.invalidateQueries({ queryKey: presentationKeys.lists() })
    },
    onError: (error) => {
      console.error('Failed to update presentation:', error)
    },
  })

  // Delete presentation mutation
  const deletePresentationMutation = useMutation({
    mutationFn: (id: string) => apiService.deletePresentation(id),
    onSuccess: () => {
      console.log('Presentation deleted successfully')
      queryClient.invalidateQueries({ queryKey: presentationKeys.lists() })
    },
    onError: (error) => {
      console.error('Failed to delete presentation:', error)
    },
  })

  // Generate presentation mutation
  const generatePresentationMutation = useMutation({
    mutationFn: (id: string) => apiService.generatePresentation(id),
    onSuccess: (job) => {
      setGenerationJob(job)
      setIsGenerating(true)
      console.log('Presentation generation started:', job.id)
      // Start polling for generation status
      pollGenerationStatus(job.id)
    },
    onError: (error) => {
      console.error('Failed to start generation:', error)
      setIsGenerating(false)
    },
  })

  // File upload mutation
  const uploadFileMutation = useMutation({
    mutationFn: ({ 
      file, 
      onProgress 
    }: { 
      file: File
      onProgress?: (progress: number) => void 
    }) => apiService.uploadFile(file, onProgress),
    onSuccess: (uploadedFile) => {
      setUploadedFiles(prev => [...prev, uploadedFile])
      console.log('File uploaded successfully:', uploadedFile.id)
    },
    onError: (error) => {
      console.error('Failed to upload file:', error)
    },
  })

  // Poll generation status
  const pollGenerationStatus = useCallback(async (jobId: string) => {
    const poll = async () => {
      try {
        const job = await apiService.getGenerationStatus(jobId)
        setGenerationJob(job)

        if (job.status === 'completed') {
          setIsGenerating(false)
          console.log('Presentation generated successfully!')
          // Refetch presentation data
          if (presentationId) {
            refetchPresentation()
          }
          return
        }

        if (job.status === 'failed') {
          setIsGenerating(false)
          console.error('Presentation generation failed')
          return
        }

        // Continue polling if still processing
        if (job.status === 'processing' || job.status === 'queued') {
          setTimeout(poll, 2000) // Poll every 2 seconds
        }
      } catch (error) {
        console.error('Failed to get generation status:', error)
        setIsGenerating(false)
      }
    }

    poll()
  }, [presentationId, refetchPresentation])

  // Helper functions
  const createPresentation = useCallback((data: CreatePresentationForm) => {
    return createPresentationMutation.mutateAsync(data)
  }, [createPresentationMutation])

  const updatePresentation = useCallback((id: string, data: Partial<Presentation>) => {
    return updatePresentationMutation.mutateAsync({ id, data })
  }, [updatePresentationMutation])

  const deletePresentation = useCallback((id: string) => {
    return deletePresentationMutation.mutateAsync(id)
  }, [deletePresentationMutation])

  const generatePresentation = useCallback((id: string) => {
    return generatePresentationMutation.mutateAsync(id)
  }, [generatePresentationMutation])

  const uploadFile = useCallback((file: File, onProgress?: (progress: number) => void) => {
    return uploadFileMutation.mutateAsync({ file, onProgress })
  }, [uploadFileMutation])

  const removeUploadedFile = useCallback((fileId: string) => {
    setUploadedFiles(prev => prev.filter(file => file.id !== fileId))
  }, [])

  const clearUploadedFiles = useCallback(() => {
    setUploadedFiles([])
  }, [])

  const nextStep = useCallback(() => {
    setCurrentStep(prev => prev + 1)
  }, [])

  const previousStep = useCallback(() => {
    setCurrentStep(prev => Math.max(0, prev - 1))
  }, [])

  const goToStep = useCallback((step: number) => {
    setCurrentStep(step)
  }, [])

  const toggleUIMode = useCallback((mode: UIMode) => {
    setUiMode(mode)
  }, [])

  // Reset state when presentation changes
  useEffect(() => {
    if (presentationId !== presentation?.id) {
      setCurrentStep(0)
      setUploadedFiles([])
      setIsGenerating(false)
      setGenerationJob(null)
    }
  }, [presentationId, presentation?.id])

  return {
    // Data
    presentation,
    uploadedFiles,
    generationJob,
    
    // UI State
    currentStep,
    uiMode,
    isGenerating,
    
    // Loading states
    isLoadingPresentation,
    isCreating: createPresentationMutation.isPending,
    isUpdating: updatePresentationMutation.isPending,
    isDeleting: deletePresentationMutation.isPending,
    isUploading: uploadFileMutation.isPending,
    isGeneratingPresentation: generatePresentationMutation.isPending,
    
    // Error states
    presentationError,
    createError: createPresentationMutation.error,
    updateError: updatePresentationMutation.error,
    deleteError: deletePresentationMutation.error,
    uploadError: uploadFileMutation.error,
    generationError: generatePresentationMutation.error,
    
    // Actions
    createPresentation,
    updatePresentation,
    deletePresentation,
    generatePresentation,
    uploadFile,
    removeUploadedFile,
    clearUploadedFiles,
    
    // Navigation
    nextStep,
    previousStep,
    goToStep,
    toggleUIMode,
    
    // Utilities
    refetchPresentation,
  }
}

// Hook for presentations list
export function usePresentations(filters?: any) {
  return useQuery({
    queryKey: presentationKeys.list(JSON.stringify(filters || {})),
    queryFn: () => apiService.getPresentations(filters),
    staleTime: 1000 * 60 * 2, // 2 minutes
  })
}

// Hook for chat functionality
export function useChat(presentationId: string) {
  const queryClient = useQueryClient()
  const [messages, setMessages] = useState<ChatMessage[]>([])
  
  // Get chat history
  const { isLoading } = useQuery({
    queryKey: presentationKeys.chat(presentationId),
    queryFn: () => apiService.getChatHistory(presentationId),
    enabled: !!presentationId,
  })
  
  // Initialize messages from query data
  useEffect(() => {
    const fetchChatHistory = async () => {
      if (presentationId) {
        try {
          const data = await apiService.getChatHistory(presentationId)
          setMessages(data)
        } catch (error) {
          console.error('Failed to load chat history:', error)
        }
      }
    }
    fetchChatHistory()
  }, [presentationId])

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: (message: string) => apiService.sendChatMessage(presentationId, message),
    onSuccess: (newMessage) => {
      setMessages(prev => [...prev, newMessage])
      queryClient.setQueryData(
        presentationKeys.chat(presentationId),
        (old: ChatMessage[] | undefined) => old ? [...old, newMessage] : [newMessage]
      )
    },
    onError: (error) => {
      console.error('Failed to send message:', error)
    },
  })

  const sendMessage = useCallback((message: string) => {
    // Optimistically add user message
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: message,
      timestamp: new Date(),
    }
    setMessages(prev => [...prev, userMessage])
    
    return sendMessageMutation.mutateAsync(message)
  }, [sendMessageMutation])

  return {
    messages,
    isLoading,
    isSending: sendMessageMutation.isPending,
    sendMessage,
    error: sendMessageMutation.error,
  }
}