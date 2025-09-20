import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Phone, 
  PhoneOff, 
  Settings, 
  Users,
  Maximize,
  Minimize,
  MoreVertical
} from 'lucide-react'

const VideoCall = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [isCallActive, setIsCallActive] = useState(false)
  const [isVideoOn, setIsVideoOn] = useState(true)
  const [isMuted, setIsMuted] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [participants, setParticipants] = useState([
    { id: 1, name: 'John Smith', isVideoOn: true, isMuted: false, isSpeaking: false },
    { id: 2, name: 'Sarah Johnson', isVideoOn: true, isMuted: true, isSpeaking: true },
    { id: 3, name: 'Mike Chen', isVideoOn: false, isMuted: false, isSpeaking: false }
  ])

  const videoRef = useRef(null)
  const intervalRef = useRef(null)

  useEffect(() => {
    if (isCallActive) {
      intervalRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1)
      }, 1000)
    } else {
      clearInterval(intervalRef.current)
    }

    return () => clearInterval(intervalRef.current)
  }, [isCallActive])

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const startCall = () => {
    setIsCallActive(true)
    setCallDuration(0)
    // In a real app, this would initialize WebRTC
  }

  const endCall = () => {
    setIsCallActive(false)
    setCallDuration(0)
    // In a real app, this would end the WebRTC call
  }

  const toggleVideo = () => {
    setIsVideoOn(!isVideoOn)
    // In a real app, this would toggle the video stream
  }

  const toggleMute = () => {
    setIsMuted(!isMuted)
    // In a real app, this would toggle the audio stream
  }

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen)
    // In a real app, this would toggle fullscreen mode
  }

  return (
    <div className="relative">
      {/* Video Call Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
      >
        <Video className="h-6 w-6" />
        {isCallActive && (
          <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full animate-pulse"></span>
        )}
      </button>

      {/* Video Call Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ duration: 0.2 }}
            className={`absolute right-0 mt-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 ${
              isFullscreen ? 'w-screen h-screen' : 'w-96 h-80'
            }`}
          >
            {!isCallActive ? (
              // Call Setup
              <div className="p-6 h-full flex flex-col items-center justify-center">
                <div className="text-center mb-6">
                  <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Video className="h-8 w-8 text-primary-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Start Video Call</h3>
                  <p className="text-sm text-gray-500">
                    Connect with entrepreneurs, investors, and volunteers
                  </p>
                </div>

                <div className="space-y-4 w-full">
                  <div className="text-center">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">Participants</h4>
                    <div className="space-y-2">
                      {participants.map((participant) => (
                        <div key={participant.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-2">
                            <div className="w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center">
                              <span className="text-xs font-medium text-gray-600">
                                {participant.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                            <span className="text-sm text-gray-900">{participant.name}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            {participant.isVideoOn ? (
                              <Video className="h-4 w-4 text-green-500" />
                            ) : (
                              <VideoOff className="h-4 w-4 text-gray-400" />
                            )}
                            {participant.isMuted ? (
                              <MicOff className="h-4 w-4 text-red-500" />
                            ) : (
                              <Mic className="h-4 w-4 text-green-500" />
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex space-x-3">
                    <button
                      onClick={() => setIsOpen(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={startCall}
                      className="flex-1 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600"
                    >
                      Start Call
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              // Active Call
              <div className="h-full flex flex-col">
                {/* Call Header */}
                <div className="p-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                      <span className="text-sm font-medium text-gray-900">
                        {formatDuration(callDuration)}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1 text-sm text-gray-500">
                      <Users className="h-4 w-4" />
                      <span>{participants.length} participants</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={toggleFullscreen}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      {isFullscreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
                    </button>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="p-1 text-gray-400 hover:text-gray-600"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Video Grid */}
                <div className="flex-1 p-4">
                  <div className="grid grid-cols-2 gap-2 h-full">
                    {participants.map((participant, index) => (
                      <motion.div
                        key={participant.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className={`relative bg-gray-900 rounded-lg overflow-hidden ${
                          participant.isSpeaking ? 'ring-2 ring-green-500' : ''
                        }`}
                      >
                        {participant.isVideoOn ? (
                          <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                            <span className="text-white text-lg font-medium">
                              {participant.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                        ) : (
                          <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                            <div className="text-center">
                              <div className="w-12 h-12 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
                                <span className="text-white text-lg font-medium">
                                  {participant.name.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                              <p className="text-white text-sm">{participant.name}</p>
                            </div>
                          </div>
                        )}
                        
                        {/* Participant Status */}
                        <div className="absolute bottom-2 left-2 flex items-center space-x-1">
                          {!participant.isVideoOn && (
                            <VideoOff className="h-4 w-4 text-white bg-black bg-opacity-50 rounded p-1" />
                          )}
                          {participant.isMuted && (
                            <MicOff className="h-4 w-4 text-white bg-black bg-opacity-50 rounded p-1" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Call Controls */}
                <div className="p-4 border-t border-gray-200 bg-gray-50">
                  <div className="flex items-center justify-center space-x-4">
                    <button
                      onClick={toggleMute}
                      className={`p-3 rounded-full transition-colors ${
                        isMuted 
                          ? 'bg-red-500 text-white' 
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {isMuted ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
                    </button>

                    <button
                      onClick={toggleVideo}
                      className={`p-3 rounded-full transition-colors ${
                        !isVideoOn 
                          ? 'bg-red-500 text-white' 
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {isVideoOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
                    </button>

                    <button
                      onClick={endCall}
                      className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600"
                    >
                      <PhoneOff className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default VideoCall