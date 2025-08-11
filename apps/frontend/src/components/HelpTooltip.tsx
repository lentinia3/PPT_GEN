import React, { useState, useRef, useEffect } from 'react'
import { 
  QuestionMarkCircleIcon, 
  XMarkIcon,
  LightBulbIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

interface HelpTooltipProps {
  content: React.ReactNode
  title?: string
  type?: 'info' | 'tip' | 'warning' | 'help'
  placement?: 'top' | 'bottom' | 'left' | 'right'
  trigger?: 'hover' | 'click'
  size?: 'sm' | 'md' | 'lg'
  maxWidth?: string
  className?: string
  iconClassName?: string
  disabled?: boolean
  persistent?: boolean
  children?: React.ReactNode
}

const HelpTooltip: React.FC<HelpTooltipProps> = ({
  content,
  title,
  type = 'help',
  placement = 'top',
  trigger = 'hover',
  size = 'md',
  maxWidth = '320px',
  className = '',
  iconClassName = '',
  disabled = false,
  persistent = false,
  children
}) => {
  const [isVisible, setIsVisible] = useState(false)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const tooltipRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isVisible && tooltipRef.current && triggerRef.current) {
      const tooltip = tooltipRef.current
      const trigger = triggerRef.current
      const triggerRect = trigger.getBoundingClientRect()
      const tooltipRect = tooltip.getBoundingClientRect()
      
      let x = 0
      let y = 0

      switch (placement) {
        case 'top':
          x = triggerRect.left + (triggerRect.width / 2) - (tooltipRect.width / 2)
          y = triggerRect.top - tooltipRect.height - 8
          break
        case 'bottom':
          x = triggerRect.left + (triggerRect.width / 2) - (tooltipRect.width / 2)
          y = triggerRect.bottom + 8
          break
        case 'left':
          x = triggerRect.left - tooltipRect.width - 8
          y = triggerRect.top + (triggerRect.height / 2) - (tooltipRect.height / 2)
          break
        case 'right':
          x = triggerRect.right + 8
          y = triggerRect.top + (triggerRect.height / 2) - (tooltipRect.height / 2)
          break
      }

      // Keep tooltip within viewport
      const padding = 16
      x = Math.max(padding, Math.min(x, window.innerWidth - tooltipRect.width - padding))
      y = Math.max(padding, Math.min(y, window.innerHeight - tooltipRect.height - padding))

      setPosition({ x, y })
    }
  }, [isVisible, placement])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (trigger === 'click' && tooltipRef.current && triggerRef.current) {
        if (!tooltipRef.current.contains(event.target as Node) && 
            !triggerRef.current.contains(event.target as Node)) {
          setIsVisible(false)
        }
      }
    }

    if (isVisible && trigger === 'click') {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isVisible, trigger])

  const handleTrigger = () => {
    if (disabled) return
    
    if (trigger === 'click') {
      setIsVisible(!isVisible)
    }
  }

  const handleMouseEnter = () => {
    if (disabled || trigger !== 'hover') return
    setIsVisible(true)
  }

  const handleMouseLeave = () => {
    if (disabled || trigger !== 'hover' || persistent) return
    setIsVisible(false)
  }

  const getTypeIcon = () => {
    switch (type) {
      case 'tip':
        return LightBulbIcon
      case 'warning':
        return ExclamationTriangleIcon
      case 'info':
        return InformationCircleIcon
      default:
        return QuestionMarkCircleIcon
    }
  }

  const getTypeColors = () => {
    switch (type) {
      case 'tip':
        return {
          icon: 'text-yellow-500',
          bg: 'bg-yellow-50',
          border: 'border-yellow-200',
          text: 'text-yellow-800'
        }
      case 'warning':
        return {
          icon: 'text-red-500',
          bg: 'bg-red-50',
          border: 'border-red-200',
          text: 'text-red-800'
        }
      case 'info':
        return {
          icon: 'text-blue-500',
          bg: 'bg-blue-50',
          border: 'border-blue-200',
          text: 'text-blue-800'
        }
      default:
        return {
          icon: 'text-gray-500',
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-800'
        }
    }
  }

  const sizeClasses = {
    sm: {
      icon: 'w-4 h-4',
      text: 'text-sm',
      padding: 'px-3 py-2'
    },
    md: {
      icon: 'w-5 h-5',
      text: 'text-sm',
      padding: 'px-4 py-3'
    },
    lg: {
      icon: 'w-6 h-6',
      text: 'text-base',
      padding: 'px-5 py-4'
    }
  }

  const Icon = getTypeIcon()
  const colors = getTypeColors()
  const sizes = sizeClasses[size]

  if (children) {
    return (
      <div className="relative inline-block">
        <div
          ref={triggerRef}
          onClick={handleTrigger}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className={clsx(
            'cursor-pointer',
            disabled && 'cursor-default opacity-50'
          )}
        >
          {children}
        </div>
        
        {isVisible && (
          <>
            {/* Backdrop for click trigger */}
            {trigger === 'click' && (
              <div className="fixed inset-0 z-40" />
            )}
            
            <div
              ref={tooltipRef}
              className={clsx(
                'fixed z-50 rounded-lg shadow-lg border transition-opacity duration-200',
                colors.bg,
                colors.border,
                sizes.padding
              )}
              style={{
                left: position.x,
                top: position.y,
                maxWidth
              }}
            >
              {/* Close button for persistent tooltips */}
              {persistent && trigger === 'click' && (
                <button
                  onClick={() => setIsVisible(false)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="w-4 h-4" />
                </button>
              )}

              {title && (
                <div className={clsx('flex items-center space-x-2 mb-2', colors.text)}>
                  <Icon className={clsx(sizes.icon, colors.icon)} />
                  <h4 className={clsx('font-semibold', sizes.text)}>{title}</h4>
                </div>
              )}

              <div className={clsx(colors.text, sizes.text, title && 'ml-7')}>
                {content}
              </div>

              {/* Arrow */}
              <div
                className={clsx(
                  'absolute w-2 h-2 transform rotate-45',
                  colors.bg,
                  colors.border,
                  {
                    '-bottom-1 left-1/2 -translate-x-1/2 border-b border-r': placement === 'top',
                    '-top-1 left-1/2 -translate-x-1/2 border-t border-l': placement === 'bottom',
                    '-right-1 top-1/2 -translate-y-1/2 border-r border-t': placement === 'left',
                    '-left-1 top-1/2 -translate-y-1/2 border-l border-b': placement === 'right'
                  }
                )}
              />
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div
      ref={triggerRef}
      onClick={handleTrigger}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={clsx(
        'relative inline-block cursor-help',
        disabled && 'cursor-default opacity-50',
        className
      )}
    >
      <Icon className={clsx(sizes.icon, colors.icon, iconClassName)} />
      
      {isVisible && (
        <>
          {/* Backdrop for click trigger */}
          {trigger === 'click' && (
            <div className="fixed inset-0 z-40" />
          )}
          
          <div
            ref={tooltipRef}
            className={clsx(
              'fixed z-50 rounded-lg shadow-lg border transition-opacity duration-200',
              colors.bg,
              colors.border,
              sizes.padding
            )}
            style={{
              left: position.x,
              top: position.y,
              maxWidth
            }}
          >
            {/* Close button for persistent tooltips */}
            {persistent && trigger === 'click' && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setIsVisible(false)
                }}
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="w-4 h-4" />
              </button>
            )}

            {title && (
              <div className={clsx('flex items-center space-x-2 mb-2', colors.text)}>
                <Icon className={clsx(sizes.icon, colors.icon)} />
                <h4 className={clsx('font-semibold', sizes.text)}>{title}</h4>
              </div>
            )}

            <div className={clsx(colors.text, sizes.text, title && !children && 'ml-7')}>
              {content}
            </div>

            {/* Arrow */}
            <div
              className={clsx(
                'absolute w-2 h-2 transform rotate-45',
                colors.bg,
                colors.border,
                {
                  '-bottom-1 left-1/2 -translate-x-1/2 border-b border-r': placement === 'top',
                  '-top-1 left-1/2 -translate-x-1/2 border-t border-l': placement === 'bottom',
                  '-right-1 top-1/2 -translate-y-1/2 border-r border-t': placement === 'left',
                  '-left-1 top-1/2 -translate-y-1/2 border-l border-b': placement === 'right'
                }
              )}
            />
          </div>
        </>
      )}
    </div>
  )
}

export default HelpTooltip