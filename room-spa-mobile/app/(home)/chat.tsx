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
    SafeAreaView,
    Keyboard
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
import { getAuthToken } from '../../services/storageService';
import { getUserProfile } from '../../services/authService';
import { getBookingWithDynamicIds, DynamicBookingResult } from '../../services/bookingService';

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
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [keyboardHeight, setKeyboardHeight] = useState(0);
    const [inputHeight, setInputHeight] = useState(40);
    const [bookingData, setBookingData] = useState<DynamicBookingResult | null>(null);
    const [isLoadingBooking, setIsLoadingBooking] = useState(true);
    const [loading, setLoading] = useState(false);
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
    const [actualCustomerId, setActualCustomerId] = useState<string>('');
    const [therapistName, setTherapistName] = useState<string>('');

    // Dynamic IDs from booking flow
    const customerId = bookingData?.customerId || "";
    const therapistId = bookingData?.therapistId || "";

    const flatListRef = useRef<FlatList>(null);
    const wsManager = useRef<ChatWebSocketManager | null>(null);

    // Load booking data with dynamic IDs
    const loadBookingData = async () => {
        try {
            setIsLoadingBooking(true);
            console.log('🔄 Loading booking data for chat...');
            
            // Extract customer_id and therapist_id from route params if available
            const routeCustomerId = params.customer_id as string;
            const routeTherapistId = params.therapist_id as string;
            const routeBookingId = params.booking_id as string;
            
            console.log('Route params:', {
                customer_id: routeCustomerId,
                therapist_id: routeTherapistId,
                booking_id: routeBookingId
            });
            
            // Try to get booking data with the provided customer_id and therapist_id
            const result = await getBookingWithDynamicIds(
                routeBookingId, // Optional pending request ID
                routeCustomerId, // Customer ID from route params
                routeTherapistId // Therapist ID from route params
            );
            
            if (result.success) {
                console.log('✅ Booking data loaded:', result);
                setBookingData(result);
            } else {
                console.error('❌ Failed to load booking data:', result.error);
                
                // If we have both customer_id and therapist_id from route params, use them directly
                if (routeCustomerId && routeTherapistId) {
                    console.log('🔄 Using customer_id and therapist_id directly from route params');
                    setBookingData({
                        success: true,
                        customerId: routeCustomerId,
                        therapistId: routeTherapistId,
                        bookingId: routeBookingId || 'direct_params'
                    });
                } else {
                    // No fallback to hardcoded values - show error and return
                    console.error('❌ Failed to load booking data:', result.error);
                    Alert.alert('Error', 'Failed to load booking information. Please try again.');
                    return;
                }
            }
        } catch (error) {
            console.error('❌ Error loading booking data:', error);
            Alert.alert('Error', 'Failed to load booking information. Please try again.');
            return;
        } finally {
            setIsLoadingBooking(false);
        }
    };

    useEffect(() => {
        loadBookingData();
    }, []);

    const loadUserProfile = async () => {
        try {
            const token = await getAuthToken();
            if (!token) {
                console.error('No auth token available for user profile');
                return;
            }
            const profile = await getUserProfile(token);
            setCurrentUser(profile);
        } catch (error) {
            console.error('Failed to load user profile:', error);
        }
    };

    useEffect(() => {
        if (!bookingData || !customerId || !therapistId) return;
        
        loadUserProfile();
        loadConversations();
        initializeWebSocket();
        
        // Keyboard event listeners
        const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', (e) => {
            setKeyboardHeight(e.endCoordinates.height);
        });
        
        const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
            setKeyboardHeight(0);
        });
        
        return () => {
            wsManager.current?.disconnect();
            keyboardDidShowListener.remove();
            keyboardDidHideListener.remove();
        };
    }, [bookingData, customerId, therapistId]);

    const initializeWebSocket = async () => {
        try {
            // Get auth token for WebSocket connection
            const token = await getAuthToken();
            if (!token) {
                console.error('No auth token available for WebSocket');
                return;
            }
            
            // Initialize WebSocket connection with dynamic IDs
            wsManager.current = new ChatWebSocketManager(
                customerId, 
                therapistId, 
                token,
                handleWebSocketMessage,
                (connected: boolean) => setIsConnected(connected)
            );
            
            // Connect the WebSocket
            wsManager.current.connect();
            
            // Set up connection change handler
            if (wsManager.current) {
                // Use a different approach since onConnectionChange is private
                const checkConnection = () => {
                    if (wsManager.current) {
                        setIsConnected(wsManager.current.isConnected());
                    }
                };
                
                // Check connection status periodically
                const connectionInterval = setInterval(checkConnection, 1000);
                
                // Clean up interval on unmount
                return () => clearInterval(connectionInterval);
            }
        } catch (error) {
            console.error('Failed to initialize WebSocket:', error);
        }
    };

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
            setLoading(true);
            
            // Get actual customer ID from profile
            await fetchCustomerId();
            
            await loadConversations();
            
            // Always try to initialize WebSocket, even without a specific conversation
            await initializeWebSocket();
        } catch (error) {
            Alert.alert('Error', 'Failed to initialize chat');
        } finally {
            setLoading(false);
        }
    };

    const fetchCustomerId = async () => {
        // Use dynamic customer ID from booking data
        setActualCustomerId(customerId);
        console.log('🔧 Using dynamic customer ID:', customerId);
    };

    const loadConversations = async () => {
        try {
            const response = await fetchConversations();
            if (response.success && response.data) {
                setConversations(response.data);
                
                // If we have a specific conversation ID, find and set it
                if (params.conversation_id && response.data.length > 0) {
                    const conversation = response.data.find((conv: Conversation) => conv.id.toString() === params.conversation_id);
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
                const finalCustomerId = customerId;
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



    const handleWebSocketMessage = (data: any) => {
        console.log('📨 Received WebSocket message:', data);
        
        const finalCustomerId = customerId;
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
            participant => participant.id.toString() === therapistId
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
            participant => participant.id.toString() !== customerId
        );
        
        return otherParticipant?.name || 'Chat';
    };



    const sendMessage = () => {
        if (!inputText.trim()) return;

        const finalCustomerId = customerId;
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
        <View className={`mb-4 ${item.isUser ? 'items-end' : 'items-start'}`}>
            {!item.isUser && (
                <View className="flex-row items-center mb-2">
                    <View className="w-8 h-8 rounded-full bg-primary items-center justify-center">
                        <Ionicons name="person" size={14} color="white" />
                    </View>
                    <Text className="ml-2 text-sm text-gray-600 font-medium">
                        {getTherapistName()}
                    </Text>
                </View>
            )}
            
            <View className={`max-w-[80%] px-5 py-4 rounded-3xl ${
                item.isUser 
                    ? 'bg-primary rounded-br-lg' 
                    : 'bg-gray-200 rounded-bl-lg'
            }`}>
                <Text className={`text-base leading-5 ${item.isUser ? 'text-white' : 'text-gray-800'}`}>
                    {item.text}
                </Text>
            </View>
            
            <Text className={`text-sm text-gray-500 mt-2 ${item.isUser ? 'text-right' : 'text-left'}`}>
                {formatTime(item.timestamp)}
            </Text>
        </View>
    );

    if (isLoadingBooking) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={{ marginTop: 16, fontSize: 16, color: '#666' }}>
                        Loading booking data...
                    </Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!bookingData || !customerId || !therapistId) {
        return (
            <SafeAreaView style={{ flex: 1, backgroundColor: '#f8f9fa' }}>
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ fontSize: 16, color: '#666', textAlign: 'center', paddingHorizontal: 20 }}>
                        Unable to load booking information. Please ensure you have an active booking.
                    </Text>
                    <TouchableOpacity 
                        style={{ marginTop: 20, backgroundColor: '#007AFF', paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 }}
                        onPress={loadBookingData}
                    >
                        <Text style={{ color: 'white', fontSize: 16 }}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <View className="flex-1 bg-white">
            <SafeAreaView className="flex-1">
                <StatusBar style="dark" />
                
                {/* Header */}
                <View className="mt-8 pt-2 pb-4 px-4 border-b border-gray-100 bg-white">
                    <View className="flex-row items-center">
                        <TouchableOpacity 
                            onPress={() => router.back()}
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
                        contentContainerStyle={{ 
                            paddingTop: 16, 
                            paddingBottom: Math.max(16, keyboardHeight > 0 ? 20 : 16)
                        }}
                        showsVerticalScrollIndicator={false}
                    />
                )}

                {/* Input Area */}
                <KeyboardAvoidingView 
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
                    className="border-t border-gray-100"
                    style={{ marginBottom: Platform.OS === 'android' ? keyboardHeight : 0 }}
                >
                    <View className="flex-row items-center px-4 py-8 bg-white">
                        <View className="flex-1 flex-row items-center bg-gray-50 rounded-lg px-4 py-1 border border-gray-200 mr-3">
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
                        </View>
                        
                        <TouchableOpacity 
                            onPress={sendMessage}
                            className="bg-primary rounded-full p-2"
                            disabled={!inputText.trim()}
                            style={{ opacity: inputText.trim() ? 1 : 0.5 }}
                        >
                            <Ionicons name="send" size={20} color="white" />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
};

export default ChatScreen;
