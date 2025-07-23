import { EXPO_PUBLIC_API_BASE_URL } from '@env';
import { getAuthToken } from './storageService';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
const WS_BASE_URL = API_BASE_URL.replace('https://', 'wss://').replace('http://', 'ws://');

// Test WebSocket availability
export const isWebSocketAvailable = (): boolean => {
    const available = typeof WebSocket !== 'undefined' && global.WebSocket !== undefined;
    console.log('WebSocket availability check:', available);
    return available;
};

export interface ParticipantDetails {
    id: number;
    name: string;
    email: string;
}

export interface MessageContent {
    id: number;
    sender: number;
    sender_details: ParticipantDetails;
    receiver: number;
    content: string;
    is_read: boolean;
    created_at: string;
    read_at: string | null;
    message_type: string;
    metadata: any;
}

export interface Conversation {
    id: number;
    participants: number[];
    participants_details: ParticipantDetails[];
    last_message: number;
    last_message_content: MessageContent;
    unread_count: number;
    updated_at: string;
    created_at: string;
    is_active: boolean;
    title: string | null;
    other_participant: ParticipantDetails | null;
}

export interface ChatMessage {
    id: number;
    sender: number;
    sender_details: ParticipantDetails;
    receiver: number;
    content: string;
    is_read: boolean;
    created_at: string;
    read_at: string | null;
    message_type: string;
    metadata: any;
}

export interface MessagesResponse {
    count: number;
    next: string | null;
    previous: string | null;
    results: ChatMessage[];
}

export interface SendMessageRequest {
    conversation_id: string;
    message: string;
}

export interface CreateConversationRequest {
    customer_id: string;
    therapist_id: string;
}

// Fetch all conversations for the current user
export const fetchConversations = async (): Promise<{
    success: boolean;
    data?: Conversation[];
    error?: string;
}> => {
    try {
        const token = await getAuthToken();
        if (!token) {
            return { success: false, error: 'No authentication token found' };
        }

        const response = await fetch(`${API_BASE_URL}/chat/conversations/`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            const data = await response.json();
            return { success: true, data };
        } else {
            const errorData = await response.text();
            return { success: false, error: errorData || 'Failed to fetch conversations' };
        }
    } catch (error) {
        console.error('Error fetching conversations:', error);
        return { 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error occurred' 
        };
    }
};

// Fetch messages for a specific conversation
export const fetchMessages = async (conversationId: string): Promise<{
    success: boolean;
    data?: ChatMessage[];
    error?: string;
}> => {
    try {
        const token = await getAuthToken();
        if (!token) {
            return { success: false, error: 'No authentication token found' };
        }

        const response = await fetch(`${API_BASE_URL}/chat/messages/?conversation_id=${conversationId}`, {
            method: 'GET',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            const data: MessagesResponse = await response.json();
            // Return the results array from the paginated response
            return { success: true, data: data.results };
        } else {
            const errorData = await response.text();
            return { success: false, error: errorData || 'Failed to fetch messages' };
        }
    } catch (error) {
        console.error('Error fetching messages:', error);
        return { 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error occurred' 
        };
    }
};

// Create a new conversation
export const createConversation = async (request: CreateConversationRequest): Promise<{
    success: boolean;
    data?: Conversation;
    error?: string;
}> => {
    try {
        const token = await getAuthToken();
        if (!token) {
            return { success: false, error: 'No authentication token found' };
        }

        const response = await fetch(`${API_BASE_URL}/chat/conversations/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(request),
        });

        if (response.ok) {
            const data = await response.json();
            return { success: true, data };
        } else {
            const errorData = await response.text();
            return { success: false, error: errorData || 'Failed to create conversation' };
        }
    } catch (error) {
        console.error('Error creating conversation:', error);
        return { 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error occurred' 
        };
    }
};

// WebSocket Manager Class
export class ChatWebSocketManager {
    private socket: WebSocket | null = null;
    private customerId: string;
    private therapistId: string;
    private token: string;
    private onMessage: (data: any) => void;
    private onConnectionChange: (connected: boolean) => void;
    private reconnectInterval: NodeJS.Timeout | null = null;
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private isManuallyDisconnected = false;

    constructor(
        customerId: string, 
        therapistId: string, 
        token: string,
        onMessage: (data: any) => void,
        onConnectionChange: (connected: boolean) => void
    ) {
        this.customerId = customerId;
        this.therapistId = therapistId;
        this.token = token;
        this.onMessage = onMessage;
        this.onConnectionChange = onConnectionChange;
    }

    connect() {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            return; // Already connected
        }

        this.isManuallyDisconnected = false;

        try {
            const wsUrl = `${WS_BASE_URL}/ws/chat/${this.customerId}/${this.therapistId}/?token=${this.token}`;
            console.log('Connecting to WebSocket:', wsUrl);
            
            this.socket = new WebSocket(wsUrl);

            this.socket.onopen = () => {
                console.log('Chat WebSocket connected');
                this.onConnectionChange(true);
                this.reconnectAttempts = 0;
                this.clearReconnectInterval();
            };

            this.socket.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    console.log('WebSocket message received:', data);
                    if (data.type === 'message') {
                        this.onMessage(data);
                    }
                } catch (error) {
                    console.error('Error parsing WebSocket message:', error);
                }
            };

            this.socket.onclose = (event) => {
                console.log('Chat WebSocket disconnected:', event.code, event.reason);
                this.onConnectionChange(false);
                
                if (!this.isManuallyDisconnected) {
                    this.attemptReconnect();
                }
            };

            this.socket.onerror = (error) => {
                console.error('Chat WebSocket error:', error);
                console.error('WebSocket error details:', {
                    type: error.type,
                    target: error.target,
                    url: wsUrl,
                    readyState: this.socket?.readyState
                });
                this.onConnectionChange(false);
            };
        } catch (error) {
            console.error('Error creating WebSocket connection:', error);
            this.onConnectionChange(false);
        }
    }

    sendMessage(message: string): boolean {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            try {
                this.socket.send(JSON.stringify({ message }));
                console.log('Message sent via WebSocket:', message);
                return true;
            } catch (error) {
                console.error('Error sending message:', error);
                return false;
            }
        }
        console.warn('WebSocket not connected, cannot send message');
        return false;
    }

    private attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts && 
            !this.reconnectInterval && 
            !this.isManuallyDisconnected) {
            
            const delay = Math.min(Math.pow(2, this.reconnectAttempts) * 1000, 30000); // Max 30 seconds
            console.log(`Attempting to reconnect in ${delay}ms... (${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);
            
            this.reconnectInterval = setTimeout(() => {
                this.reconnectAttempts++;
                this.clearReconnectInterval();
                this.connect();
            }, delay);
        }
    }

    private clearReconnectInterval() {
        if (this.reconnectInterval) {
            clearTimeout(this.reconnectInterval);
            this.reconnectInterval = null;
        }
    }

    disconnect() {
        this.isManuallyDisconnected = true;
        this.clearReconnectInterval();
        
        if (this.socket) {
            this.socket.close(1000, 'Manual disconnect');
            this.socket = null;
        }
    }

    isConnected(): boolean {
        return this.socket !== null && this.socket.readyState === WebSocket.OPEN;
    }

    getConnectionState(): string {
        if (!this.socket) return 'Not initialized';
        
        switch (this.socket.readyState) {
            case WebSocket.CONNECTING: return 'Connecting';
            case WebSocket.OPEN: return 'Connected';
            case WebSocket.CLOSING: return 'Closing';
            case WebSocket.CLOSED: return 'Closed';
            default: return 'Unknown';
        }
    }

    getDebugInfo(): any {
        const wsUrl = `${WS_BASE_URL}/ws/chat/${this.customerId}/${this.therapistId}/?token=${this.token}`;
        return {
            wsUrl,
            connectionState: this.getConnectionState(),
            isConnected: this.isConnected(),
            reconnectAttempts: this.reconnectAttempts,
            maxReconnectAttempts: this.maxReconnectAttempts,
            isManuallyDisconnected: this.isManuallyDisconnected,
            hasSocket: !!this.socket,
            customerId: this.customerId,
            therapistId: this.therapistId,
            hasToken: !!this.token,
            wsBaseUrl: WS_BASE_URL,
            webSocketAvailable: isWebSocketAvailable()
        };
    }
}
