import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState, useEffect } from 'react';
import { clearAuthData } from '../lib/auth-helpers';

const UserRoute = () => {
  const { user, isLoading, refreshSession } = useAuth();
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const navigate = useNavigate();
  
  // Try to refresh session when loading
  useEffect(() => {
    if (isLoading && !isRefreshing) {
      const attemptRefresh = async () => {
        setIsRefreshing(true);
        await refreshSession();
        setIsRefreshing(false);
      };
      
      attemptRefresh();
    }
  }, [isLoading, refreshSession]);
  
  // Set a timeout to prevent infinite loading
  useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        setLoadingTimeout(true);
      }, 8000); // Extended timeout for refresh attempts
      
      return () => clearTimeout(timer);
    }
  }, [isLoading]);
  
  // If loading times out, show a message and option to continue
  if (loadingTimeout) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[70vh] p-4 text-center">
        <p className="text-xl font-bold mb-4">Session Issue</p>
        <p className="mb-4">Loading is taking longer than expected.</p>
        <p className="mb-4">You can try refreshing your session or login again.</p>
        <div className="flex flex-col md:flex-row gap-4">
          <button 
            onClick={async () => {
              setLoadingTimeout(false);
              // Try manual refresh first
              const success = await refreshSession();
              if (!success) {
                clearAuthData();
                navigate('/login', { replace: true });
              }
            }}
            className="px-4 py-2 bg-primary text-white rounded-md hover:bg-opacity-90"
          >
            Refresh Session
          </button>
          <button 
            onClick={() => {
              clearAuthData();
              navigate('/login', { replace: true });
            }}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            Go to Login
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