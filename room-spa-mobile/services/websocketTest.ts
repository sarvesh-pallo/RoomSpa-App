import { EXPO_PUBLIC_API_BASE_URL } from '@env';

/**
 * WebSocket Connection Test Utility
 * Use this to test WebSocket connections and debug connectivity issues
 */

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';
const WS_BASE_URL = API_BASE_URL.replace('https://', 'wss://').replace('http://', 'ws://');

export const testWebSocketConnection = async (customerId: string, therapistId: string, token: string): Promise<{
    success: boolean;
    error?: string;
    url?: string;
}> => {
    return new Promise((resolve) => {
        try {
            const wsUrl = `${WS_BASE_URL}/ws/chat/${customerId}/${therapistId}/?token=${token}`;
            console.log('🔄 Testing WebSocket connection to:', wsUrl);
            
            const testSocket = new WebSocket(wsUrl);
            const timeout = setTimeout(() => {
                testSocket.close();
                resolve({
                    success: false,
                    error: 'Connection timeout after 10 seconds',
                    url: wsUrl
                });
            }, 10000);

            testSocket.onopen = () => {
                console.log('✅ WebSocket test connection successful');
                clearTimeout(timeout);
                testSocket.close();
                resolve({
                    success: true,
                    url: wsUrl
                });
            };

            testSocket.onerror = (error) => {
                console.error('❌ WebSocket test connection error:', error);
                clearTimeout(timeout);
                resolve({
                    success: false,
                    error: `Connection error: ${error.type || 'Unknown error'}`,
                    url: wsUrl
                });
            };

            testSocket.onclose = (event) => {
                console.log('🔌 WebSocket test connection closed:', event.code, event.reason);
                if (event.code !== 1000) { // Not a normal close
                    clearTimeout(timeout);
                    resolve({
                        success: false,
                        error: `Connection closed with code ${event.code}: ${event.reason}`,
                        url: wsUrl
                    });
                }
            };

        } catch (error) {
            console.error('❌ WebSocket test failed:', error);
            const errorMessage = error instanceof Error ? error.message : 'Unknown error';
            resolve({
                success: false,
                error: `Failed to create WebSocket: ${errorMessage}`,
                url: 'N/A'
            });
        }
    });
};

export const debugWebSocketInfo = () => {
    console.log('🔍 WebSocket Debug Info:');
    console.log('- API Base URL:', API_BASE_URL);
    console.log('- WS Base URL:', WS_BASE_URL);
    console.log('- WebSocket available:', typeof WebSocket !== 'undefined');
    console.log('- Global WebSocket:', global.WebSocket ? 'Available' : 'Not available');
};
