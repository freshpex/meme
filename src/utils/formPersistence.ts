/**
 * Form state persistence utility for admin dashboard
 * Saves form data to localStorage to prevent data loss when switching tabs
 */

const STORAGE_PREFIX = 'memeverse_admin_form_';
const STORAGE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

interface StorageItem<T> {
  data: T;
  timestamp: number;
  contentType: string;
}

export function saveFormData<T>(contentType: string, formData: T): void {
  try {
    const storageKey = `${STORAGE_PREFIX}${contentType}`;
    const item: StorageItem<T> = {
      data: formData,
      timestamp: Date.now(),
      contentType
    };
    localStorage.setItem(storageKey, JSON.stringify(item));
  } catch (error) {
    console.warn('Failed to save form data to localStorage:', error);
  }
}

export function loadFormData<T>(contentType: string): T | null {
  try {
    const storageKey = `${STORAGE_PREFIX}${contentType}`;
    const stored = localStorage.getItem(storageKey);
    
    if (!stored) {
      return null;
    }

    const item: StorageItem<T> = JSON.parse(stored);
    
    // Check if data has expired
    if (Date.now() - item.timestamp > STORAGE_EXPIRY) {
      localStorage.removeItem(storageKey);
      return null;
    }

    return item.data;
  } catch (error) {
    console.warn('Failed to load form data from localStorage:', error);
    return null;
  }
}

export function clearFormData(contentType: string): void {
  try {
    const storageKey = `${STORAGE_PREFIX}${contentType}`;
    localStorage.removeItem(storageKey);
  } catch (error) {
    console.warn('Failed to clear form data from localStorage:', error);
  }
}

export function hasFormData(contentType: string): boolean {
  return loadFormData(contentType) !== null;
}

export function clearAllFormData(): void {
  try {
    const keys = Object.keys(localStorage);
    keys.forEach(key => {
      if (key.startsWith(STORAGE_PREFIX)) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.warn('Failed to clear all form data:', error);
  }
}

/**
 * Hook for automatic form persistence
 */
export function useFormPersistence<T extends Record<string, any>>(
  contentType: string,
  formData: T,
  setFormData: (data: T) => void
) {
  // Save to localStorage whenever formData changes
  const saveData = () => {
    if (Object.keys(formData).length > 0) {
      saveFormData(contentType, formData);
    }
  };

  // Load saved data on mount
  const loadData = () => {
    const savedData = loadFormData<T>(contentType);
    if (savedData && Object.keys(savedData).length > 0) {
      setFormData(savedData);
      return true;
    }
    return false;
  };

  // Clear saved data
  const clearData = () => {
    clearFormData(contentType);
  };

  return { saveData, loadData, clearData, hasData: hasFormData(contentType) };
}

/**
 * Auto-save form data on input changes
 */
export function setupAutoSave<T extends Record<string, any>>(
  contentType: string,
  formData: T,
  debounceMs: number = 1000
): () => void {
  let timeoutId: NodeJS.Timeout;

  const saveDataFn = () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      saveFormData(contentType, formData);
    }, debounceMs);
  };

  // Auto-save on next tick
  saveDataFn();

  // Return cleanup function
  return () => {
    clearTimeout(timeoutId);
  };
}