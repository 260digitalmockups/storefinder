'use client'

import { useState, useEffect, useRef } from 'react'
import { database } from '@/lib/firebase'
import { ref, onValue, push, child, query, orderByChild } from 'firebase/database'

interface Chat {
  id: string
  name: string
  email: string
  lastMessage: string
  lastTimestamp: number
  messages: Array<{
    id: string
    name: string
    email: string
    message: string
    sender: 'user' | 'admin'
    timestamp: number
  }>
}

export default function LiveChatDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [password, setPassword] = useState('')
  const [chats, setChats] = useState<Chat[]>([])
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null)
  const [replyMessage, setReplyMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSendingEmail, setIsSendingEmail] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploadingFile, setIsUploadingFile] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (password === '1910!') {
      setIsAuthenticated(true)
      setPassword('')
    } else {
      alert('Incorrect password')
      setPassword('')
    }
  }

  useEffect(() => {
    if (!isAuthenticated) return

    const chatsRef = ref(database, 'chats')

    const unsubscribe = onValue(chatsRef, (snapshot) => {
      const data = snapshot.val()
      if (!data) {
        setChats([])
        return
      }

      const chatsList: Chat[] = Object.entries(data).map(([chatId, chatData]: [string, any]) => {
        const messages = chatData.messages
          ? Object.entries(chatData.messages).map(([msgId, msg]: [string, any]) => ({
              id: msgId,
              ...msg,
            }))
          : []

        messages.sort((a, b) => a.timestamp - b.timestamp)

        const lastMessage = messages[messages.length - 1]

        return {
          id: chatId,
          name: lastMessage?.name || 'Unknown',
          email: lastMessage?.email || 'unknown@email.com',
          lastMessage: lastMessage?.message || '',
          lastTimestamp: lastMessage?.timestamp || 0,
          messages,
        }
      })

      chatsList.sort((a, b) => b.lastTimestamp - a.lastTimestamp)
      setChats(chatsList)

      if (selectedChat) {
        const updated = chatsList.find(c => c.id === selectedChat.id)
        if (updated) setSelectedChat(updated)
      }
    })

    return () => unsubscribe()
  }, [isAuthenticated, selectedChat])


  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!replyMessage.trim() || !selectedChat) return

    setIsLoading(true)

    try {
      const messagesRef = ref(database, `chats/${selectedChat.id}/messages`)
      await push(messagesRef, {
        name: 'Agent',
        email: 'support@yourdomain.com',
        message: replyMessage,
        sender: 'admin',
        timestamp: Date.now(),
      })

      setReplyMessage('')
    } catch (error) {
      console.error('Error sending reply:', error)
      alert('Failed to send reply')
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 2 * 1024 * 1024) {
      alert('File size must be less than 2MB')
      return
    }

    setSelectedFile(file)
  }

  const handleSendFile = async () => {
    if (!selectedFile || !selectedChat) return

    setIsUploadingFile(true)

    try {
      const reader = new FileReader()
      reader.onload = async (e) => {
        try {
          const fileBase64 = (e.target?.result as string).split(',')[1]

          const response = await fetch('/api/send-chat-file', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              fileBase64,
              fileName: selectedFile.name,
              fileSize: selectedFile.size,
              senderName: 'Agent',
              senderEmail: selectedChat.email,
              sessionId: selectedChat.id,
              isAdmin: true,
            }),
          })

          if (!response.ok) throw new Error('Failed to send file')

          const messagesRef = ref(database, `chats/${selectedChat.id}/messages`)
          await push(messagesRef, {
            name: 'Agent',
            email: 'support@yourdomain.com',
            message: `📎 Sent file: ${selectedFile.name}`,
            sender: 'admin',
            timestamp: Date.now(),
          })

          setSelectedFile(null)
          if (fileInputRef.current) fileInputRef.current.value = ''
        } catch (error) {
          console.error('Error sending file:', error)
          alert('Failed to send file')
        } finally {
          setIsUploadingFile(false)
        }
      }
      reader.readAsDataURL(selectedFile)
    } catch (error) {
      console.error('Error reading file:', error)
      alert('Failed to read file')
      setIsUploadingFile(false)
    }
  }

  const handleSendTranscript = async () => {
    if (!selectedChat) return

    setIsSendingEmail(true)

    try {
      const response = await fetch('/api/send-transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerEmail: selectedChat.email,
          customerName: selectedChat.name,
          messages: selectedChat.messages,
        }),
      })

      if (!response.ok) throw new Error('Failed to send transcript')
      alert('Transcript sent to ' + selectedChat.email)
    } catch (error) {
      console.error('Error sending transcript:', error)
      alert('Failed to send transcript')
    } finally {
      setIsSendingEmail(false)
    }
  }

  const handleEndConversation = () => {
    if (!selectedChat) return
    if (confirm(`End conversation with ${selectedChat.name}?`)) {
      setSelectedChat(null)
    }
  }

  if (!isAuthenticated) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: '#f5f5f5' }}>
        <div style={{ background: 'white', padding: '40px', borderRadius: '12px', boxShadow: '0 10px 40px rgba(0,0,0,0.1)', width: '100%', maxWidth: '320px' }}>
          <h1 style={{ margin: '0 0 24px 0', fontSize: '20px', fontWeight: 600, textAlign: 'center' }}>Live Chat Control</h1>
          <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              style={{
                padding: '12px',
                border: '1px solid #ddd',
                borderRadius: '6px',
                fontSize: '14px',
              }}
              autoFocus
            />
            <button
              type="submit"
              style={{
                padding: '12px',
                background: '#FF3D8E',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Unlock
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: 'var(--font-general-sans, sans-serif)', flexDirection: 'column', padding: '20px', paddingTop: '100px', backgroundColor: '#f5f5f5', justifyContent: 'flex-start' }}>
      <div style={{ display: 'flex', flex: 1, maxWidth: '1200px', margin: '0 auto', width: '100%', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
        {/* Chats List */}
        <div style={{ width: '300px', borderRight: '1px solid #ddd', overflow: 'hidden', background: '#f9f9f9', display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '20px', borderBottom: '1px solid #ddd', background: '#fff', flexShrink: 0 }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Conversations</h2>
          <p style={{ margin: '8px 0 0 0', fontSize: '12px', color: '#999' }}>{chats.length} total</p>
        </div>
        <div style={{ overflow: 'auto', flex: 1 }}>
          {chats.length === 0 ? (
            <div style={{ padding: '20px', color: '#999', fontSize: '13px' }}>No conversations yet</div>
          ) : (
            chats.map(chat => (
              <button
                key={chat.id}
                onClick={() => setSelectedChat(chat)}
                style={{
                  width: '100%',
                  padding: '15px 20px',
                  border: 'none',
                  background: selectedChat?.id === chat.id ? '#efefef' : 'transparent',
                  cursor: 'pointer',
                  textAlign: 'left',
                  borderBottom: '1px solid #eee',
                  transition: 'background 0.2s',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: '14px' }}>{chat.name}</div>
                <div style={{ fontSize: '12px', color: '#999', marginTop: '4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {chat.lastMessage}
                </div>
                <div style={{ fontSize: '11px', color: '#bbb', marginTop: '4px' }}>
                  {new Date(chat.lastTimestamp).toLocaleString()}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat View */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {!selectedChat ? (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#999' }}>
            Select a conversation to reply
          </div>
        ) : (
          <>
            {/* Header */}
            <div style={{ padding: '20px', borderBottom: '1px solid #ddd', background: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexShrink: 0 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '16px' }}>{selectedChat.name}</h3>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: '#999' }}>{selectedChat.email}</p>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexShrink: 0, alignItems: 'center' }}>
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                  accept="*/*"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingFile}
                  style={{
                    padding: '8px 12px',
                    background: '#fff',
                    color: '#1F1A12',
                    border: '1px solid #ddd',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: isUploadingFile ? 'not-allowed' : 'pointer',
                    opacity: isUploadingFile ? 0.6 : 1,
                    whiteSpace: 'nowrap',
                  }}
                >
                  📎 {selectedFile ? selectedFile.name.slice(0, 15) : 'Attach'}
                </button>
                {selectedFile && (
                  <button
                    type="button"
                    onClick={handleSendFile}
                    disabled={isUploadingFile}
                    style={{
                      padding: '8px 12px',
                      background: '#28A745',
                      color: '#fff',
                      border: 'none',
                      borderRadius: '4px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: isUploadingFile ? 'not-allowed' : 'pointer',
                      opacity: isUploadingFile ? 0.6 : 1,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isUploadingFile ? '...' : 'Send'}
                  </button>
                )}
                <button
                  onClick={handleSendTranscript}
                  disabled={isSendingEmail}
                  style={{
                    padding: '8px 12px',
                    background: '#3D6BFF',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: isSendingEmail ? 'not-allowed' : 'pointer',
                    opacity: isSendingEmail ? 0.6 : 1,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isSendingEmail ? <span className="spinner" style={{ marginRight: '4px' }} /> : ''}
                  {isSendingEmail ? '' : 'Send Transcript'}
                </button>
                <button
                  onClick={handleEndConversation}
                  style={{
                    padding: '8px 12px',
                    background: '#8A8170',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  End Chat
                </button>
              </div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflow: 'auto', padding: '20px', paddingTop: '40px', background: '#fafafa', minHeight: 0 }}>
              {selectedChat.messages.map(msg => (
                <div
                  key={msg.id}
                  style={{
                    marginBottom: '16px',
                    textAlign: msg.sender === 'admin' ? 'right' : 'left',
                  }}
                >
                  <div
                    style={{
                      display: 'inline-block',
                      maxWidth: '70%',
                      padding: '12px 16px',
                      borderRadius: '8px',
                      background: msg.sender === 'admin' ? '#FF3D8E' : '#fff',
                      color: msg.sender === 'admin' ? '#fff' : '#1F1A12',
                      border: msg.sender === 'admin' ? 'none' : '1px solid #ddd',
                      wordWrap: 'break-word',
                    }}
                  >
                    <div style={{ fontSize: '12px', fontWeight: 500, marginBottom: '4px' }}>
                      {msg.name}
                    </div>
                    <div style={{ fontSize: '14px' }}>{msg.message}</div>
                    <div style={{ fontSize: '11px', marginTop: '6px', opacity: 0.7 }}>
                      {new Date(msg.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Reply Input */}
            <form
              onSubmit={handleSendReply}
              style={{
                padding: '20px',
                borderTop: '1px solid #ddd',
                background: '#fff',
                display: 'flex',
                gap: '10px',
                flexShrink: 0,
              }}
            >
              <input
                type="text"
                placeholder="Type your reply..."
                value={replyMessage}
                onChange={e => setReplyMessage(e.target.value)}
                disabled={isLoading}
                style={{
                  flex: 1,
                  padding: '10px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '6px',
                  fontSize: '14px',
                }}
              />
              <button
                type="submit"
                disabled={isLoading || !replyMessage.trim()}
                style={{
                  padding: '10px 20px',
                  background: '#FF3D8E',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                  opacity: isLoading ? 0.6 : 1,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                {isLoading ? '...' : 'Reply'}
              </button>
            </form>
          </>
        )}
      </div>
      </div>
    </div>
  )
}
