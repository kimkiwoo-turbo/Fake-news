import { Navigate, type RouteObject } from 'react-router-dom'
import Layout from './components/Layout'
import Start from './pages/Start'
import Home from './pages/Home'
import Help from './pages/Help'
import Check from './pages/Check'
import Result from './pages/Result'
import Verify from './pages/Verify'
import Rewrite from './pages/Rewrite'
import Practice from './pages/Practice'
import Records from './pages/Records'
import Settings from './pages/Settings'

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <Navigate to="/home" replace /> },
      { path: 'start', element: <Start /> },
      { path: 'home', element: <Home /> },
      { path: 'check', element: <Check /> },
      { path: 'result', element: <Result /> },
      { path: 'verify', element: <Verify /> },
      { path: 'rewrite', element: <Rewrite /> },
      { path: 'practice', element: <Practice /> },
      { path: 'help', element: <Help /> },
      { path: 'records', element: <Records /> },
      { path: 'settings', element: <Settings /> },
      { path: '*', element: <Navigate to="/home" replace /> },
    ],
  },
]
