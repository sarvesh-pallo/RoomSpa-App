import React, { useState, useRef, useEffect } from 'react';
import { 
    View, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    FlatList, 
    KeyboardAvoidingView, 
    Platform,
    Alert,
    ActivityIndicator,
    SafeAreaView
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/authContext';
import { 
    fetchConversations, 
    fetchMessages, 
    ChatWebSocketManager, 
    type Conversation, 
    type ChatMessage 
} from '../../services/chatService';
import { testWebSocketConnection, debugWebSocketInfo } from '../../services/websocketTest';
import { networkDiagnostics } from '../../services/networkTest';
import { getAuthToken } from '../../services/storageService';
import { getUserProfile } from '../../services/authService';

interface Message {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
    sender_id: string;
    message_id?: string;
}

const ChatScreen = () => {
    const router = useRouter();
    const params = useLocalSearchParams();
    const { userData } = useAuth();
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [actualCustomerId, setActualCustomerId] = useState<string>('');
    const flatListRef = useRef<FlatList>(null);
    const wsManager = useRef<ChatWebSocketManager | null>(null);

    // Hardcoded IDs for testing WebSocket functionality
    const HARDCODED_CUSTOMER_ID = "113";
    const HARDCODED_THERAPIST_ID = "122";
    
    // Get conversation info from params or use hardcoded defaults
    const conversationId = params.conversation_id as string;
    const customerId = HARDCODED_CUSTOMER_ID; // Hardcoded for testing
    const therapistId = HARDCODED_THERAPIST_ID; // Hardcoded for testing
    const bookingId = params.booking_id as string;
    const therapistName = params.therapist_name as string || 'Test Therapist';



    useEffect(() => {
        initializeChat();
        return () => {
            if (wsManager.current) {
                wsManager.current.disconnect();
            }
        };
    }, []);

    useEffect(() => {
        // Auto-scroll to bottom when new messages are added
        if (flatListRef.current && messages.length > 0) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 100);
        }
    }, [messages]);

    const initializeChat = async () => {
        try {
            setIsLoading(true);
            
            // Get actual customer ID from profile
            await fetchCustomerId();
            
            await loadConversations();
            
            // Always try to initialize WebSocket, even without a specific conversation
            await initializeWebSocket();
        } catch (error) {
            Alert.alert('Error', 'Failed to initialize chat');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchCustomerId = async () => {
        // Use hardcoded customer ID for testing
        setActualCustomerId(HARDCODED_CUSTOMER_ID);
        console.log('🔧 Using hardcoded customer ID:', HARDCODED_CUSTOMER_ID);
    };

    const loadConversations = async () => {
        try {
            const response = await fetchConversations();
            if (response.success && response.data) {
                setConversations(response.data);
                
                // If we have a specific conversation ID, find and set it
                if (conversationId && response.data.length > 0) {
                    const conversation = response.data.find((conv: Conversation) => conv.id.toString() === conversationId);
                    if (conversation) {
                        setSelectedConversation(conversation);
                        await loadMessages(conversation.id.toString());
                    }
                } else if (response.data.length > 0) {
                    // Select first conversation if no specific one requested
                    setSelectedConversation(response.data[0]);
                    await loadMessages(response.data[0].id.toString());
                }
            }
        } catch (error) {
            // Handle error silently
        }
    };

    const loadMessages = async (convId: string) => {
        try {
            const response = await fetchMessages(convId);
            if (response.success && response.data) {
                const finalCustomerId = HARDCODED_CUSTOMER_ID;
                const formattedMessages: Message[] = response.data.map((msg: ChatMessage) => ({
                    id: msg.id.toString(),
                    text: msg.content,
                    isUser: msg.sender.toString() === finalCustomerId,
                    timestamp: new Date(msg.created_at),
                    sender_id: msg.sender.toString(),
                    message_id: msg.id.toString()
                }));
                console.log('📚 Loaded', formattedMessages.length, 'historical messages');
                setMessages(formattedMessages);
            }
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    };

    const initializeWebSocket = async () => {
        // Use hardcoded IDs for testing
        const finalCustomerId = HARDCODED_CUSTOMER_ID;
        const finalTherapistId = HARDCODED_THERAPIST_ID;
        
        console.log('🔧 Initializing WebSocket with hardcoded IDs:', {
            customerId: finalCustomerId,
            therapistId: finalTherapistId
        });

        try {
            const token = await getAuthToken();
            if (!token) {
                Alert.alert('Error', 'Authentication required');
                return;
            }

            wsManager.current = new ChatWebSocketManager(
                finalCustomerId,
                finalTherapistId,
                token,
                handleWebSocketMessage,
                setIsConnected
            );

            console.log('🔌 Attempting to connect WebSocket...');
            wsManager.current.connect();
        } catch (error) {
            console.error('❌ WebSocket initialization error:', error);
            Alert.alert('Error', 'Failed to connect to chat service');
        }
    };

    const handleWebSocketMessage = (data: any) => {
        console.log('📨 Received WebSocket message:', data);
        
        const finalCustomerId = HARDCODED_CUSTOMER_ID;
        const newMessage: Message = {
            id: data.message_id || Date.now().toString(),
            text: data.message,
            isUser: data.sender_id === finalCustomerId,
            timestamp: new Date(data.timestamp),
            sender_id: data.sender_id,
            message_id: data.message_id
        };

        console.log('✅ Adding message to chat:', newMessage);
        setMessages(prev => [...prev, newMessage]);
    };

    // Helper function to get therapist name from conversation
    const getTherapistName = (): string => {
        if (!selectedConversation) return 'Therapist';
        
        // Find therapist in participants (therapist_id = 122)
        const therapist = selectedConversation.participants_details.find(
            participant => participant.id.toString() === HARDCODED_THERAPIST_ID
        );
        
        return therapist?.name || 'Therapist';
    };

    // Helper function to get conversation title
    const getConversationTitle = (): string => {
        if (!selectedConversation) return 'Chat';
        
        // If there's a title, use it
        if (selectedConversation.title) {
            return selectedConversation.title;
        }
        
        // Otherwise, show the other participant's name
        if (selectedConversation.other_participant) {
            return selectedConversation.other_participant.name;
        }
        
        // Fallback: find the participant who is not the current user
        const otherParticipant = selectedConversation.participants_details.find(
            participant => participant.id.toString() !== HARDCODED_CUSTOMER_ID
        );
        
        return otherParticipant?.name || 'Chat';
    };



    const testConnection = async () => {
        try {
            const token = await getAuthToken();
            if (!token) {
                Alert.alert('Error', 'No authentication token found');
                return;
            }

            Alert.alert('Testing Connection', 'Running comprehensive network diagnostics...');
            
            // Run network diagnostics first
            await networkDiagnostics(token);
            
            // Get WebSocket Manager debug info if available
            if (wsManager.current) {
                const debugInfo = wsManager.current.getDebugInfo();
                console.log('WebSocket Manager Debug Info:', JSON.stringify(debugInfo, null, 2));
            }
            
            // Test with hardcoded values
            const testCustomerId = HARDCODED_CUSTOMER_ID;
            const testTherapistId = HARDCODED_THERAPIST_ID;
            
            console.log('🔄 Testing WebSocket with hardcoded IDs:', { testCustomerId, testTherapistId });
            
            // Then test WebSocket specifically
            const result = await testWebSocketConnection(testCustomerId, testTherapistId, token);
            
            if (result.success) {
                Alert.alert('✅ Connection Test', 'WebSocket connection successful!');
            } else {
                Alert.alert('❌ Connection Test Failed', `Error: ${result.error}\n\nURL: ${result.url}\n\nCheck console for detailed diagnostics.`);
            }
        } catch (error) {
            Alert.alert('Test Error', `Failed to test connection: ${error}`);
        }
    };

    const sendMessage = () => {
        if (!inputText.trim()) return;

        const finalCustomerId = HARDCODED_CUSTOMER_ID;
        const messageText = inputText.trim();
        
        console.log('📤 Attempting to send message:', messageText);

        if (wsManager.current && wsManager.current.isConnected()) {
            const success = wsManager.current.sendMessage(messageText);
            if (success) {
                console.log('✅ Message sent successfully');
                // Clear input immediately, message will be added when WebSocket echoes it back
                setInputText('');
            } else {
                console.error('❌ Failed to send message');
                Alert.alert('Error', 'Failed to send message. Please check your connection.');
            }
        } else {
            console.warn('⚠️ WebSocket not connected, attempting to reconnect...');
            // If not connected, try to reconnect and queue the message
            Alert.alert('Connection Issue', 'WebSocket not connected. Trying to reconnect...', [
                {
                    text: 'OK',
                    onPress: () => {
                        // Try to reconnect
                        if (wsManager.current) {
                            wsManager.current.connect();
                        } else {
                            initializeWebSocket();
                        }
                    }
                }
            ]);
        }
    };

    const formatTime = (date: Date) => {
        const now = new Date();
        const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
        
        if (diffInMinutes < 1) {
            return 'Just now';
        } else if (diffInMinutes < 60) {
            return `${diffInMinutes}m ago`;
        } else if (diffInMinutes < 1440) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        } else {
            return date.toLocaleDateString();
        }
    };

    const renderMessage = ({ item }: { item: Message }) => (
        <View className={`mb-3 ${item.isUser ? 'items-end' : 'items-start'}`}>
            {!item.isUser && (
                <View className="flex-row items-center mb-1">
                    <View className="w-6 h-6 rounded-full bg-primary items-center justify-center">
                        <Ionicons name="person" size={12} color="white" />
                    </View>
                    <Text className="ml-2 text-xs text-gray-500 font-medium">
                        {getTherapistName()}
                    </Text>
                </View>
            )}
            
            <View className={`max-w-[75%] px-3 py-2 rounded-2xl ${
                item.isUser 
                    ? 'bg-purple-500 rounded-br-md' 
                    : 'bg-gray-200 rounded-bl-md'
            }`}>
                <Text className={`text-sm ${item.isUser ? 'text-white' : 'text-gray-800'}`}>
                    {item.text}
                </Text>
            </View>
            
            <Text className={`text-xs text-gray-400 mt-1 ${item.isUser ? 'text-right' : 'text-left'}`}>
                {formatTime(item.timestamp)}
            </Text>
        </View>
    );

    if (isLoading) {
        return (
            <View className="flex-1 bg-white justify-center items-center">
                <ActivityIndicator size="large" color="#9E39BF" />
                <Text className="mt-4 text-gray-600">Loading chat...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white">
            <StatusBar style="dark" />
            
            {/* Header */}
            <View className="pb-4 px-4 border-b border-gray-100">
                <View className="flex-row items-center">
                    <TouchableOpacity 
                        onPress={() => router.back()}
                        className="mr-4"
                    >
                        <Ionicons name="chevron-back" size={24} color="#333" />
                    </TouchableOpacity>
                    <View className="flex-1">
                        <Text className="text-xl font-semibold text-center">
                            {therapistName || getConversationTitle()}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Messages */}
            {messages.length === 0 ? (
                <View className="flex-1 justify-center items-center px-8">
                    <Ionicons name="chatbubbles-outline" size={64} color="#ccc" />
                    <Text className="text-gray-500 text-center mt-4">
                        No messages yet. Start the conversation!
                    </Text>
                </View>
            ) : (
                <FlatList
                    ref={flatListRef}
                    data={messages}
                    keyExtractor={item => item.id}
                    renderItem={renderMessage}
                    className="flex-1 px-4"
                    contentContainerStyle={{ paddingTop: 16, paddingBottom: 16 }}
                    showsVerticalScrollIndicator={false}
                />
            )}

            {/* Input Area */}
            <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
                className="border-t border-gray-100"
            >
                <View className="flex-row items-center px-4 py-3 bg-white">
                    <TouchableOpacity className="mr-3">
                        <Ionicons name="add-circle-outline" size={24} color="#9E39BF" />
                    </TouchableOpacity>
                    
                    <View className="flex-1 flex-row items-center bg-gray-50 rounded-full px-4 py-3 border border-gray-200">
                        <TextInput
                            value={inputText}
                            onChangeText={setInputText}
                            placeholder="Type your message"
                            placeholderTextColor="#999"
                            className="flex-1 text-base"
                            multiline={false}
                            maxLength={500}
                            onSubmitEditing={sendMessage}
                            returnKeyType="send"
                            blurOnSubmit={false}
                            editable={true}
                        />
                        <TouchableOpacity onPress={() => Alert.alert('Feature', 'Emoji picker coming soon!')}>
                            <Ionicons name="happy-outline" size={20} color="#999" />
                        </TouchableOpacity>
                    </View>
                    
                    <TouchableOpacity 
                        onPress={sendMessage}
                        className="ml-3 bg-primary rounded-full p-2"
                        disabled={!inputText.trim()}
                        style={{ opacity: inputText.trim() ? 1 : 0.5 }}
                    >
                        <Ionicons name="send" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default ChatScreen;
