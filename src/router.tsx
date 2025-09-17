import { createBrowserRouter } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Memes from './pages/Memes';
import Animations from './pages/Animations';
import Comics from './pages/Comics';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import AdminRoute from './components/AdminRoute';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'memes', element: <Memes /> },
      { path: 'animations', element: <Animations /> },
      { path: 'comics', element: <Comics /> },
      { path: 'login', element: <Login /> },
      { 
        element: <AdminRoute />,
        children: [
          { path: 'admin', element: <AdminDashboard /> }
        ]
      },
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const router = createBrowserRouter(routes);

export default router;