import React, { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { 
  MagnifyingGlassIcon,
  FunnelIcon,
  StarIcon,
  CheckCircleIcon,
  SparklesIcon
} from '@heroicons/react/24/outline'
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid'
import { clsx } from 'clsx'
import { apiService } from '../services/api'
import type { Template, TemplateCategory } from '../types'

interface TemplateSelectorProps {
  selectedTemplateId?: string
  onTemplateSelect: (template: Template) => void
  className?: string
}

// Mock data for development - replace with actual API data
const mockCategories: TemplateCategory[] = [
  { id: 'all', name: 'All Templates', description: 'Browse all available templates', icon: '📋', templateCount: 24 },
  { id: 'business', name: 'Business', description: 'Professional business presentations', icon: '💼', templateCount: 8 },
  { id: 'education', name: 'Education', description: 'Academic and training materials', icon: '🎓', templateCount: 6 },
  { id: 'marketing', name: 'Marketing', description: 'Sales and marketing decks', icon: '📈', templateCount: 5 },
  { id: 'creative', name: 'Creative', description: 'Modern and artistic designs', icon: '🎨', templateCount: 5 },
]

const mockTemplates: Template[] = [
  {
    id: 'template-1',
    name: 'Modern Business',
    description: 'Clean and professional design perfect for business presentations',
    category: 'business',
    thumbnailUrl: 'https://via.placeholder.com/300x200?text=Modern+Business',
    previewUrl: 'https://via.placeholder.com/800x600?text=Preview+Modern+Business',
    tags: ['professional', 'clean', 'blue'],
    isPremium: false,
    popularity: 95,
    createdAt: '2024-01-15'
  },
  {
    id: 'template-2',
    name: 'Creative Pitch',
    description: 'Vibrant and engaging template for creative presentations',
    category: 'creative',
    thumbnailUrl: 'https://via.placeholder.com/300x200?text=Creative+Pitch',
    previewUrl: 'https://via.placeholder.com/800x600?text=Preview+Creative+Pitch',
    tags: ['creative', 'colorful', 'modern'],
    isPremium: true,
    popularity: 87,
    createdAt: '2024-01-20'
  },
  {
    id: 'template-3',
    name: 'Education Focus',
    description: 'Perfect for educational content and training materials',
    category: 'education',
    thumbnailUrl: 'https://via.placeholder.com/300x200?text=Education+Focus',
    previewUrl: 'https://via.placeholder.com/800x600?text=Preview+Education+Focus',
    tags: ['education', 'simple', 'green'],
    isPremium: false,
    popularity: 78,
    createdAt: '2024-01-10'
  },
  {
    id: 'template-4',
    name: 'Sales Report',
    description: 'Data-focused template ideal for sales and marketing reports',
    category: 'marketing',
    thumbnailUrl: 'https://via.placeholder.com/300x200?text=Sales+Report',
    previewUrl: 'https://via.placeholder.com/800x600?text=Preview+Sales+Report',
    tags: ['data', 'charts', 'professional'],
    isPremium: true,
    popularity: 92,
    createdAt: '2024-01-25'
  },
  {
    id: 'template-5',
    name: 'Minimal Clean',
    description: 'Minimalist design that lets your content shine',
    category: 'business',
    thumbnailUrl: 'https://via.placeholder.com/300x200?text=Minimal+Clean',
    previewUrl: 'https://via.placeholder.com/800x600?text=Preview+Minimal+Clean',
    tags: ['minimal', 'clean', 'white'],
    isPremium: false,
    popularity: 85,
    createdAt: '2024-01-12'
  },
  {
    id: 'template-6',
    name: 'Dark Theme Pro',
    description: 'Sophisticated dark theme for modern presentations',
    category: 'business',
    thumbnailUrl: 'https://via.placeholder.com/300x200?text=Dark+Theme+Pro',
    previewUrl: 'https://via.placeholder.com/800x600?text=Preview+Dark+Theme+Pro',
    tags: ['dark', 'modern', 'professional'],
    isPremium: true,
    popularity: 90,
    createdAt: '2024-01-30'
  },
]

const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selectedTemplateId,
  onTemplateSelect,
  className,
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [showPreview, setShowPreview] = useState<string | null>(null)

  // Get templates (using mock data for now)
  const { 
    data: templates = mockTemplates, 
    isLoading: templatesLoading 
  } = useQuery({
    queryKey: ['templates', selectedCategory],
    queryFn: () => apiService.getTemplates(selectedCategory === 'all' ? undefined : selectedCategory),
    // For now, return mock data
    queryFn: () => Promise.resolve(mockTemplates),
  })

  // Get categories (using mock data for now)
  const { 
    data: categories = mockCategories, 
    isLoading: categoriesLoading 
  } = useQuery({
    queryKey: ['template-categories'],
    queryFn: () => apiService.getTemplateCategories(),
    // For now, return mock data
    queryFn: () => Promise.resolve(mockCategories),
  })

  // Filter templates based on search and category
  const filteredTemplates = useMemo(() => {
    let filtered = templates

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(template => template.category === selectedCategory)
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(template =>
        template.name.toLowerCase().includes(query) ||
        template.description.toLowerCase().includes(query) ||
        template.tags.some(tag => tag.toLowerCase().includes(query))
      )
    }

    // Sort by popularity
    return filtered.sort((a, b) => b.popularity - a.popularity)
  }, [templates, selectedCategory, searchQuery])

  const handleTemplateSelect = (template: Template) => {
    onTemplateSelect(template)
  }

  const openPreview = (templateId: string) => {
    setShowPreview(templateId)
  }

  const closePreview = () => {
    setShowPreview(null)
  }

  if (templatesLoading || categoriesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-gray-600">Loading templates...</span>
      </div>
    )
  }

  return (
    <div className={clsx('w-full', className)}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Choose a Template</h3>
          <p className="text-sm text-gray-600 mt-1">
            Select a professional template or start from scratch
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Search */}
        <div className="flex-1 relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search templates..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-field pl-10 pr-4"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="input-field pr-10 appearance-none cursor-pointer min-w-[150px]"
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name} ({category.templateCount})
              </option>
            ))}
          </select>
          <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Blank Template Option */}
        <div
          onClick={() => handleTemplateSelect({
            id: 'blank',
            name: 'Blank Template',
            description: 'Start from scratch with a blank presentation',
            category: 'custom',
            thumbnailUrl: '',
            tags: [],
            isPremium: false,
            popularity: 100,
            createdAt: new Date().toISOString()
          })}
          className={clsx(
            'group cursor-pointer rounded-xl border-2 p-6 text-center transition-all duration-200 hover:shadow-lg',
            selectedTemplateId === 'blank'
              ? 'border-blue-500 bg-blue-50'
              : 'border-dashed border-gray-300 bg-white hover:border-gray-400 hover:bg-gray-50'
          )}
        >
          <div className="flex items-center justify-center w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 group-hover:bg-gray-200 transition-colors">
            <SparklesIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h4 className="text-sm font-medium text-gray-900 mb-2">Start from Scratch</h4>
          <p className="text-xs text-gray-600">Create a custom presentation with your own design</p>
          {selectedTemplateId === 'blank' && (
            <CheckCircleIcon className="w-5 h-5 text-blue-600 mx-auto mt-3" />
          )}
        </div>

        {/* Template Cards */}
        {filteredTemplates.map((template) => (
          <div
            key={template.id}
            className={clsx(
              'group cursor-pointer rounded-xl border-2 overflow-hidden transition-all duration-200 hover:shadow-lg',
              selectedTemplateId === template.id
                ? 'border-blue-500 shadow-md'
                : 'border-gray-200 hover:border-gray-300'
            )}
            onClick={() => handleTemplateSelect(template)}
          >
            {/* Template Preview */}
            <div className="relative aspect-video bg-gray-100 overflow-hidden">
              <img
                src={template.thumbnailUrl}
                alt={template.name}
                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.src = `https://via.placeholder.com/300x200/f3f4f6/6b7280?text=${encodeURIComponent(template.name)}`
                }}
              />
              
              {/* Premium Badge */}
              {template.isPremium && (
                <div className="absolute top-2 right-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-medium px-2 py-1 rounded-full flex items-center space-x-1">
                  <StarIcon className="w-3 h-3" />
                  <span>Pro</span>
                </div>
              )}

              {/* Selection Indicator */}
              {selectedTemplateId === template.id && (
                <div className="absolute inset-0 bg-blue-600 bg-opacity-20 flex items-center justify-center">
                  <div className="bg-blue-600 rounded-full p-2">
                    <CheckCircleIcon className="w-6 h-6 text-white" />
                  </div>
                </div>
              )}

              {/* Preview Button */}
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  openPreview(template.id)
                }}
                className="absolute top-2 left-2 bg-white bg-opacity-90 hover:bg-opacity-100 text-gray-700 text-xs font-medium px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200"
              >
                Preview
              </button>
            </div>

            {/* Template Info */}
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h4 className="text-sm font-medium text-gray-900 truncate flex-1">
                  {template.name}
                </h4>
                <div className="flex items-center space-x-1 ml-2 flex-shrink-0">
                  <StarIconSolid className="w-3 h-3 text-yellow-500" />
                  <span className="text-xs text-gray-600">{template.popularity}</span>
                </div>
              </div>
              
              <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                {template.description}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap gap-1 mb-3">
                {template.tags.slice(0, 3).map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600"
                  >
                    {tag}
                  </span>
                ))}
                {template.tags.length > 3 && (
                  <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                    +{template.tags.length - 3}
                  </span>
                )}
              </div>

              {/* Selection Indicator */}
              {selectedTemplateId === template.id && (
                <div className="flex items-center text-blue-600 text-sm font-medium">
                  <CheckCircleIcon className="w-4 h-4 mr-1" />
                  Selected
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* No Results */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <MagnifyingGlassIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600 mb-4">
            Try adjusting your search or selecting a different category
          </p>
          <button
            onClick={() => {
              setSearchQuery('')
              setSelectedCategory('all')
            }}
            className="btn-secondary"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
          <div className="bg-white rounded-xl max-w-4xl max-h-[90vh] overflow-hidden shadow-xl">
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Template Preview</h3>
              <button
                onClick={closePreview}
                className="btn-ghost p-2"
              >
                <span className="sr-only">Close</span>
                ×
              </button>
            </div>
            <div className="p-4">
              <img
                src={filteredTemplates.find(t => t.id === showPreview)?.previewUrl}
                alt="Template Preview"
                className="w-full h-auto rounded-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement
                  target.src = `https://via.placeholder.com/800x600/f3f4f6/6b7280?text=Preview+Not+Available`
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default TemplateSelector