// Integration test script to validate the updated Dashboard and API connections

import { apiService, checkApiConnection } from './services/api'
import { getUserPreferences, setUserPreferences, isFirstTimeUser, toggleApiMode } from './utils/localStorage'

// Test utility functions
const testLocalStorage = () => {
  console.log('=== Testing localStorage utilities ===')
  
  // Test user preferences
  console.log('Initial preferences:', getUserPreferences())
  
  // Test first-time user check
  console.log('Is first time user:', isFirstTimeUser())
  
  // Update preferences
  setUserPreferences({ uiMode: 'advanced', theme: 'dark' })
  console.log('Updated preferences:', getUserPreferences())
  
  // Test API mode toggle
  console.log('Current API mode:', apiService.getCurrentMode())
  const newMode = toggleApiMode()
  console.log('Toggled to API mode:', newMode)
}

const testApiConnection = async () => {
  console.log('\\n=== Testing API connection ===')
  
  try {
    // Check API connection status
    const connectionStatus = await checkApiConnection()
    console.log('Connection status:', connectionStatus)
    
    // Test health check
    const health = await apiService.healthCheck()
    console.log('Health check:', health)
    
    // Test presentations endpoint
    const presentations = await apiService.getPresentations()
    console.log('Presentations loaded:', presentations.data.length, 'items')
    
  } catch (error) {
    console.error('API test failed:', error)
  }
}

const runIntegrationTests = async () => {
  console.log('🚀 Starting PPT Generator Integration Tests')
  
  testLocalStorage()
  await testApiConnection()
  
  console.log('\\n✅ Integration tests completed')
  console.log('\\n📝 Next steps:')
  console.log('1. Start the frontend: npm run dev')
  console.log('2. Open browser and navigate to dashboard')
  console.log('3. Check browser console for API mode and status')
  console.log('4. For backend testing, start backend on port 8000')
  console.log('5. Toggle API mode with: toggleApiMode() in browser console')
}

// Export for browser console testing
if (typeof window !== 'undefined') {
  (window as any).testIntegration = runIntegrationTests
  (window as any).toggleApiMode = toggleApiMode
  (window as any).checkApiConnection = checkApiConnection
}

export { runIntegrationTests, testLocalStorage, testApiConnection }