import React, { useState, useRef, useEffect } from 'react'
import { 
  PaperAirplaneIcon,
  SparklesIcon,
  ChatBubbleLeftRightIcon,
  LightBulbIcon,
  DocumentPlusIcon,
  PresentationChartBarIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'
import { useChat } from '../hooks/usePresentation'
import type { ChatMessage, ChatAction } from '../types'

interface AIChatProps {
  presentationId: string
  onActionTrigger?: (action: ChatAction) => void
  className?: string
  placeholder?: string
  disabled?: boolean
}

const suggestions = [
  {
    id: 'create-about',
    text: "Create an 'About Us' slide",
    icon: DocumentPlusIcon,
    category: 'content'
  },
  {
    id: 'add-charts',
    text: "Add data visualization charts",
    icon: PresentationChartBarIcon,
    category: 'content'
  },
  {
    id: 'improve-design',
    text: "Improve the overall design",
    icon: SparklesIcon,
    category: 'design'
  },
  {
    id: 'professional-tone',
    text: "Make the tone more professional",
    icon: ChatBubbleLeftRightIcon,
    category: 'tone'
  },
]

const AIChat: React.FC<AIChatProps> = ({
  presentationId,
  onActionTrigger,
  className,
  placeholder = "Ask me anything about your presentation...",
  disabled = false,
}) => {
  const [input, setInput] = useState('')
  const [isExpanded, setIsExpanded] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  
  const { messages, isLoading, isSending, sendMessage, error } = useChat(presentationId)

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  // Auto-resize textarea
  useEffect(() => {
    const textarea = inputRef.current
    if (textarea) {
      textarea.style.height = 'auto'
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
    }
  }, [input])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isSending || disabled) return

    const message = input.trim()
    setInput('')
    
    try {
      await sendMessage(message)
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  const handleSuggestionClick = (suggestion: typeof suggestions[0]) => {
    if (disabled || isSending) return
    setInput(suggestion.text)
    inputRef.current?.focus()
  }

  const handleActionClick = (action: ChatAction) => {
    if (onActionTrigger) {
      onActionTrigger(action)
    }
  }

  const formatTimestamp = (timestamp: Date) => {
    return new Intl.DateTimeFormat('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    }).format(new Date(timestamp))
  }

  return (
    <div className={clsx('flex flex-col bg-white rounded-xl shadow-sm border border-gray-200', className)}>
      {/* Header */}
      <div 
        className={clsx(
          'flex items-center justify-between p-4 border-b border-gray-200 cursor-pointer',
          'hover:bg-gray-50 transition-colors duration-200'
        )}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-full flex items-center justify-center">
            <SparklesIcon className="w-4 h-4 text-white" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-gray-900">AI Assistant</h3>
            <p className="text-xs text-gray-600">
              {messages.length > 0 ? `${messages.length} messages` : 'Ready to help'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2">
          {isSending && (
            <ArrowPathIcon className="w-4 h-4 text-blue-600 animate-spin" />
          )}
          <button className="text-gray-400 hover:text-gray-600 transition-colors">
            <svg 
              className={clsx('w-4 h-4 transition-transform duration-200', isExpanded && 'rotate-180')}
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
        </div>
      </div>

      {/* Chat Content */}
      <div className={clsx(
        'transition-all duration-300 overflow-hidden',
        isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
      )}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto max-h-64 p-4 space-y-4 scrollbar-thin">
          {messages.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <LightBulbIcon className="w-6 h-6 text-purple-600" />
              </div>
              <p className="text-sm text-gray-600 mb-4">
                Hi! I'm your AI assistant. I can help you create, modify, and improve your presentation.
              </p>
              
              {/* Suggestions */}
              <div className="grid grid-cols-2 gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion.id}
                    onClick={() => handleSuggestionClick(suggestion)}
                    disabled={disabled || isSending}
                    className="flex items-center space-x-2 p-2 text-left text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <suggestion.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{suggestion.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <div key={message.id} className="space-y-2">
                {/* Message */}
                <div className={clsx(
                  'flex',
                  message.type === 'user' ? 'justify-end' : 'justify-start'
                )}>
                  <div className={clsx(
                    'max-w-[80%] rounded-lg px-3 py-2 text-sm',
                    message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-900'
                  )}>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    <p className={clsx(
                      'text-xs mt-1 opacity-75',
                      message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                    )}>
                      {formatTimestamp(message.timestamp)}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                {message.metadata?.actions && message.metadata.actions.length > 0 && (
                  <div className="flex flex-wrap gap-2 ml-4">
                    {message.metadata.actions.map((action) => (
                      <button
                        key={action.id}
                        onClick={() => handleActionClick(action)}
                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors duration-200"
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>
                )}

                {/* Suggestions */}
                {message.metadata?.suggestions && message.metadata.suggestions.length > 0 && (
                  <div className="ml-4 space-y-1">
                    <p className="text-xs font-medium text-gray-500">Suggestions:</p>
                    <div className="flex flex-wrap gap-1">
                      {message.metadata.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => setInput(suggestion)}
                          className="inline-flex items-center px-2 py-1 rounded-md text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors duration-200"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))
          )}
          
          {/* Loading indicator */}
          {isSending && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-lg px-3 py-2 text-sm text-gray-600">
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                  <span>AI is thinking...</span>
                </div>
              </div>
            </div>
          )}

          {/* Error message */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">
                Failed to send message. Please try again.
              </p>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 p-4">
          <form onSubmit={handleSubmit} className="flex space-x-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    handleSubmit(e)
                  }
                }}
                placeholder={placeholder}
                disabled={disabled || isSending}
                rows={1}
                className={clsx(
                  'w-full resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm placeholder-gray-500',
                  'focus:border-blue-500 focus:ring-1 focus:ring-blue-500 focus:outline-none',
                  'disabled:bg-gray-50 disabled:text-gray-500 disabled:cursor-not-allowed',
                  'scrollbar-thin'
                )}
                style={{ minHeight: '40px', maxHeight: '120px' }}
              />
              {input.trim() && (
                <div className="absolute bottom-2 right-2">
                  <button
                    type="submit"
                    disabled={disabled || isSending || !input.trim()}
                    className={clsx(
                      'p-1.5 rounded-md transition-colors duration-200',
                      input.trim() && !disabled && !isSending
                        ? 'bg-blue-600 hover:bg-blue-700 text-white'
                        : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    )}
                  >
                    <PaperAirplaneIcon className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </form>
          
          <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
            <span>Press Enter to send, Shift+Enter for new line</span>
            {input.length > 0 && (
              <span className={clsx(input.length > 500 ? 'text-red-500' : 'text-gray-400')}>
                {input.length}/500
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default AIChat