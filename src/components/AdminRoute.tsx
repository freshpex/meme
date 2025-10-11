import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';

const AdminRoute = () => {
  const { user, isAdmin, isLoading } = useAuth();

  // Redirect admins to external dashboard
  useEffect(() => {
    if (user && isAdmin) {
      // Show a message and redirect to external admin dashboard
      window.location.href = 'https://tablouadmin.vercel.app/';
    }
  }, [user, isAdmin]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[70vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (isAdmin) {
    // Show message while redirecting to external dashboard
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-6 px-4">
        <div className="text-center max-w-md">
          <h1 className="text-3xl font-bold mb-4 text-primary">Admin Access Detected</h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 mb-6">
            You are an admin user. Redirecting you to the admin dashboard...
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-500">
            You will need to login on the next page at{' '}
            <a 
              href="https://tablouadmin.vercel.app/" 
              className="text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              tablouadmin.vercel.app
            </a>
          </p>
        </div>
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Non-admin users trying to access admin routes
  return <Navigate to="/" replace />;
};

export default AdminRoute;