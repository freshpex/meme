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
import News from './pages/News';
import NewsDetail from './pages/NewsDetail';
import Movies from './pages/Movies';
import MovieDetail from './pages/MovieDetail';
import Series from './pages/Series';
import SeriesDetail from './pages/SeriesDetail';
import Anime from './pages/Anime';
import AnimeDetail from './pages/AnimeDetail';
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
      
      // Existing content routes
      { path: 'memes', element: <Memes /> },
      { path: 'memes/:id', element: <MemeDetail /> },
      { path: 'animations', element: <Animations /> },
      { path: 'animations/:id', element: <AnimationDetail /> },
      { path: 'comics', element: <Comics /> },
      { path: 'comics/:id', element: <ComicDetail /> },
      
      // New content routes
      { path: 'news', element: <News /> },
      { path: 'news/:id', element: <NewsDetail /> },
      { path: 'movies', element: <Movies /> },
      { path: 'movies/:id', element: <MovieDetail /> },
      { path: 'series', element: <Series /> },
      { path: 'series/:id', element: <SeriesDetail /> },
      { path: 'anime', element: <Anime /> },
      { path: 'anime/:id', element: <AnimeDetail /> },
      
      // Authentication routes
      { path: 'login', element: <Login /> },
      { path: 'register', element: <Register /> },
      
      // Protected admin routes
      { 
        element: <AdminRoute />,
        children: [
          { path: 'admin', element: <AdminDashboard /> }
        ]
      },
      
      // Protected user routes
      {
        element: <UserRoute />,
        children: [
          { path: 'profile', element: <UserProfile /> }
        ]
      },
      
      // Catch-all route
      { path: '*', element: <NotFound /> },
    ],
  },
];

export const router = createBrowserRouter(routes);

export default router;