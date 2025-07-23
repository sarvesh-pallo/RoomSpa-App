/**
 * Network connectivity test utility
 * Test both REST API and WebSocket connectivity
 */

import { EXPO_PUBLIC_API_BASE_URL } from '@env';

const API_BASE_URL = EXPO_PUBLIC_API_BASE_URL || 'https://spa.manishdashsharma.site';

export const testRestAPIConnectivity = async (): Promise<{
    success: boolean;
    status?: number;
    error?: string;
}> => {
    try {
        console.log('🔄 Testing REST API connectivity to:', API_BASE_URL);
        
        const response = await fetch(`${API_BASE_URL}/health`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
            },
        });

        if (response.ok) {
            console.log('✅ REST API connectivity successful');
            return {
                success: true,
                status: response.status
            };
        } else {
            console.warn('⚠️ REST API returned non-200 status:', response.status);
            return {
                success: false,
                status: response.status,
                error: `HTTP ${response.status}: ${response.statusText}`
            };
        }
    } catch (error) {
        console.error('❌ REST API connectivity test failed:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
            success: false,
            error: `Network error: ${errorMessage}`
        };
    }
};

export const testChatAPIEndpoint = async (token: string): Promise<{
    success: boolean;
    status?: number;
    error?: string;
}> => {
    try {
        console.log('🔄 Testing Chat API endpoint...');
        
        const response = await fetch(`${API_BASE_URL}/api/chat/conversations/`, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        });

        if (response.ok) {
            console.log('✅ Chat API endpoint accessible');
            return {
                success: true,
                status: response.status
            };
        } else {
            console.warn('⚠️ Chat API endpoint returned:', response.status);
            return {
                success: false,
                status: response.status,
                error: `HTTP ${response.status}: ${response.statusText}`
            };
        }
    } catch (error) {
        console.error('❌ Chat API endpoint test failed:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        return {
            success: false,
            error: `Network error: ${errorMessage}`
        };
    }
};

export const networkDiagnostics = async (token?: string) => {
    console.log('🔍 Running Network Diagnostics...');
    console.log('-----------------------------------');
    
    // Test 1: Basic API connectivity
    const restTest = await testRestAPIConnectivity();
    console.log('1. REST API Test:', restTest.success ? '✅ PASS' : '❌ FAIL', restTest.error || '');
    
    // Test 2: Chat API endpoint
    if (token) {
        const chatTest = await testChatAPIEndpoint(token);
        console.log('2. Chat API Test:', chatTest.success ? '✅ PASS' : '❌ FAIL', chatTest.error || '');
    } else {
        console.log('2. Chat API Test: ⏭️ SKIPPED (no token)');
    }
    
    // Test 3: Environment info
    console.log('3. Environment Info:');
    console.log('   - API Base URL:', API_BASE_URL);
    console.log('   - WebSocket available:', typeof WebSocket !== 'undefined' ? '✅ YES' : '❌ NO');
    console.log('   - Token provided:', token ? '✅ YES' : '❌ NO');
    
    console.log('-----------------------------------');
};
