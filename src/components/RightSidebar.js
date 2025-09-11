import { useState } from 'react'

export default function RightSidebar({ selectedChat, currentUser, onSignOut }) {
  const [expandedSections, setExpandedSections] = useState({
    chatSettings: false,
    privacy: false,
    sharedPhotos: true,
    sharedFiles: false
  })

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'
  }

  const getAvatarColor = (id) => {
    const colors = [
      'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
      'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ]
    return colors[id?.charCodeAt(0) % colors.length] || 'bg-gray-500'
  }

  if (!selectedChat) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <p>Select a chat to view details</p>
        </div>
      </div>
    )
  }

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col h-full">
      {/* Profile Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="text-center">
          <div className={`w-24 h-24 rounded-full ${getAvatarColor(selectedChat.otherUserId || selectedChat.id)} flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4`}>
            {getInitials(selectedChat.otherUserName || selectedChat.name)}
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-1">{selectedChat.otherUserName || selectedChat.name}</h3>
          <p className="text-sm text-gray-500">
            {selectedChat.chat_type === 'direct' ? 'Direct message' : 'Every day is a new beginning.'}
          </p>
        </div>
      </div>

      {/* Settings Sections */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {/* Chat Settings */}
        <div className="border border-gray-200 rounded-lg">
          <button
            onClick={() => toggleSection('chatSettings')}
            className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 rounded-lg"
          >
            <span className="font-medium text-gray-900">Chat settings</span>
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform ${
                expandedSections.chatSettings ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expandedSections.chatSettings && (
            <div className="px-4 pb-3 space-y-2">
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Notifications</span>
                <div className="w-12 h-6 bg-blue-500 rounded-full relative">
                  <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
                </div>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-sm text-gray-600">Sound</span>
                <div className="w-12 h-6 bg-blue-500 rounded-full relative">
                  <div className="w-5 h-5 bg-white rounded-full absolute right-0.5 top-0.5"></div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Privacy & Help */}
        <div className="border border-gray-200 rounded-lg">
          <button
            onClick={() => toggleSection('privacy')}
            className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 rounded-lg"
          >
            <span className="font-medium text-gray-900">Privacy & help</span>
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform ${
                expandedSections.privacy ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expandedSections.privacy && (
            <div className="px-4 pb-3 space-y-2">
              <button className="w-full text-left py-2 text-sm text-gray-600 hover:text-gray-900">
                Block User
              </button>
              <button className="w-full text-left py-2 text-sm text-gray-600 hover:text-gray-900">
                Report User
              </button>
              <button className="w-full text-left py-2 text-sm text-gray-600 hover:text-gray-900">
                Help Center
              </button>
            </div>
          )}
        </div>

        {/* Shared Photos */}
        <div className="border border-gray-200 rounded-lg">
          <button
            onClick={() => toggleSection('sharedPhotos')}
            className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 rounded-lg"
          >
            <span className="font-medium text-gray-900">Shared photos</span>
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform ${
                expandedSections.sharedPhotos ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expandedSections.sharedPhotos && (
            <div className="px-4 pb-3">
              <div className="grid grid-cols-2 gap-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="relative group">
                    <div className="aspect-square bg-gray-200 rounded-lg flex items-center justify-center">
                      <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 rounded-lg flex items-center justify-center transition-all">
                      <button className="opacity-0 group-hover:opacity-100 p-1 bg-white rounded-full">
                        <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">photo_2024_{i}.png</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Shared Files */}
        <div className="border border-gray-200 rounded-lg">
          <button
            onClick={() => toggleSection('sharedFiles')}
            className="w-full px-4 py-3 text-left flex items-center justify-between hover:bg-gray-50 rounded-lg"
          >
            <span className="font-medium text-gray-900">Shared files</span>
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform ${
                expandedSections.sharedFiles ? 'rotate-180' : ''
              }`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          {expandedSections.sharedFiles && (
            <div className="px-4 pb-3">
              <p className="text-sm text-gray-500">No shared files yet</p>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 border-t border-gray-200 space-y-3">
        <button className="w-full py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
          Block User
        </button>
        <button
          onClick={onSignOut}
          className="w-full py-2 px-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          Logout
        </button>
      </div>
    </div>
  )
}
