import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, ArrowRight, ArrowLeft } from 'lucide-react'

const OnboardingTour = ({ isOpen, onClose }) => {
  const [currentStep, setCurrentStep] = useState(0)

  const steps = [
    {
      title: 'Welcome to Business Startup Hub!',
      content: 'This platform connects entrepreneurs with investors and mentors to help bring your business ideas to life.',
      target: 'body'
    },
    {
      title: 'Submit Your Business Ideas',
      content: 'Share your innovative concepts and get feedback from the community and potential investors.',
      target: '[data-tour="ideas"]'
    },
    {
      title: 'Find Funding Opportunities',
      content: 'Apply for financial aid and connect with investors who believe in your vision.',
      target: '[data-tour="funding"]'
    },
    {
      title: 'Connect with Mentors',
      content: 'Get guidance from experienced volunteers and mentors in your industry.',
      target: '[data-tour="mentors"]'
    },
    {
      title: 'Manage Your Profile',
      content: 'Complete your profile and KYC verification to access all platform features.',
      target: '[data-tour="profile"]'
    }
  ]

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    } else {
      completeTour()
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const completeTour = () => {
    localStorage.setItem('onboardingTourComplete', 'true')
    onClose()
  }

  const skipTour = () => {
    completeTour()
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-lg shadow-xl max-w-md w-full p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {steps[currentStep].title}
            </h2>
            <button
              onClick={skipTour}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <p className="text-gray-600 mb-6">
            {steps[currentStep].content}
          </p>

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {steps.map((_, index) => (
                <div
                  key={index}
                  className={`w-2 h-2 rounded-full ${
                    index === currentStep ? 'bg-primary-500' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>

            <div className="flex space-x-3">
              {currentStep > 0 && (
                <button
                  onClick={prevStep}
                  className="flex items-center px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Previous
                </button>
              )}
              
              <button
                onClick={nextStep}
                className="flex items-center px-4 py-2 bg-primary-500 text-white rounded-md hover:bg-primary-600"
              >
                {currentStep === steps.length - 1 ? 'Get Started' : 'Next'}
                <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

export default OnboardingTour