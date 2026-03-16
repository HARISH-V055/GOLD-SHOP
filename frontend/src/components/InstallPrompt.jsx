import { useState, useEffect } from 'react'
import { isInstalled } from '../utils/pwa'

const InstallPrompt = () => {
  const [deferredPrompt, setDeferredPrompt] = useState(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isDismissed, setIsDismissed] = useState(false)

  useEffect(() => {
    // Don't show if already installed
    if (isInstalled()) {
      return
    }

    // Check if user previously dismissed
    const dismissed = localStorage.getItem('install-prompt-dismissed')
    if (dismissed) {
      const dismissedTime = parseInt(dismissed, 10)
      const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24)
      
      // Show again after 7 days
      if (daysSinceDismissed < 7) {
        return
      }
    }

    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
      setShowPrompt(true)
    }

    window.addEventListener('beforeinstallprompt', handler)
    
    return () => {
      window.removeEventListener('beforeinstallprompt', handler)
    }
  }, [])

  const handleInstall = async () => {
    if (!deferredPrompt) return

    deferredPrompt.prompt()
    const { outcome } = await deferredPrompt.userChoice
    
    if (outcome === 'accepted') {
      console.log('User accepted install')
    } else {
      console.log('User dismissed install')
    }
    
    setDeferredPrompt(null)
    setShowPrompt(false)
    setIsDismissed(true)
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    setIsDismissed(true)
    localStorage.setItem('install-prompt-dismissed', Date.now().toString())
  }

  if (!showPrompt || isDismissed) return null

  return (
    <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white border-2 border-gold-500 rounded-lg shadow-xl p-4 z-50 animate-slide-up">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center text-white font-bold text-lg">
              S
            </div>
            <h3 className="font-bold text-lg text-[#7f1d4a]">Install Sudha Jewelry</h3>
          </div>
          <p className="text-sm text-gray-600">
            Get a better experience with our app. Add to home screen for quick access and offline browsing.
          </p>
        </div>
        <button
          onClick={handleDismiss}
          className="ml-2 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Dismiss"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      <div className="flex gap-2">
        <button
          onClick={handleInstall}
          className="btn-primary flex-1"
        >
          Install Now
        </button>
        <button
          onClick={handleDismiss}
          className="btn-secondary"
        >
          Later
        </button>
      </div>
    </div>
  )
}

export default InstallPrompt

