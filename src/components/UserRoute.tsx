import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect, useRef } from 'react';
import { clearAuthData, checkSupabaseConnection, robustTokenRefresh, hasStaleSession } from '../lib/auth-helpers';

const UserRoute = () => {
  const authContext = useAuth();
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [connectionError, setConnectionError] = useState(false);
  const navigate = useNavigate();
  const hasRedirected = useRef(false);
  
  // Safely destructure auth context with fallbacks
  const { user, isLoading } = authContext || {
    user: null,
    isLoading: true
  };
    // Check for connection status and session validity
  useEffect(() => {
    if (isLoading) {
      // Try to recover session first if needed
      const attemptSessionRecovery = async () => {
        // Check if we have a stale session
        const isStale = await hasStaleSession();
        if (isStale) {
          console.log('UserRoute detected stale session, attempting to refresh');
          const { success } = await robustTokenRefresh();
          if (!success) {
            // If refresh fails, we'll handle it through the normal flow
            console.log('Session refresh failed in UserRoute');
          }
        }
      };
      
      attemptSessionRecovery();
      
      // Only check connection if we're in a loading state for more than 2 seconds
      // This prevents unnecessary API calls on quick loads
      const connectionCheckTimer = setTimeout(async () => {
        // Use our helper function to check connection
        const { isConnected } = await checkSupabaseConnection();
        if (!isConnected) {
          setConnectionError(true);
        }
      }, 2000);
      
      // Set a timeout as fallback to prevent infinite loading
      const loadingTimer = setTimeout(() => {
        setLoadingTimeout(true);
        // If we hit the timeout, make sure we're not stuck in a loop
        if (!hasRedirected.current && !user) {
          hasRedirected.current = true;
          // Clear any stale auth data
          clearAuthData();
        }
      }, 8000); // Extended timeout to 8 seconds
      
      return () => {
        clearTimeout(connectionCheckTimer);
        clearTimeout(loadingTimer);
      };
    } else {
      // Reset states when not loading
      setLoadingTimeout(false);
      setConnectionError(false);
    }
  }, [isLoading, user]);
    // Handle connection errors or timeouts
  if (connectionError || loadingTimeout) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[70vh] p-4 text-center">
        <p className="text-xl font-bold mb-4">Connection Issue</p>
        <p className="mb-4">We're having trouble connecting to our services.</p>
        <p className="mb-4 text-gray-600 dark:text-gray-400">
          {connectionError ? "There was a problem connecting to the server." : "Loading is taking longer than expected."}
        </p>
        <div className="flex flex-col md:flex-row gap-4">
          <button            onClick={() => {
              // Use our helper to clear all auth data
              clearAuthData();
              // Use replace to prevent back navigation to this error state
              navigate('/login', { replace: true, state: { authReset: true } });
            }}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-opacity-90"
          >
            Sign In Again
          </button>
          <button
            onClick={() => {
              // Clear potential error states but don't clear auth
              setConnectionError(false);
              setLoadingTimeout(false);
              // Navigate to home page instead of hard reload
              navigate('/', { replace: true });
            }}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    // Redirect to login with the current path in location state
    return <Navigate to="/login" state={{ from: window.location.pathname }} replace />;
  }

  return <Outlet />;
};

export default UserRoute;