'use client'

import { useState, useEffect, useRef } from 'react'
import { database } from '@/lib/firebase'
import { ref, push, onChildAdded, query, orderByChild } from 'firebase/database'
import { useT } from './LocaleProvider'

interface Message {
  id: string
  name: string
  email: string
  message: string
  sender: 'user' | 'admin'
  timestamp: number
}

export default function LiveChat() {
  const c = useT().chat
  const [isOpen, setIsOpen] = useState(false)
  const [formData, setFormData] = useState({ name: '', email: '', website: '' })
  const [messages, setMessages] = useState<Message[]>([])
  const [userMessage, setUserMessage] = useState('')
  const [sessionId, setSessionId] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [isSendingTranscript, setIsSendingTranscript] = useState(false)
  const [isEnded, setIsEnded] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploadingFile, setIsUploadingFile] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Load persisted session from localStorage
    const storedSession = typeof window !== 'undefined' ? localStorage.getItem('chatSessionId') : null
    const storedFormData = typeof window !== 'undefined' ? localStorage.getItem('chatFormData') : null

    if (storedSession) {
      setSessionId(storedSession)
      if (storedFormData) {
        setFormData(JSON.parse(storedFormData))
      }
    } else {
      const newSessionId = Math.random().toString(36).substr(2, 9)
      setSessionId(newSessionId)
      if (typeof window !== 'undefined') {
        localStorage.setItem('chatSessionId', newSessionId)
      }
    }
  }, [])

  // Inactivity timeout - auto-close after 10 mins
  useEffect(() => {
    const resetInactivityTimer = () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current)
      }
      if (isOpen && !isEnded) {
        inactivityTimerRef.current = setTimeout(() => {
          setIsEnded(true)
          alert(c.errInactivity)
        }, 10 * 60 * 1000) // 10 minutes
      }
    }

    window.addEventListener('mousemove', resetInactivityTimer)
    window.addEventListener('keypress', resetInactivityTimer)
    resetInactivityTimer()

    return () => {
      window.removeEventListener('mousemove', resetInactivityTimer)
      window.removeEventListener('keypress', resetInactivityTimer)
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current)
      }
    }
  }, [isOpen, isEnded])

  useEffect(() => {
    if (!isOpen || !sessionId) return

    const messagesRef = ref(database, `chats/${sessionId}/messages`)
    const q = query(messagesRef, orderByChild('timestamp'))

    const unsubscribe = onChildAdded(q, (snapshot) => {
      const msg = snapshot.val()
      setMessages(prev => [...prev, { id: snapshot.key, ...msg }])
    })

    return () => unsubscribe()
  }, [isOpen, sessionId])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()

    if (isEnded) {
      alert(c.errEnded)
      return
    }

    if (!userMessage.trim() || !formData.name.trim() || !formData.email.trim()) {
      alert(c.errRequired)
      return
    }

    setIsLoading(true)

    try {
      const messagesRef = ref(database, `chats/${sessionId}/messages`)
      await push(messagesRef, {
        name: formData.name,
        email: formData.email,
        message: userMessage,
        sender: 'user',
        timestamp: Date.now(),
      })

      if (messages.length === 0) {
        try {
          await fetch('/api/notify-new-chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: formData.name,
              email: formData.email,
              message: userMessage,
              website: formData.website,
            }),
          })
        } catch (err) {
          console.error('Failed to send notification:', err)
        }
      }

      setUserMessage('')
    } catch (error) {
      console.error('Error sending message:', error)
      alert(c.errMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      alert(c.errFileSize)
      return
    }

    setSelectedFile(file)
  }

  const handleSendFile = async () => {
    if (!selectedFile || !formData.name.trim() || !formData.email.trim()) {
      alert(c.errFileReq)
      return
    }

    if (isEnded) {
      alert(c.errEnded)
      return
    }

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
              senderName: formData.name,
              senderEmail: formData.email,
              sessionId,
              isAdmin: false,
            }),
          })

          if (!response.ok) throw new Error(c.errFileSend)

          const messagesRef = ref(database, `chats/${sessionId}/messages`)
          await push(messagesRef, {
            name: formData.name,
            email: formData.email,
            message: `📎 Sent file: ${selectedFile.name}`,
            sender: 'user',
            timestamp: Date.now(),
          })

          if (messages.length === 0) {
            try {
              await fetch('/api/notify-new-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  name: formData.name,
                  email: formData.email,
                  message: `Sent file: ${selectedFile.name}`,
                  website: formData.website,
                }),
              })
            } catch (err) {
              console.error('Failed to send notification:', err)
            }
          }

          setSelectedFile(null)
          if (fileInputRef.current) fileInputRef.current.value = ''
        } catch (error) {
          console.error('Error sending file:', error)
          alert(c.errFileSend)
        } finally {
          setIsUploadingFile(false)
        }
      }
      reader.readAsDataURL(selectedFile)
    } catch (error) {
      console.error('Error reading file:', error)
      alert(c.errFileSend)
      setIsUploadingFile(false)
    }
  }

  const handleSendTranscript = async () => {
    setIsSendingTranscript(true)
    try {
      const response = await fetch('/api/send-transcript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerEmail: formData.email,
          customerName: formData.name,
          messages: messages,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        console.error('Transcript API error:', data)
        throw new Error(data.error || c.errTranscript)
      }
      alert(c.okTranscript)
    } catch (error) {
      console.error('Error sending transcript:', error)
      alert(c.errTranscript + (error instanceof Error ? error.message : ''))
    } finally {
      setIsSendingTranscript(false)
    }
  }

  const handleEndConversation = () => {
    if (confirm(c.confirmEnd)) {
      setIsEnded(true)
      setIsOpen(false)
      setMessages([])
      if (typeof window !== 'undefined') {
        localStorage.removeItem('chatSessionId')
        localStorage.removeItem('chatFormData')
      }
      // Create new session for next conversation
      const newSessionId = Math.random().toString(36).substr(2, 9)
      setSessionId(newSessionId)
      setFormData({ name: '', email: '', website: '' })
      setIsEnded(false)
      if (typeof window !== 'undefined') {
        localStorage.setItem('chatSessionId', newSessionId)
      }
    }
  }

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newData = { ...formData, name: e.target.value }
    setFormData(newData)
    if (typeof window !== 'undefined') {
      localStorage.setItem('chatFormData', JSON.stringify(newData))
    }
  }

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newData = { ...formData, email: e.target.value }
    setFormData(newData)
    if (typeof window !== 'undefined') {
      localStorage.setItem('chatFormData', JSON.stringify(newData))
    }
  }

  const handleWebsiteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newData = { ...formData, website: e.target.value }
    setFormData(newData)
    if (typeof window !== 'undefined') {
      localStorage.setItem('chatFormData', JSON.stringify(newData))
    }
  }

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="chat-button"
        aria-label="Open chat"
      >
        {c.button}
      </button>

      {/* Chat Modal */}
      {isOpen && (
        <div className="chat-modal">
          <div className="chat-header">
            <h3>{c.header}</h3>
            <button
              className="chat-close"
              onClick={() => {
                if (isEnded) {
                  setIsOpen(false)
                } else {
                  setIsOpen(false)
                }
              }}
              aria-label="Close"
            >
              ✕
            </button>
          </div>

          {isEnded ? (
            <div className="chat-messages" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div className="chat-welcome">
                <p>{c.ended}</p>
              </div>
            </div>
          ) : (
          <div className="chat-messages">
            {messages.length === 0 && (
              <div className="chat-welcome">
                <p>{c.welcome.split('\n').map((line, i) => i === 0 ? line : <><br key={i} />{line}</>)}</p>
                <p style={{ color: '#7A6B5A', fontSize: '12px', marginTop: '10px', lineHeight: 1.5 }}>{c.offline}</p>
              </div>
            )}
            {messages.map(msg => (
              <div key={msg.id} className={`chat-message chat-message--${msg.sender}`}>
                <div className="chat-message-name">{msg.name}</div>
                <div className="chat-message-text">{msg.message}</div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>
          )}

          {!isEnded && <form onSubmit={handleSendMessage} className="chat-form">
            {messages.length === 0 && (
              <>
                <input
                  type="text"
                  placeholder={c.name}
                  value={formData.name}
                  onChange={handleNameChange}
                  required
                />
                <input
                  type="email"
                  placeholder={c.email}
                  value={formData.email}
                  onChange={handleEmailChange}
                  required
                />
                <input
                  type="url"
                  placeholder={c.website}
                  value={formData.website}
                  onChange={handleWebsiteChange}
                />
              </>
            )}
            <div className="chat-input-group">
              <input
                type="text"
                placeholder={c.message}
                value={userMessage}
                onChange={e => setUserMessage(e.target.value)}
                disabled={isLoading}
              />
              <button type="submit" disabled={isLoading}>
                {isLoading ? <span className="spinner" style={{ marginRight: '4px' }} /> : c.send}
              </button>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', padding: '0 12px' }}>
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
                  flex: 1,
                  padding: '8px 12px',
                  border: '1px solid #ddd',
                  borderRadius: '4px',
                  background: '#fff',
                  cursor: isUploadingFile ? 'not-allowed' : 'pointer',
                  fontSize: '13px',
                  opacity: isUploadingFile ? 0.6 : 1,
                }}
              >
                {selectedFile ? `📎 ${selectedFile.name}` : c.attach}
              </button>
              {selectedFile && (
                <button
                  type="button"
                  onClick={handleSendFile}
                  disabled={isUploadingFile}
                  style={{
                    padding: '8px 16px',
                    background: '#FF3D8E',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: isUploadingFile ? 'not-allowed' : 'pointer',
                    fontSize: '13px',
                    opacity: isUploadingFile ? 0.6 : 1,
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {isUploadingFile ? <span className="spinner" style={{ marginRight: '4px' }} /> : ''}
                  {isUploadingFile ? '' : c.sendFile}
                </button>
              )}
            </div>
            {messages.length > 0 && (
              <div className="chat-actions">
                <button
                  type="button"
                  className="chat-action-btn"
                  onClick={handleSendTranscript}
                  disabled={isSendingTranscript}
                  style={{ opacity: isSendingTranscript ? 0.6 : 1 }}
                >
                  {isSendingTranscript ? <span className="spinner" style={{ marginRight: '4px' }} /> : ''}
                  {isSendingTranscript ? '' : c.transcript}
                </button>
                <button
                  type="button"
                  className="chat-action-btn chat-action-btn--end"
                  onClick={handleEndConversation}
                >
                  {c.end}
                </button>
              </div>
            )}
          </form>}
        </div>
      )}
    </>
  )
}
