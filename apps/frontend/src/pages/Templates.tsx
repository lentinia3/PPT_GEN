import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FolderIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  DocumentDuplicateIcon,
  StarIcon,
  TagIcon,
  ClockIcon,
  ChartBarIcon,
  PresentationChartBarIcon,
  PhotoIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline'
import { StarIcon as StarIconSolid } from '@heroicons/react/24/solid'
import { clsx } from 'clsx'

// Mock template data - in production, this would come from your backend
const mockTemplates = [
  {
    id: '1',
    name: 'Executive Summary',
    description: 'Professional template for executive presentations with data visualizations',
    category: 'Business',
    type: 'presentation',
    thumbnail: 'https://via.placeholder.com/400x300/3B82F6/FFFFFF?text=Executive+Summary',
    slides: 8,
    popularity: 95,
    lastUsed: '2024-01-15T10:30:00Z',
    createdAt: '2024-01-01T00:00:00Z',
    isFavorite: true,
    tags: ['executive', 'charts', 'professional'],
    compatibility: ['csv', 'excel', 'json'],
    features: ['AI Enhancement', 'Auto Charts', 'Smart Insights']
  },
  {
    id: '2',
    name: 'Sales Report',
    description: 'Comprehensive sales reporting template with KPI dashboards',
    category: 'Sales',
    type: 'report',
    thumbnail: 'https://via.placeholder.com/400x300/10B981/FFFFFF?text=Sales+Report',
    slides: 12,
    popularity: 88,
    lastUsed: '2024-01-14T15:45:00Z',
    createdAt: '2024-01-05T00:00:00Z',
    isFavorite: false,
    tags: ['sales', 'kpi', 'dashboard'],
    compatibility: ['csv', 'excel'],
    features: ['Revenue Tracking', 'Trend Analysis', 'Goal Comparison']
  },
  {
    id: '3',
    name: 'Marketing Campaign',
    description: 'Creative template for marketing campaign presentations',
    category: 'Marketing',
    type: 'presentation',
    thumbnail: 'https://via.placeholder.com/400x300/8B5CF6/FFFFFF?text=Marketing+Campaign',
    slides: 15,
    popularity: 76,
    lastUsed: '2024-01-12T09:20:00Z',
    createdAt: '2024-01-08T00:00:00Z',
    isFavorite: true,
    tags: ['marketing', 'creative', 'campaign'],
    compatibility: ['csv', 'json'],
    features: ['Visual Storytelling', 'Brand Integration', 'Social Media Ready']
  },
  {
    id: '4',
    name: 'Financial Analysis',
    description: 'Detailed financial reporting template with advanced analytics',
    category: 'Finance',
    type: 'report',
    thumbnail: 'https://via.placeholder.com/400x300/F59E0B/FFFFFF?text=Financial+Analysis',
    slides: 20,
    popularity: 82,
    lastUsed: '2024-01-10T14:15:00Z',
    createdAt: '2024-01-03T00:00:00Z',
    isFavorite: false,
    tags: ['finance', 'analytics', 'detailed'],
    compatibility: ['excel', 'csv'],
    features: ['Financial Ratios', 'Trend Analysis', 'Forecasting']
  },
  {
    id: '5',
    name: 'Project Status',
    description: 'Simple template for project status updates and milestones',
    category: 'Project Management',
    type: 'status',
    thumbnail: 'https://via.placeholder.com/400x300/EF4444/FFFFFF?text=Project+Status',
    slides: 6,
    popularity: 71,
    lastUsed: '2024-01-09T11:30:00Z',
    createdAt: '2024-01-12T00:00:00Z',
    isFavorite: false,
    tags: ['project', 'status', 'milestones'],
    compatibility: ['csv', 'json'],
    features: ['Timeline View', 'Progress Tracking', 'Risk Assessment']
  },
  {
    id: '6',
    name: 'Blank Canvas',
    description: 'Minimal template for custom presentations',
    category: 'General',
    type: 'blank',
    thumbnail: 'https://via.placeholder.com/400x300/6B7280/FFFFFF?text=Blank+Canvas',
    slides: 3,
    popularity: 45,
    lastUsed: null,
    createdAt: '2024-01-01T00:00:00Z',
    isFavorite: false,
    tags: ['blank', 'minimal', 'custom'],
    compatibility: ['csv', 'excel', 'json'],
    features: ['Full Customization', 'All Data Types', 'Flexible Layout']
  }
]

const categories = ['All', 'Business', 'Sales', 'Marketing', 'Finance', 'Project Management', 'General']

const Templates: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [sortBy, setSortBy] = useState<'popularity' | 'recent' | 'name'>('popularity')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [favorites, setFavorites] = useState<Set<string>>(
    new Set(mockTemplates.filter(t => t.isFavorite).map(t => t.id))
  )

  const filteredTemplates = mockTemplates
    .filter(template => 
      (selectedCategory === 'All' || template.category === selectedCategory) &&
      (!searchQuery || 
        template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        template.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    )
    .sort((a, b) => {
      switch (sortBy) {
        case 'recent':
          const aDate = a.lastUsed ? new Date(a.lastUsed) : new Date(0)
          const bDate = b.lastUsed ? new Date(b.lastUsed) : new Date(0)
          return bDate.getTime() - aDate.getTime()
        case 'name':
          return a.name.localeCompare(b.name)
        case 'popularity':
        default:
          return b.popularity - a.popularity
      }
    })

  const toggleFavorite = (templateId: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev)
      if (newFavorites.has(templateId)) {
        newFavorites.delete(templateId)
      } else {
        newFavorites.add(templateId)
      }
      return newFavorites
    })
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never used'
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(dateString))
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'presentation':
        return PresentationChartBarIcon
      case 'report':
        return ChartBarIcon
      case 'status':
        return DocumentTextIcon
      case 'blank':
        return PhotoIcon
      default:
        return DocumentDuplicateIcon
    }
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Template Library</h1>
            <p className="text-gray-600 mt-1">Choose from professional templates to create stunning presentations</p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="btn-secondary inline-flex items-center">
              <PlusIcon className="w-4 h-4 mr-2" />
              Create Template
            </button>
            <Link to="/create" className="btn-primary inline-flex items-center">
              <PlusIcon className="w-4 h-4 mr-2" />
              Use Template
            </Link>
          </div>
        </div>

        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="card p-4">
            <div className="flex items-center">
              <FolderIcon className="w-8 h-8 text-blue-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{mockTemplates.length}</p>
                <p className="text-sm text-gray-600">Total Templates</p>
              </div>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-center">
              <StarIconSolid className="w-8 h-8 text-yellow-500 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{favorites.size}</p>
                <p className="text-sm text-gray-600">Favorites</p>
              </div>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-center">
              <ClockIcon className="w-8 h-8 text-green-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {mockTemplates.filter(t => t.lastUsed).length}
                </p>
                <p className="text-sm text-gray-600">Recently Used</p>
              </div>
            </div>
          </div>
          <div className="card p-4">
            <div className="flex items-center">
              <TagIcon className="w-8 h-8 text-purple-600 mr-3" />
              <div>
                <p className="text-2xl font-bold text-gray-900">{categories.length - 1}</p>
                <p className="text-sm text-gray-600">Categories</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Search */}
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search templates by name, description, or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-11 pr-4"
            />
          </div>

          {/* Category Filter */}
          <div className="flex flex-wrap gap-2">
            {categories.map(category => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={clsx(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                  selectedCategory === category
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                {category}
                {category !== 'All' && (
                  <span className="ml-2 text-xs bg-white/20 rounded-full px-2 py-0.5">
                    {mockTemplates.filter(t => t.category === category).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-4">
            {/* Sort */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="input-field pr-10 appearance-none cursor-pointer min-w-[140px]"
              >
                <option value="popularity">Most Popular</option>
                <option value="recent">Recently Used</option>
                <option value="name">Name (A-Z)</option>
              </select>
              <FunnelIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            </div>

            {/* View Mode */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('grid')}
                className={clsx(
                  'p-2 rounded-md transition-all duration-200',
                  viewMode === 'grid' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600'
                )}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={clsx(
                  'p-2 rounded-md transition-all duration-200',
                  viewMode === 'list' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-600'
                )}
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Templates Grid/List */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => {
            const TypeIcon = getTypeIcon(template.type)
            return (
              <div key={template.id} className="card-elevated overflow-hidden group hover-lift">
                {/* Thumbnail */}
                <div className="relative aspect-video bg-gray-100 overflow-hidden">
                  <img
                    src={template.thumbnail}
                    alt={template.name}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  
                  {/* Favorite Button */}
                  <button
                    onClick={() => toggleFavorite(template.id)}
                    className="absolute top-3 right-3 p-2 bg-white/90 rounded-full shadow-lg hover:bg-white transition-all duration-200"
                  >
                    {favorites.has(template.id) ? (
                      <StarIconSolid className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <StarIcon className="w-4 h-4 text-gray-400" />
                    )}
                  </button>

                  {/* Popularity Badge */}
                  <div className="absolute top-3 left-3 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
                    {template.popularity}% popular
                  </div>

                  {/* Actions Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center space-x-2">
                    <Link
                      to={`/create?template=${template.id}`}
                      className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
                      title="Use Template"
                    >
                      <PlusIcon className="w-5 h-5 text-gray-700" />
                    </Link>
                    <button
                      className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
                      title="Preview"
                    >
                      <EyeIcon className="w-5 h-5 text-gray-700" />
                    </button>
                    <button
                      className="p-3 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200"
                      title="Customize"
                    >
                      <PencilIcon className="w-5 h-5 text-gray-700" />
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <TypeIcon className="w-5 h-5 text-gray-600" />
                      <h3 className="text-lg font-semibold text-gray-900">
                        {template.name}
                      </h3>
                    </div>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                      {template.slides} slides
                    </span>
                  </div>

                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {template.description}
                  </p>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {template.tags.slice(0, 3).map(tag => (
                      <span
                        key={tag}
                        className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Features */}
                  <div className="mb-4">
                    <p className="text-xs font-medium text-gray-700 mb-2">Key Features:</p>
                    <div className="space-y-1">
                      {template.features.slice(0, 2).map(feature => (
                        <div key={feature} className="flex items-center text-xs text-gray-600">
                          <div className="w-1 h-1 bg-blue-500 rounded-full mr-2"></div>
                          {feature}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-4 border-t border-gray-200">
                    <div className="flex items-center">
                      <ClockIcon className="w-3 h-3 mr-1" />
                      {formatDate(template.lastUsed)}
                    </div>
                    <span className="bg-gray-100 px-2 py-1 rounded-full">
                      {template.category}
                    </span>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTemplates.map((template) => {
            const TypeIcon = getTypeIcon(template.type)
            return (
              <div key={template.id} className="card-elevated p-6 hover-lift">
                <div className="flex items-center space-x-6">
                  {/* Thumbnail */}
                  <div className="w-24 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                    <img
                      src={template.thumbnail}
                      alt={template.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <TypeIcon className="w-4 h-4 text-gray-600" />
                          <h3 className="text-lg font-semibold text-gray-900">
                            {template.name}
                          </h3>
                          <button
                            onClick={() => toggleFavorite(template.id)}
                            className="p-1 hover:bg-gray-100 rounded transition-colors"
                          >
                            {favorites.has(template.id) ? (
                              <StarIconSolid className="w-4 h-4 text-yellow-500" />
                            ) : (
                              <StarIcon className="w-4 h-4 text-gray-400" />
                            )}
                          </button>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>{template.slides} slides</span>
                          <span>{template.popularity}% popularity</span>
                          <span>{formatDate(template.lastUsed)}</span>
                          <span className="bg-gray-100 px-2 py-1 rounded-full">{template.category}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2 ml-4">
                        <Link
                          to={`/create?template=${template.id}`}
                          className="btn-primary text-sm"
                        >
                          Use Template
                        </Link>
                        <button className="btn-ghost text-sm p-2">
                          <EyeIcon className="w-4 h-4" />
                        </button>
                        <button className="btn-ghost text-sm p-2">
                          <PencilIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Empty State */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <FolderIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600 mb-6">
            {searchQuery 
              ? `No templates match "${searchQuery}"`
              : `No templates in ${selectedCategory} category`
            }
          </p>
          <button
            onClick={() => {
              setSearchQuery('')
              setSelectedCategory('All')
            }}
            className="btn-secondary"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  )
}

export default Templates