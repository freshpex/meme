import { Component } from 'react';
import { clearAuthData } from '../lib/auth-helpers';
import { FaExclamationTriangle, FaHome, FaSignInAlt } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  isAuthError: boolean;
}

/**
 * Custom ErrorBoundary component to handle React errors
 * Specifically handles authentication context errors
 */
class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      isAuthError: false
    };
  }

  static getDerivedStateFromError(error: Error): State {
    // Check if it's an auth context error
    const isAuthError = error.message.includes('useAuth') || 
                        error.message.includes('AuthProvider');
    
    // If it's an auth error, try to clear the auth data
    if (isAuthError) {
      try {
        clearAuthData();
        console.log('Auth data cleared due to auth context error');
      } catch (e) {
        console.error('Failed to clear auth data:', e);
      }
    }
    
    return {
      hasError: true,
      error,
      isAuthError
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by ErrorBoundary:', error);
    console.error('Component stack:', errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
          <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg p-8 text-center">
            <FaExclamationTriangle className="text-amber-500 text-5xl mx-auto mb-6" />
            <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
            
            {this.state.isAuthError ? (
              <>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  We encountered an issue with your authentication session.
                </p>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Your session data has been reset. Please sign in again.
                </p>
                <div className="flex flex-col md:flex-row justify-center gap-4">
                  <Link
                    to="/login"
                    className="flex items-center justify-center gap-2 bg-primary text-white py-2 px-6 rounded-lg hover:bg-opacity-90"
                    onClick={() => window.location.href = '/login'}
                  >
                    <FaSignInAlt /> Sign In Again
                  </Link>
                  <Link
                    to="/"
                    className="flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 py-2 px-6 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                    onClick={() => window.location.href = '/'}
                  >
                    <FaHome /> Go Home
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  We've encountered an unexpected error. Please try refreshing the page or returning to the home page.
                </p>
                <div className="flex flex-col md:flex-row justify-center gap-4">
                  <button
                    className="flex items-center justify-center gap-2 bg-primary text-white py-2 px-6 rounded-lg hover:bg-opacity-90"
                    onClick={() => window.location.reload()}
                  >
                    Refresh Page
                  </button>
                  <Link
                    to="/"
                    className="flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 py-2 px-6 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    <FaHome /> Go Home
                  </Link>
                </div>
              </>
            )}
            
            <div className="mt-8 pt-4 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400">
              Error details: {this.state.error?.message || 'Unknown error'}
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
