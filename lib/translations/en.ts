import type { T } from './types'

const en: T = {
  locale: 'en',
  currency: '$',

  nav: {
    home: 'Home',
    services: 'Services',
    about: 'About',
    contact: 'Contact',
    startNow: 'Get Started',
  },

  footer: {
    copy: 'All rights reserved',
    contact: 'Contact',
    email: 'contact@yourdomain.com',
    phone: '+1 (555) 000-0000',
    address: 'Your City, State, Country',
    igUrl: 'https://instagram.com/your-handle',
  },

  chat: {
    button: 'Chat with us',
    header: 'Live Chat',
    welcome: 'Welcome! How can we help?',
    greeting: 'How can we help?',
    offline: 'We are currently offline',
    ended: 'Chat ended',
    confirm: 'Confirm',
    confirmEnd: 'Are you sure you want to end the chat?',
    name: 'Name',
    email: 'Email',
    website: 'Website',
    message: 'Message',
    send: 'Send',
    attach: 'Attach file',
    sendFile: 'Send File',
    transcript: 'Send transcript',
    end: 'End chat',
    ok: 'OK',
    errRequired: 'This field is required',
    errEnded: 'Chat has ended',
    errMessage: 'Message is required',
    errFileSize: 'File is too large (max 10MB)',
    errFileReq: 'Please select a file',
    errFileSend: 'Error sending file',
    errTranscript: 'Error sending transcript',
    errInactivity: 'Session timed out due to inactivity',
    okTranscript: 'Transcript sent successfully',
  },

  // Add more translation objects as needed
}

export const translations = en
