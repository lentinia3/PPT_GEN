// Utility functions for managing localStorage data

export interface UserPreferences {
  uiMode: 'basic' | 'advanced' | 'expert'
  theme: 'light' | 'dark' | 'auto'
  isFirstTime: boolean
  hasSeenWelcome: boolean
  hasCompletedTour: boolean
  defaultGenerationSettings: {
    includeImages: boolean
    includeCharts: boolean
    tone: string
    language: string
  }
}

export interface RecentPresentation {
  id: string
  title: string
  updatedAt: string
}

// Default preferences
const DEFAULT_PREFERENCES: UserPreferences = {
  uiMode: 'basic',
  theme: 'light',
  isFirstTime: true,
  hasSeenWelcome: false,
  hasCompletedTour: false,
  defaultGenerationSettings: {
    includeImages: true,
    includeCharts: true,
    tone: 'professional',
    language: 'en'
  }
}

// Storage keys
const STORAGE_KEYS = {
  USER_PREFERENCES: 'ppt_generator_user_preferences',
  RECENT_PRESENTATIONS: 'ppt_generator_recent_presentations',
  API_MODE: 'ppt_generator_api_mode'
} as const

/**
 * Safe localStorage access with fallback
 */
const safeLocalStorage = {
  getItem: (key: string): string | null => {
    try {
      return localStorage.getItem(key)
    } catch (error) {
      console.warn('Failed to read from localStorage:', error)
      return null
    }
  },
  setItem: (key: string, value: string): void => {
    try {
      localStorage.setItem(key, value)
    } catch (error) {
      console.warn('Failed to write to localStorage:', error)
    }
  },
  removeItem: (key: string): void => {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.warn('Failed to remove from localStorage:', error)
    }
  }
}

/**
 * Get user preferences with defaults
 */
export const getUserPreferences = (): UserPreferences => {
  try {
    const stored = safeLocalStorage.getItem(STORAGE_KEYS.USER_PREFERENCES)
    if (!stored) {
      return DEFAULT_PREFERENCES
    }
    
    const parsed = JSON.parse(stored)
    // Merge with defaults to handle missing properties
    return { ...DEFAULT_PREFERENCES, ...parsed }
  } catch (error) {
    console.warn('Failed to parse user preferences:', error)
    return DEFAULT_PREFERENCES
  }
}

/**
 * Save user preferences
 */
export const setUserPreferences = (preferences: Partial<UserPreferences>): void => {
  try {
    const current = getUserPreferences()
    const updated = { ...current, ...preferences }
    safeLocalStorage.setItem(STORAGE_KEYS.USER_PREFERENCES, JSON.stringify(updated))
  } catch (error) {
    console.warn('Failed to save user preferences:', error)
  }
}

/**
 * Check if user is first-time
 */
export const isFirstTimeUser = (): boolean => {
  const preferences = getUserPreferences()
  return preferences.isFirstTime
}

/**
 * Mark user as no longer first-time
 */
export const markUserAsReturning = (): void => {
  setUserPreferences({ isFirstTime: false })
}

/**
 * Check if user has seen welcome screen
 */
export const hasSeenWelcome = (): boolean => {
  const preferences = getUserPreferences()
  return preferences.hasSeenWelcome
}

/**
 * Mark welcome screen as seen
 */
export const markWelcomeAsSeen = (): void => {
  setUserPreferences({ hasSeenWelcome: true })
}

/**
 * Check if user has completed tour
 */
export const hasCompletedTour = (): boolean => {
  const preferences = getUserPreferences()
  return preferences.hasCompletedTour
}

/**
 * Mark tour as completed
 */
export const markTourAsCompleted = (): void => {
  setUserPreferences({ hasCompletedTour: true })
}

/**
 * Get recent presentations
 */
export const getRecentPresentations = (): RecentPresentation[] => {
  try {
    const stored = safeLocalStorage.getItem(STORAGE_KEYS.RECENT_PRESENTATIONS)
    if (!stored) {
      return []
    }
    return JSON.parse(stored)
  } catch (error) {
    console.warn('Failed to parse recent presentations:', error)
    return []
  }
}

/**
 * Add presentation to recent list
 */
export const addToRecentPresentations = (presentation: RecentPresentation): void => {
  try {
    const recent = getRecentPresentations()
    
    // Remove if already exists
    const filtered = recent.filter(p => p.id !== presentation.id)
    
    // Add to beginning
    const updated = [presentation, ...filtered]
    
    // Keep only last 10
    const limited = updated.slice(0, 10)
    
    safeLocalStorage.setItem(STORAGE_KEYS.RECENT_PRESENTATIONS, JSON.stringify(limited))
  } catch (error) {
    console.warn('Failed to add to recent presentations:', error)
  }
}

/**
 * Remove presentation from recent list
 */
export const removeFromRecentPresentations = (presentationId: string): void => {
  try {
    const recent = getRecentPresentations()
    const filtered = recent.filter(p => p.id !== presentationId)
    safeLocalStorage.setItem(STORAGE_KEYS.RECENT_PRESENTATIONS, JSON.stringify(filtered))
  } catch (error) {
    console.warn('Failed to remove from recent presentations:', error)
  }
}

/**
 * Clear all recent presentations
 */
export const clearRecentPresentations = (): void => {
  safeLocalStorage.removeItem(STORAGE_KEYS.RECENT_PRESENTATIONS)
}

/**
 * Get API mode (normal or mock)
 */
export const getApiMode = (): 'normal' | 'mock' => {
  const stored = safeLocalStorage.getItem(STORAGE_KEYS.API_MODE)
  // Default to normal mode for real backend connectivity
  return stored === 'mock' ? 'mock' : 'normal'
}

/**
 * Set API mode
 */
export const setApiMode = (mode: 'normal' | 'mock'): void => {
  safeLocalStorage.setItem(STORAGE_KEYS.API_MODE, mode)
}

/**
 * Toggle API mode between normal and mock
 */
export const toggleApiMode = (): 'normal' | 'mock' => {
  const current = getApiMode()
  const newMode = current === 'normal' ? 'mock' : 'normal'
  setApiMode(newMode)
  console.log(`API mode switched to: ${newMode}`)
  return newMode
}

/**
 * Clear all localStorage data (for testing/debugging)
 */
export const clearAllData = (): void => {
  Object.values(STORAGE_KEYS).forEach(key => {
    safeLocalStorage.removeItem(key)
  })
}

/**
 * Get all stored data (for debugging)
 */
export const getAllStoredData = () => {
  return {
    userPreferences: getUserPreferences(),
    recentPresentations: getRecentPresentations(),
    apiMode: getApiMode()
  }
}

// Export constants for external use
export const STORAGE_KEYS_EXPORT = STORAGE_KEYS
export const DEFAULT_PREFERENCES_EXPORT = DEFAULT_PREFERENCES