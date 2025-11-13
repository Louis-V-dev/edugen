import { Client, type IMessage, type StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { WS_BASE_URL, WS_ENDPOINT, DASHBOARD_SUMMARY_TOPIC } from '../constants/websocketConstants';
import { useAuthStore } from '../store/useAuthStore';

let client: Client | null = null;
let subscriptions: Map<string, StompSubscription> = new Map();

interface WebSocketClientConfig {
  onConnect?: () => void;
  onDisconnect?: () => void;
  onError?: (error: string) => void;
}

/**
 * Initialize WebSocket client with JWT token
 */
export const initWebSocketClient = (config: WebSocketClientConfig): Client | null => {
  const { onConnect, onDisconnect, onError } = config;

  // Get token from auth store
  const token = useAuthStore.getState().getToken();
  if (!token) {
    console.warn('⚠️ No token found, cannot connect WebSocket');
    onError?.('No token found');
    return null;
  }

  // Return existing client if already connected
  if (client?.connected) {
    console.log('✅ WebSocket already connected');
    return client;
  }

  const wsUrl = `${WS_BASE_URL}${WS_ENDPOINT}`;
  console.log(`🔌 Initializing WebSocket: ${wsUrl}`);

  const sockJSFactory = (): WebSocket => {
    return new SockJS(wsUrl) as WebSocket;
  };

  client = new Client({
    webSocketFactory: sockJSFactory,
    reconnectDelay: 3000,
    heartbeatIncoming: 10000,
    heartbeatOutgoing: 10000,
    debug: (str: string) => {
      if (import.meta.env.DEV) {
        console.log('STOMP:', str);
      }
    },
    connectHeaders: {
      Authorization: `Bearer ${token}`,
    },
    onConnect: () => {
      console.log('✅ WebSocket connected');
      onConnect?.();
    },
    onDisconnect: () => {
      console.log('🔌 WebSocket disconnected');
      subscriptions.clear();
      onDisconnect?.();
    },
    onStompError: (frame) => {
      const errorMessage = frame.headers?.message || 'Unknown WebSocket error';
      console.error('❌ STOMP error:', errorMessage);
      onError?.(errorMessage);
    },
    onWebSocketClose: (event: CloseEvent) => {
      console.log('🔌 WebSocket closed:', event);
    },
    onWebSocketError: (event: Event) => {
      console.error('❌ WebSocket error:', event);
      onError?.('WebSocket connection error');
    },
  });

  try {
    client.activate();
    return client;
  } catch (error) {
    console.error('❌ Error activating WebSocket:', error);
    onError?.('Failed to activate WebSocket');
    return null;
  }
};

/**
 * Subscribe to a topic/queue
 */
export const subscribe = (
  destination: string,
  callback: (message: IMessage) => void
): StompSubscription | null => {
  if (!client?.connected) {
    console.error('❌ Cannot subscribe: WebSocket not connected');
    return null;
  }

  // Unsubscribe existing subscription for this destination
  const existingSub = subscriptions.get(destination);
  if (existingSub) {
    existingSub.unsubscribe();
  }

  const subscription = client.subscribe(destination, callback);
  subscriptions.set(destination, subscription);
  console.log(`🔔 Subscribed to: ${destination}`);
  
  return subscription;
};

/**
 * Publish message to destination
 */
export const publish = (destination: string, body: string): boolean => {
  if (!client?.connected) {
    console.error('❌ Cannot publish: WebSocket not connected');
    return false;
  }

  try {
    client.publish({ destination, body });
    console.log(`📤 Published to ${destination}`);
    return true;
  } catch (error) {
    console.error('❌ Error publishing message:', error);
    return false;
  }
};

/**
 * Disconnect WebSocket client
 */
export const disconnectWebSocket = (): void => {
  if (client) {
    subscriptions.forEach(sub => sub.unsubscribe());
    subscriptions.clear();
    client.deactivate();
    client = null;
    console.log('🔌 WebSocket disconnected and cleaned up');
  }
};

/**
 * Check if WebSocket is connected
 */
export const isWebSocketConnected = (): boolean => {
  return client?.connected || false;
};

/**
 * Get current client instance (for advanced usage)
 */
export const getWebSocketClient = (): Client | null => {
  return client;
};

/**
 * Legacy API for backward compatibility with useDashboard hook
 */
export const websocketService = {
  /**
   * Tạo và kết nối WebSocket client và subscribe vào dashboard topic
   */
  connect: (onMessage: (message: any) => void, onError?: (error: any) => void): Client | null => {
    const client = initWebSocketClient({
      onConnect: () => {
        // Subscribe to dashboard summary topic when connected
        subscribe(DASHBOARD_SUMMARY_TOPIC, (message: IMessage) => {
          try {
            const data = JSON.parse(message.body);
            onMessage(data);
          } catch (error) {
            console.error('❌ Error parsing WebSocket message:', error);
            onError?.(error);
          }
        });
      },
      onDisconnect: () => {
        console.log('🔌 WebSocket disconnected');
      },
      onError: (error: string) => {
        console.error('❌ WebSocket error:', error);
        onError?.(new Error(error));
      },
    });

    return client;
  },

  /**
   * Disconnect WebSocket
   */
  disconnect: () => {
    disconnectWebSocket();
  },

  /**
   * Kiểm tra xem WebSocket đã kết nối chưa
   */
  isConnected: (): boolean => {
    return isWebSocketConnected();
  },
};

