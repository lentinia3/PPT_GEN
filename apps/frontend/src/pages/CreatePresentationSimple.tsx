import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const CreatePresentationSimple: React.FC = () => {
  const navigate = useNavigate()
  const [currentStep, setCurrentStep] = useState(0)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <div className="bg-white/80 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-gray-600 hover:text-gray-900"
            >
              ← Back to Dashboard
            </button>

            <div className="text-center">
              <h1 className="text-2xl font-bold">Create Presentation</h1>
              <p className="text-sm text-gray-600 mt-1">
                Step {currentStep + 1} of 6
              </p>
            </div>

            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">Template-First Workflow</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <h2 className="text-xl font-semibold mb-4">Upload Master Template</h2>
          <p className="text-gray-600 mb-6">
            Upload your master PowerPoint (.pptx) template. The system will attempt to extract
            placeholders like {'{{PlaceholderName}}'}.
          </p>
          
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center">
            <div className="text-4xl mb-4">📄</div>
            <p className="text-lg font-medium text-gray-900 mb-2">Click to upload or drag and drop</p>
            <p className="text-sm text-gray-500">
              Accepts .pptx files<br />
              Accepted types: .pptx,.application/vnd.openxml/formats-officedocument.presentationml.presentation
            </p>
            
            <button 
              onClick={() => setCurrentStep(1)}
              className="mt-6 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:shadow-lg transition-all"
            >
              Next: Review Placeholders →
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CreatePresentationSimple