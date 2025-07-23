import AsyncStorage from '@react-native-async-storage/async-storage';
import { EXPO_PUBLIC_API_BASE_URL } from '@env';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
const WS_BASE_URL = API_BASE_URL.replace('https://', 'wss://').replace('http://', 'ws://');

export interface LocationData {
  latitude: number;
  longitude: number;
}

export interface LocationMessage {
  type: 'location';
  latitude: number;
  longitude: number;
  therapist_id: string;
}

export interface LocationWebSocketConfig {
  customerId: string;
  therapistId: string;
  onLocationUpdate?: (location: LocationMessage) => void;
  onConnect?: () => void;
  onDisconnect?: (code: number) => void;
  onError?: (error: Event) => void;
}

export class LocationWebSocketService {
  private socket: WebSocket | null = null;
  private config: LocationWebSocketConfig;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private isConnecting = false;

  constructor(config: LocationWebSocketConfig) {
    this.config = config;
  }

  async connect(): Promise<void> {
    if (this.socket?.readyState === WebSocket.OPEN || this.isConnecting) {
      return;
    }

    this.isConnecting = true;

    try {
      const token = await AsyncStorage.getItem('authToken');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const wsUrl = `${WS_BASE_URL}/ws/location/${this.config.customerId}/${this.config.therapistId}/?token=${token}`;
      console.log('Connecting to WebSocket:', wsUrl);

      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        console.log('Location WebSocket connected');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.config.onConnect?.();
      };

      this.socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data.type === 'location') {
            this.config.onLocationUpdate?.(data);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.socket.onclose = (event) => {
        console.log('Location WebSocket disconnected:', event.code, event.reason);
        this.isConnecting = false;
        this.socket = null;
        this.config.onDisconnect?.(event.code);

        // Auto-reconnect logic
        if (event.code !== 1000 && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.scheduleReconnect();
        }
      };

      this.socket.onerror = (error) => {
        console.error('Location WebSocket error:', error);
        this.isConnecting = false;
        this.config.onError?.(error);
      };

    } catch (error) {
      this.isConnecting = false;
      console.error('Error connecting to location WebSocket:', error);
      throw error;
    }
  }

  private scheduleReconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
    }

    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000);
    this.reconnectAttempts++;

    console.log(`Scheduling reconnect attempt ${this.reconnectAttempts} in ${delay}ms`);

    this.reconnectTimeout = setTimeout(() => {
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
      });
    }, delay);
  }

  sendLocation(location: LocationData): void {
    if (this.socket?.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({
        latitude: location.latitude,
        longitude: location.longitude
      }));
    } else {
      console.warn('WebSocket not connected, cannot send location');
    }
  }

  disconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.socket) {
      this.socket.close(1000, 'Client disconnecting');
      this.socket = null;
    }

    this.reconnectAttempts = 0;
    this.isConnecting = false;
  }

  getConnectionState(): number {
    return this.socket?.readyState ?? WebSocket.CLOSED;
  }

  isConnected(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }
}