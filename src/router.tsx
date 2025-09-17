import { createBrowserRouter } from 'react-router-dom';
import type { RouteObject } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home';
import Memes from './pages/Memes';
import MemeDetail from './pages/MemeDetail';
import Animations from './pages/Animations';
import AnimationDetail from './pages/AnimationDetail';
import Comics from './pages/Comics';
import ComicDetail from './pages/ComicDetail';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';
import Login from './pages/Login';
import Register from './pages/Register';
import UserProfile from './pages/UserProfile';
import AdminRoute from './components/AdminRoute';
import UserRoute from './components/UserRoute';

const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: 'memes', element: <Memes /> },
      { path: 'memes/:id', element: <MemeDetail /> },
      { path: 'animations', element: <Animations /> },
      { path: 'animations/:id', element: <AnimationDetail /> },
      { path: 'comics', element: <Comics /> },
      { path: 'comics/:id', element: <ComicDetail /> },
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      { 
        element: <AdminRoute />,
        children: [
          { path: 'admin', element: <AdminDashboard /> }
        ]
      },
      {
        element: <UserRoute />,
        children: [
          { path: 'profile', element: <UserProfile /> }
        ]
      },
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const router = createBrowserRouter(routes);

export default router;