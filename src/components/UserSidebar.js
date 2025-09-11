import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabaseClient'

export default function UserSidebar({ currentUser, selectedChat, onChatSelect, onUserSelect }) {
  const [users, setUsers] = useState([])
  const [chats, setChats] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchUsersAndChats()
  }, [currentUser])

  // Refresh data when component mounts or when currentUser changes
  useEffect(() => {
    const interval = setInterval(() => {
      fetchUsersAndChats()
    }, 5000) // Refresh every 5 seconds

    return () => clearInterval(interval)
  }, [currentUser])

  const fetchUsersAndChats = async () => {
    try {
      // Try to fetch from profiles table first
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', currentUser?.id)

      if (profilesError) {
        console.log('Profiles table not found, using mock data for demo')
        // Use mock data for demonstration (exclude current user)
        const mockUsers = [
          {
            id: 'mock-user-1',
            username: 'john_doe',
            full_name: 'John Smith',
            avatar_url: 'https://ui-avatars.com/api/?name=John+Smith&background=random',
            status: 'Online',
            last_seen: new Date().toISOString()
          },
          {
            id: 'mock-user-2',
            username: 'jane_doe',
            full_name: 'Jane Wilson',
            avatar_url: 'https://ui-avatars.com/api/?name=Jane+Wilson&background=random',
            status: 'Online',
            last_seen: new Date().toISOString()
          },
          {
            id: 'mock-user-3',
            username: 'bob_smith',
            full_name: 'Bob Johnson',
            avatar_url: 'https://ui-avatars.com/api/?name=Bob+Johnson&background=random',
            status: 'Away',
            last_seen: new Date().toISOString()
          }
        ].filter(user => user.id !== currentUser?.id) // Exclude current user from mock data too
        setUsers(mockUsers)
      } else {
        const userList = profiles || []
        // If no users found, show mock data
        if (userList.length === 0) {
          console.log('No users found, showing mock data')
          const mockUsers = [
            {
              id: 'mock-user-1',
              username: 'john_doe',
              full_name: 'John Smith',
              avatar_url: 'https://ui-avatars.com/api/?name=John+Smith&background=random',
              status: 'Online',
              last_seen: new Date().toISOString()
            },
            {
              id: 'mock-user-2',
              username: 'jane_doe',
              full_name: 'Jane Wilson',
              avatar_url: 'https://ui-avatars.com/api/?name=Jane+Wilson&background=random',
              status: 'Online',
              last_seen: new Date().toISOString()
            }
          ]
          setUsers(mockUsers)
        } else {
          setUsers(userList)
        }
      }

      // Fetch user's chats (simplified query)
      const { data: userChats, error: chatsError } = await supabase
        .from('chats')
        .select('*')
        .or(`user1_id.eq.${currentUser?.id},user2_id.eq.${currentUser?.id}`)
        .order('last_message_at', { ascending: false })

      if (chatsError) {
        console.log('Error fetching chats:', chatsError)
        setChats([])
      } else {
        setChats(userChats || [])
      }

      setLoading(false)
    } catch (error) {
      console.error('Error fetching users and chats:', error)
      setLoading(false)
    }
  }

  const filteredUsers = users.filter(user =>
    user.id !== currentUser?.id && ( // Exclude current user
      user.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  )

  const handleUserClick = async (user) => {
    console.log('User clicked:', user)
    try {
      // Check if direct chat already exists
      const { data: existingChat, error: chatError } = await supabase
        .from('chats')
        .select('*')
        .or(`and(user1_id.eq.${currentUser?.id},user2_id.eq.${user.id}),and(user1_id.eq.${user.id},user2_id.eq.${currentUser?.id})`)
        .eq('chat_type', 'direct')
        .single()

      if (chatError && chatError.code !== 'PGRST116') throw chatError

      if (existingChat) {
        console.log('Found existing chat:', existingChat)
        // Add the other user's info to the chat object
        const otherUserInfo = {
          ...existingChat,
          otherUserId: existingChat.user1_id === currentUser?.id ? existingChat.user2_id : existingChat.user1_id,
          otherUserName: existingChat.user1_id === currentUser?.id ? existingChat.user2_name : existingChat.user1_name
        }
        onChatSelect(otherUserInfo)
      } else {
        console.log('Creating new chat with user:', user.id)
        // Create new direct chat
        const { data: newChat, error: createError } = await supabase
          .from('chats')
          .insert([{
            name: `${user.full_name || user.username}`,
            chat_type: 'direct',
            user1_id: currentUser?.id,
            user2_id: user.id,
            user1_name: currentUser?.user_metadata?.full_name || currentUser?.email?.split('@')[0] || 'You',
            user2_name: user.full_name || user.username
          }])
          .select()
          .single()

        if (createError) throw createError
        console.log('Created new chat:', newChat)
        // Add the other user's info to the chat object
        const otherUserInfo = {
          ...newChat,
          otherUserId: user.id,
          otherUserName: user.full_name || user.username
        }
        onChatSelect(otherUserInfo)
      }
    } catch (error) {
      console.error('Error creating/selecting chat:', error)
    }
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

  if (loading) {
    return (
      <div className="w-80 bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="w-80 bg-gray-900 text-white flex flex-col h-full">
      {/* Profile Section */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`w-10 h-10 rounded-full ${getAvatarColor(currentUser?.id)} flex items-center justify-center text-white font-semibold`}>
              {getInitials(currentUser?.user_metadata?.full_name || currentUser?.email)}
            </div>
            <div>
              <h3 className="font-semibold">{currentUser?.user_metadata?.full_name || currentUser?.email?.split('@')[0] || 'User'}</h3>
              <p className="text-sm text-gray-400">{currentUser?.email || 'You are logged in'}</p>
            </div>
          </div>
          <button
            onClick={() => {
              supabase.auth.signOut()
              window.location.href = '/'
            }}
            className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
            title="Logout"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="p-4">
        <div className="relative">
          <input
            type="text"
            placeholder="Search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-800 text-white px-4 py-2 pl-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="absolute left-3 top-2.5 text-gray-400">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <button 
            onClick={() => fetchUsersAndChats()}
            className="absolute right-3 top-2.5 text-gray-400 hover:text-white"
            title="Refresh users"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>
      </div>

      {/* Chats List */}
      <div className="flex-1 overflow-y-auto">
        {/* Recent Chats */}
        {chats.length > 0 && (
          <div className="px-4 py-2">
            <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Recent Chats</h4>
          </div>
        )}
        
        {chats.filter(chat => {
          // Hide chats where current user is the only participant (self-chats)
          return chat.user1_id !== currentUser?.id || chat.user2_id !== currentUser?.id
        }).map((chat) => {
          const otherUser = chat.profiles?.[0]
          const isSelected = selectedChat?.id === chat.id
          
          // Determine the other user's name for display
          let displayName = chat.name
          if (chat.chat_type === 'direct') {
            if (chat.user1_id === currentUser?.id) {
              displayName = chat.user2_name || 'Other User'
            } else if (chat.user2_id === currentUser?.id) {
              displayName = chat.user1_name || 'Other User'
            }
          }
          
          // Create the chat object with other user info
          const chatWithOtherUser = {
            ...chat,
            otherUserId: chat.user1_id === currentUser?.id ? chat.user2_id : chat.user1_id,
            otherUserName: displayName
          }
          
          return (
            <div
              key={chat.id}
              onClick={() => onChatSelect(chatWithOtherUser)}
              className={`p-4 hover:bg-gray-800 cursor-pointer border-l-4 ${
                isSelected ? 'border-blue-500 bg-gray-800' : 'border-transparent'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-full ${getAvatarColor(chat.id)} flex items-center justify-center text-white font-semibold`}>
                  {getInitials(displayName)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold truncate">{displayName}</h4>
                  <p className="text-sm text-gray-400 truncate">{chat.last_message || 'No messages yet'}</p>
                </div>
                {chat.last_message_at && (
                  <div className="text-xs text-gray-500">
                    {new Date(chat.last_message_at).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {/* Other Users */}
        <div className="px-4 py-2">
          <h4 className="text-xs font-semibold text-gray-400 uppercase tracking-wide">Other Users</h4>
        </div>
        
        {filteredUsers.length === 0 ? (
          <div className="px-4 py-4 text-center">
            <div className="text-gray-400 mb-4">
              <svg className="w-12 h-12 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
              <p className="text-sm text-gray-400 mb-2">No other users found</p>
              <p className="text-xs text-gray-500 mb-4">Sign up with another account to test chatting</p>
              <button
                onClick={() => {
                  supabase.auth.signOut()
                  window.location.href = '/'
                }}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
              >
                Sign Out & Login
              </button>
            </div>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <div
              key={user.id}
              onClick={() => handleUserClick(user)}
              className="p-4 hover:bg-gray-800 cursor-pointer"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-12 h-12 rounded-full ${getAvatarColor(user.id)} flex items-center justify-center text-white font-semibold`}>
                  {getInitials(user.full_name)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold truncate">{user.full_name || user.username}</h4>
                  <p className="text-sm text-gray-400">{user.status || 'Online'}</p>
                </div>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
