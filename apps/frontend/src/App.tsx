import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import CreatePresentationFixed from './pages/CreatePresentationFixed'
import Analytics from './pages/Analytics'
import Templates from './pages/Templates'
import DataSources from './pages/DataSources'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  return (
    <div className="App">
      <Routes>
        {/* Default route redirects to dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        
        {/* Main layout with nested routes */}
        <Route path="/" element={<Layout />}>
          {/* Dashboard - Main landing page */}
          <Route path="dashboard" element={
            <ErrorBoundary>
              <Dashboard />
            </ErrorBoundary>
          } />
          
          {/* Analytics page */}
          <Route path="analytics" element={<Analytics />} />
          
          {/* Create presentation workflow */}
          <Route path="create" element={<CreatePresentationFixed />} />
          
          {/* Presentation details/edit page */}
          <Route path="presentation/:id" element={<CreatePresentationFixed />} />
          
          {/* All presentations list */}
          <Route path="presentations" element={<Dashboard />} />
          
          {/* Template management */}
          <Route path="templates" element={<Templates />} />
          
          {/* Data source management */}
          <Route path="data-sources" element={<DataSources />} />
          
          {/* AI-related pages */}
          <Route path="ai-insights" element={<Analytics />} />
          <Route path="batch-processing" element={<Dashboard />} />
        </Route>
        
        {/* Catch-all route */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </div>
  )
}

export default App