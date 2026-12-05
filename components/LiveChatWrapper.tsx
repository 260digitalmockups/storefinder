'use client'

import { usePathname } from 'next/navigation'
import LiveChat from './LiveChat'

export default function LiveChatWrapper() {
  const pathname = usePathname()

  // Only show chat button on homepage
  if (pathname !== '/') {
    return null
  }

  return <LiveChat />
}
