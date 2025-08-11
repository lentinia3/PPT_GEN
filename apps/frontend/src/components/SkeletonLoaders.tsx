import { clsx } from 'clsx'
import { Skeleton } from './LoadingStates'

// Base Skeleton Components
interface SkeletonTextProps {
  lines?: number
  className?: string
  lineClassName?: string
  lastLineWidth?: 'full' | 'half' | 'quarter' | 'three-quarters'
}

export function SkeletonText({ 
  lines = 1, 
  className, 
  lineClassName,
  lastLineWidth = 'full' 
}: SkeletonTextProps) {
  const getLastLineWidth = () => {
    switch (lastLineWidth) {
      case 'half': return 'w-1/2'
      case 'quarter': return 'w-1/4'
      case 'three-quarters': return 'w-3/4'
      default: return 'w-full'
    }
  }

  return (
    <div className={clsx('space-y-2', className)}>
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton
          key={i}
          className={clsx(
            'h-4',
            i === lines - 1 ? getLastLineWidth() : 'w-full',
            lineClassName
          )}
        />
      ))}
    </div>
  )
}

export function SkeletonAvatar({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg', className?: string }) {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  }

  return (
    <Skeleton className={clsx('rounded-full', sizeClasses[size], className)} />
  )
}

export function SkeletonButton({ className }: { className?: string }) {
  return (
    <Skeleton className={clsx('h-9 w-24 rounded-lg', className)} />
  )
}

// Dashboard Skeleton Loaders
export function DashboardSkeleton() {
  return (
    <div className="p-6 space-y-8">
      {/* Header Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-5 w-96" />
          </div>
          <SkeletonButton />
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }, (_, i) => (
          <StatsCardSkeleton key={i} />
        ))}
      </div>

      {/* Recent Presentations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-5 w-24" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }, (_, i) => (
            <PresentationCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function StatsCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('bg-white rounded-xl border border-gray-200 p-6', className)}>
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Skeleton className="w-6 h-6 rounded" />
          <Skeleton className="w-16 h-4" />
        </div>
        <Skeleton className="h-8 w-20" />
        <SkeletonText lines={1} className="w-full" />
      </div>
    </div>
  )
}

// Presentation Card Skeletons
export function PresentationCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('bg-white rounded-xl border border-gray-200 overflow-hidden', className)}>
      {/* Thumbnail */}
      <Skeleton className="w-full h-40" />
      
      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Title */}
        <SkeletonText lines={2} lastLineWidth="three-quarters" />
        
        {/* Metadata */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <Skeleton className="w-4 h-4 rounded" />
            <Skeleton className="w-16 h-4" />
          </div>
          <Skeleton className="w-20 h-4" />
        </div>
        
        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center space-x-2">
            <Skeleton className="w-5 h-5 rounded" />
            <Skeleton className="w-5 h-5 rounded" />
          </div>
          <Skeleton className="w-16 h-6 rounded" />
        </div>
      </div>
    </div>
  )
}

export function PresentationListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }, (_, i) => (
        <PresentationListItemSkeleton key={i} />
      ))}
    </div>
  )
}

export function PresentationListItemSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('bg-white border border-gray-200 rounded-lg p-4', className)}>
      <div className="flex items-center space-x-4">
        {/* Thumbnail */}
        <Skeleton className="w-16 h-12 rounded flex-shrink-0" />
        
        {/* Content */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center justify-between">
            <SkeletonText lines={1} className="w-48" />
            <div className="flex items-center space-x-2">
              <Skeleton className="w-16 h-5 rounded-full" />
              <Skeleton className="w-5 h-5 rounded" />
            </div>
          </div>
          <div className="flex items-center space-x-4 text-sm">
            <Skeleton className="w-24 h-4" />
            <Skeleton className="w-20 h-4" />
            <Skeleton className="w-32 h-4" />
          </div>
        </div>
      </div>
    </div>
  )
}

// Template Gallery Skeletons
export function TemplateGallerySkeleton() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-5 w-72" />
        </div>
        <div className="flex items-center space-x-2">
          <Skeleton className="w-32 h-9 rounded-lg" />
          <Skeleton className="w-20 h-9 rounded-lg" />
        </div>
      </div>

      {/* Categories */}
      <div className="flex items-center space-x-3 overflow-x-auto pb-2">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="flex-shrink-0 h-8 w-24 rounded-full" />
        ))}
      </div>

      {/* Template Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 12 }, (_, i) => (
          <TemplateCardSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}

export function TemplateCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('bg-white rounded-xl border border-gray-200 overflow-hidden', className)}>
      {/* Preview */}
      <Skeleton className="w-full h-48" />
      
      {/* Content */}
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="flex-1 space-y-2">
            <SkeletonText lines={1} className="w-full" />
            <SkeletonText lines={2} lastLineWidth="half" lineClassName="h-3" />
          </div>
          <Skeleton className="w-12 h-6 rounded-full ml-2" />
        </div>
        
        {/* Tags */}
        <div className="flex items-center space-x-2">
          {Array.from({ length: 3 }, (_, i) => (
            <Skeleton key={i} className="h-5 w-16 rounded-full" />
          ))}
        </div>
        
        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="flex items-center space-x-1">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="w-3 h-3 rounded" />
            ))}
          </div>
          <Skeleton className="w-16 h-4" />
        </div>
      </div>
    </div>
  )
}

// Form Skeletons
export function CreatePresentationFormSkeleton() {
  return (
    <div className="space-y-8">
      {/* Step Indicator */}
      <div className="flex items-center justify-center space-x-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center">
            <Skeleton className="w-8 h-8 rounded-full" />
            {i < 3 && <Skeleton className="w-16 h-0.5 ml-4" />}
          </div>
        ))}
      </div>

      {/* Form Content */}
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="space-y-4">
          <SkeletonText lines={1} className="w-32" />
          <Skeleton className="w-full h-10 rounded-lg" />
        </div>
        
        <div className="space-y-4">
          <SkeletonText lines={1} className="w-40" />
          <Skeleton className="w-full h-24 rounded-lg" />
        </div>
        
        <div className="space-y-4">
          <SkeletonText lines={1} className="w-36" />
          <div className="grid grid-cols-3 gap-4">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-between pt-6">
          <SkeletonButton />
          <SkeletonButton />
        </div>
      </div>
    </div>
  )
}

export function FormFieldSkeleton({ label, type = 'input' }: { label?: boolean, type?: 'input' | 'textarea' | 'select' }) {
  const inputHeights = {
    input: 'h-10',
    textarea: 'h-24',
    select: 'h-10'
  }

  return (
    <div className="space-y-2">
      {label && <Skeleton className="h-4 w-24" />}
      <Skeleton className={clsx('w-full rounded-lg', inputHeights[type])} />
    </div>
  )
}

// Chat Interface Skeletons
export function ChatInterfaceSkeleton() {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <SkeletonAvatar size="sm" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        <ChatMessageSkeleton variant="user" />
        <ChatMessageSkeleton variant="assistant" />
        <ChatMessageSkeleton variant="user" />
        <ChatMessageSkeleton variant="assistant" />
      </div>

      {/* Input */}
      <div className="border-t border-gray-200 p-4">
        <div className="flex items-end space-x-2">
          <Skeleton className="flex-1 h-10 rounded-lg" />
          <Skeleton className="w-10 h-10 rounded-lg" />
        </div>
      </div>
    </div>
  )
}

export function ChatMessageSkeleton({ variant }: { variant: 'user' | 'assistant' }) {
  const isUser = variant === 'user'

  return (
    <div className={clsx('flex space-x-3', isUser && 'justify-end')}>
      {!isUser && <SkeletonAvatar size="sm" />}
      
      <div className={clsx(
        'max-w-sm space-y-2',
        isUser ? 'bg-blue-50' : 'bg-gray-50',
        'rounded-lg p-3'
      )}>
        <SkeletonText 
          lines={Math.floor(Math.random() * 3) + 1} 
          lastLineWidth={Math.random() > 0.5 ? 'half' : 'three-quarters'}
        />
        
        {!isUser && Math.random() > 0.5 && (
          <div className="flex items-center space-x-2 pt-2">
            <Skeleton className="w-16 h-6 rounded" />
            <Skeleton className="w-20 h-6 rounded" />
          </div>
        )}
      </div>
      
      {isUser && <SkeletonAvatar size="sm" />}
    </div>
  )
}

// File Upload Skeletons
export function FileUploadSkeleton() {
  return (
    <div className="space-y-4">
      {/* Upload Area */}
      <Skeleton className="w-full h-32 rounded-lg border-2 border-dashed" />
      
      {/* File List */}
      <div className="space-y-2">
        {Array.from({ length: 3 }, (_, i) => (
          <FileListItemSkeleton key={i} />
        ))}
      </div>
    </div>
  )
}

export function FileListItemSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('flex items-center space-x-3 p-3 bg-gray-50 rounded-lg', className)}>
      <Skeleton className="w-8 h-8 rounded" />
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-2 w-full" />
      </div>
      <Skeleton className="w-6 h-6 rounded" />
    </div>
  )
}

// Data Table Skeletons
export function DataTableSkeleton({ rows = 5, columns = 4 }: { rows?: number, columns?: number }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
      {/* Header */}
      <div className="bg-gray-50 border-b border-gray-200 p-4">
        <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }, (_, i) => (
            <Skeleton key={i} className="h-4 w-24" />
          ))}
        </div>
      </div>

      {/* Rows */}
      <div className="divide-y divide-gray-200">
        {Array.from({ length: rows }, (_, rowIndex) => (
          <div key={rowIndex} className="p-4">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }, (_, colIndex) => (
                <Skeleton 
                  key={colIndex} 
                  className={clsx(
                    'h-4',
                    colIndex === 0 ? 'w-32' : colIndex === columns - 1 ? 'w-16' : 'w-24'
                  )}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Generation Process Skeletons
export function GenerationProcessSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <Skeleton className="w-8 h-8 rounded" />
        <Skeleton className="h-6 w-48" />
      </div>

      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="h-2 w-full rounded-full" />
      </div>

      {/* Current Step */}
      <div className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-4 w-64" />
      </div>

      {/* Steps Grid */}
      <div className="grid grid-cols-2 gap-3">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-center space-x-2">
            <Skeleton className="w-3 h-3 rounded-full" />
            <Skeleton className="h-3 flex-1" />
          </div>
        ))}
      </div>
    </div>
  )
}

// Content Placeholder Skeletons
export function EmptyStateSkeleton() {
  return (
    <div className="text-center py-12 space-y-4">
      <Skeleton className="w-24 h-24 rounded-lg mx-auto" />
      <div className="space-y-2">
        <Skeleton className="h-6 w-48 mx-auto" />
        <Skeleton className="h-4 w-64 mx-auto" />
      </div>
      <SkeletonButton className="mx-auto" />
    </div>
  )
}

export function ChartSkeleton({ className }: { className?: string }) {
  return (
    <div className={clsx('bg-gray-50 rounded-lg p-6', className)}>
      <div className="space-y-4">
        {/* Chart Title */}
        <Skeleton className="h-5 w-32" />
        
        {/* Chart Area */}
        <div className="space-y-2">
          {Array.from({ length: 5 }, (_, i) => (
            <div key={i} className="flex items-end space-x-2" style={{ height: `${40 + Math.random() * 60}px` }}>
              {Array.from({ length: 6 }, (_, j) => (
                <Skeleton 
                  key={j} 
                  className="flex-1 rounded-t"
                />
              ))}
            </div>
          ))}
        </div>
        
        {/* Chart Legend */}
        <div className="flex items-center justify-center space-x-4">
          {Array.from({ length: 3 }, (_, i) => (
            <div key={i} className="flex items-center space-x-1">
              <Skeleton className="w-3 h-3 rounded" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Export all components
export default {
  SkeletonText,
  SkeletonAvatar,
  SkeletonButton,
  DashboardSkeleton,
  StatsCardSkeleton,
  PresentationCardSkeleton,
  PresentationListSkeleton,
  PresentationListItemSkeleton,
  TemplateGallerySkeleton,
  TemplateCardSkeleton,
  CreatePresentationFormSkeleton,
  FormFieldSkeleton,
  ChatInterfaceSkeleton,
  ChatMessageSkeleton,
  FileUploadSkeleton,
  FileListItemSkeleton,
  DataTableSkeleton,
  GenerationProcessSkeleton,
  EmptyStateSkeleton,
  ChartSkeleton
}