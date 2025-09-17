// Types for the application
export type User = {
  id: string;
  email: string;
  role: 'admin' | 'user';
};

// Route types
export type Route = {
  path: string;
  element: React.ReactNode;
  children?: Route[];
};

// Theme type
export type Theme = 'light' | 'dark';