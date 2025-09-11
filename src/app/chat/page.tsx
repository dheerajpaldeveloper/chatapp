'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '../../../lib/supabaseClient'
import UserSidebar from '../../components/UserSidebar.js'
import ChatWindow from '../../components/ChatWindow.js'
import RightSidebar from '../../components/RightSidebar.js'
import type { User } from '@supabase/supabase-js'

export default function ChatPage() {
  const [user, setUser] = useState<User | null>(null)
  const [selectedChat, setSelectedChat] = useState(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    // Check if user is logged in
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/')
        return
      }
      setUser(user)
      setLoading(false)
    }
    getUser()

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!session?.user) {
        router.push('/')
      } else {
        setUser(session.user)
        setLoading(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  const handleChatSelect = (chat: any) => {
    setSelectedChat(chat)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-white">Loading chat...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-screen bg-gray-100 flex">
      {/* Left Sidebar - User List */}
      <UserSidebar 
        currentUser={user} 
        selectedChat={selectedChat}
        onChatSelect={handleChatSelect}
        onUserSelect={handleChatSelect}
      />
      
      {/* Main Chat Area */}
      <ChatWindow 
        currentUser={user}
        selectedChat={selectedChat}
        onSignOut={handleSignOut}
      />
      
      {/* Right Sidebar - Chat Details */}
      <RightSidebar 
        selectedChat={selectedChat}
        currentUser={user}
        onSignOut={handleSignOut}
      />
    </div>
  )
}
