// Polyfills for React Native WebSocket and URL
import 'react-native-url-polyfill/auto';

// React Native has built-in WebSocket support, but we can enhance it
if (!global.WebSocket) {
    console.warn('WebSocket not available in this environment');
} else {
    console.log('WebSocket is available globally');
}

// Ensure we have proper URL support
if (!global.URL) {
    console.warn('URL not available in this environment');
} else {
    console.log('URL is available globally');
}

// Debug WebSocket connections
const originalWebSocket = global.WebSocket;
if (originalWebSocket) {
    global.WebSocket = class extends originalWebSocket {
        constructor(url, protocols) {
            console.log('WebSocket connection attempt:', url);
            super(url, protocols);
            
            this.addEventListener('open', () => {
                console.log('WebSocket connected to:', url);
            });
            
            this.addEventListener('error', (error) => {
                console.error('WebSocket error:', error);
            });
            
            this.addEventListener('close', (event) => {
                console.log('WebSocket closed:', event.code, event.reason);
            });
        }
    };
}

console.log('Polyfills loaded successfully');
