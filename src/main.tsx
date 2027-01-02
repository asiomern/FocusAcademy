import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import '@fontsource/ibm-plex-sans-hebrew/300.css'
import '@fontsource/ibm-plex-sans-hebrew/400.css'
import '@fontsource/ibm-plex-sans-hebrew/500.css'
import './styles/tokens.css'
import './styles/base.css'
import { router } from './app/router'

// A change of screen does not wait for what is moving on the one before. Without this Safari's engine held it back until the movement ended.
createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} useTransitions={false} /></StrictMode>)
