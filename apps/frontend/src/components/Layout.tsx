import React, { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { 
  PresentationChartBarIcon,
  HomeIcon,
  PlusIcon,
  Cog6ToothIcon,
  QuestionMarkCircleIcon,
  ChartBarIcon,
  DocumentDuplicateIcon,
  FolderIcon,
  UserGroupIcon,
  CpuChipIcon,
  CloudArrowUpIcon,
  BellIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import { clsx } from 'clsx'

interface NavItemProps {
  to: string
  icon: React.ComponentType<{ className?: string }>
  children: React.ReactNode
  exact?: boolean
}

function NavItem({ to, icon: Icon, children, exact = false }: NavItemProps) {
  const location = useLocation()
  const isActive = exact 
    ? location.pathname === to 
    : location.pathname.startsWith(to)

  return (
    <Link
      to={to}
      className={clsx(
        'flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-600'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      )}
    >
      <Icon className="w-5 h-5 mr-3" />
      {children}
    </Link>
  )
}

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-gray-600 bg-opacity-75 transition-opacity z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      
      {/* Header */}
      <header className="glass-card sticky top-0 z-50 border-b border-gray-200/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Mobile menu button */}
            <button
              className="lg:hidden btn-ghost p-2 mr-2"
              onClick={() => setSidebarOpen(true)}
            >
              <Bars3Icon className="w-6 h-6" />
            </button>
            
            {/* Logo */}
            <div className="flex items-center">
              <Link to="/dashboard" className="flex items-center group">
                <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center mr-3 group-hover:scale-105 transition-transform duration-200">
                  <PresentationChartBarIcon className="w-6 h-6 text-white" />
                </div>
                <div className="hidden sm:block">
                  <span className="text-xl font-bold text-gradient-primary">PPT Generator</span>
                  <p className="text-xs text-gray-500 -mt-1">AI-Powered Presentations</p>
                </div>
              </Link>
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-3">
              <Link
                to="/create"
                className="btn-primary-large hidden sm:inline-flex items-center"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                New Presentation
              </Link>
              
              <Link
                to="/create"
                className="btn-primary sm:hidden p-3"
                title="New Presentation"
              >
                <PlusIcon className="w-5 h-5" />
              </Link>
              
              {/* Notifications */}
              <button className="btn-ghost p-2 relative">
                <BellIcon className="w-5 h-5" />
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-xs text-white font-bold">2</span>
                </span>
              </button>
              
              {/* Settings */}
              <button className="btn-ghost p-2">
                <Cog6ToothIcon className="w-5 h-5" />
              </button>
              
              {/* Help */}
              <button className="btn-ghost p-2">
                <QuestionMarkCircleIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Desktop Sidebar */}
        <aside className={clsx(
          'fixed inset-y-0 left-0 z-50 w-64 glass-sidebar min-h-screen pt-16 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 lg:pt-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}>
          <nav className="p-6 space-y-6 h-full overflow-y-auto scrollbar-thin">
            {/* Primary Navigation */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Overview
              </h3>
              <NavItem to="/dashboard" icon={HomeIcon} exact>
                Dashboard
              </NavItem>
              <NavItem to="/analytics" icon={ChartBarIcon}>
                Analytics
              </NavItem>
            </div>

            {/* Create & Manage */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                Create & Manage
              </h3>
              <NavItem to="/create" icon={PlusIcon}>
                New Presentation
              </NavItem>
              <NavItem to="/presentations" icon={DocumentDuplicateIcon}>
                All Presentations
              </NavItem>
              <NavItem to="/templates" icon={FolderIcon}>
                Templates
              </NavItem>
              <NavItem to="/data-sources" icon={CloudArrowUpIcon}>
                Data Sources
              </NavItem>
            </div>

            {/* AI & Automation */}
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                AI Tools
              </h3>
              <NavItem to="/ai-insights" icon={CpuChipIcon}>
                AI Insights
              </NavItem>
              <NavItem to="/batch-processing" icon={UserGroupIcon}>
                Batch Processing
              </NavItem>
            </div>
          </nav>

          {/* Recent Projects (placeholder) */}
          <div className="px-6 pt-6">
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
              Recent Projects
            </h3>
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center px-3 py-2 text-sm text-gray-600 rounded-lg hover:bg-white/50 cursor-pointer transition-colors duration-200">
                  <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full mr-3"></div>
                  <span className="truncate font-medium">Q{i} Report 2024</span>
                </div>
              ))}
            </div>
          </div>
          
          {/* Mobile sidebar close button */}
          <div className="lg:hidden absolute top-4 right-4">
            <button
              onClick={() => setSidebarOpen(false)}
              className="btn-ghost p-2"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-0 min-h-[calc(100vh-4rem)] transition-all duration-300">
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}