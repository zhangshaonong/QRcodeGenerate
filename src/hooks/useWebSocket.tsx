import { useState, useEffect, useRef, useCallback } from 'react'

interface UseWebSocketOptions {
  onOpen?: (event: Event) => void
  onMessage?: (event: MessageEvent) => void
  onError?: (event: Event) => void
  onClose?: (event: CloseEvent) => void
  reconnectAttempts?: number
  reconnectInterval?: number
}

interface UseWebSocketReturn {
  socket: WebSocket | null
  connectionState: 'connecting' | 'open' | 'closing' | 'closed'
  lastMessage: MessageEvent | null
  sendMessage: (message: string | object) => void
  connect: () => void
  disconnect: () => void
}

export const useWebSocket = (
  url: string | null,
  options: UseWebSocketOptions = {}
): UseWebSocketReturn => {
  const {
    onOpen,
    onMessage,
    onError,
    onClose,
    reconnectAttempts = 3,
    reconnectInterval = 3000
  } = options

  const [socket, setSocket] = useState<WebSocket | null>(null)
  const [connectionState, setConnectionState] = useState<'connecting' | 'open' | 'closing' | 'closed'>('closed')
  const [lastMessage, setLastMessage] = useState<MessageEvent | null>(null)
  
  const reconnectAttemptsRef = useRef(0)
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const shouldReconnectRef = useRef(true)

  const connect = useCallback(() => {
    if (!url || socket?.readyState === WebSocket.OPEN) {
      return
    }

    try {
      setConnectionState('connecting')
      const ws = new WebSocket(url)

      ws.onopen = (event) => {
        setConnectionState('open')
        reconnectAttemptsRef.current = 0
        onOpen?.(event)
      }

      ws.onmessage = (event) => {
        setLastMessage(event)
        onMessage?.(event)
      }

      ws.onerror = (event) => {
        console.error('WebSocket error:', event)
        onError?.(event)
      }

      ws.onclose = (event) => {
        setConnectionState('closed')
        setSocket(null)
        onClose?.(event)

        // Auto-reconnect logic
        if (
          shouldReconnectRef.current &&
          reconnectAttemptsRef.current < reconnectAttempts &&
          !event.wasClean
        ) {
          reconnectAttemptsRef.current += 1
          console.log(`WebSocket reconnection attempt ${reconnectAttemptsRef.current}/${reconnectAttempts}`)
          
          reconnectTimeoutRef.current = setTimeout(() => {
            connect()
          }, reconnectInterval)
        }
      }

      setSocket(ws)
    } catch (error) {
      console.error('Failed to create WebSocket connection:', error)
      setConnectionState('closed')
    }
  }, [url, onOpen, onMessage, onError, onClose, reconnectAttempts, reconnectInterval])

  const disconnect = useCallback(() => {
    shouldReconnectRef.current = false
    
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current)
      reconnectTimeoutRef.current = null
    }

    if (socket) {
      setConnectionState('closing')
      socket.close(1000, 'Manual disconnect')
    }
  }, [socket])

  const sendMessage = useCallback((message: string | object) => {
    if (socket?.readyState === WebSocket.OPEN) {
      const messageStr = typeof message === 'string' ? message : JSON.stringify(message)
      socket.send(messageStr)
    } else {
      console.warn('WebSocket is not connected. Message not sent:', message)
    }
  }, [socket])

  useEffect(() => {
    if (url) {
      shouldReconnectRef.current = true
      connect()
    }

    return () => {
      shouldReconnectRef.current = false
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
      if (socket) {
        socket.close(1000, 'Component unmount')
      }
    }
  }, [url, connect])

  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current)
      }
    }
  }, [])

  return {
    socket,
    connectionState,
    lastMessage,
    sendMessage,
    connect,
    disconnect
  }
}

// Mock data generator for development
export const generateMockTradeData = () => {
  const pairs = ['BTC/JPY', 'ETH/JPY', 'XRP/JPY']
  const types: ('buy' | 'sell')[] = ['buy', 'sell']
  
  return {
    id: Math.random().toString(36).substr(2, 9),
    timestamp: Date.now(),
    type: types[Math.floor(Math.random() * types.length)],
    price: Math.floor(Math.random() * 1000000) + 100000,
    amount: Math.floor(Math.random() * 10) + 0.1,
    total: 0, // Will be calculated
    pair: pairs[Math.floor(Math.random() * pairs.length)]
  }
}