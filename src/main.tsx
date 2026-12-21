import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createHashRouter, RouterProvider } from 'react-router-dom'
import { routes } from './routes'
import { checkInfo } from './checkInfo'
import { checkHate } from './checkHate'
import { load } from './store'
import { applyDisplay } from './display'
import './index.css'

declare global {
  interface Window {
    __baze?: Record<string, unknown>
    checkInfo?: typeof checkInfo
    checkHate?: typeof checkHate
  }
}

// 브라우저 콘솔에서 checkInfo({...})로 바로 시험해 볼 수 있게 둔다.
window.checkInfo = checkInfo
window.checkHate = checkHate

applyDisplay(load().settings)

const router = createHashRouter(routes)
window.__baze = { ...window.__baze, routes: router.routes }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
