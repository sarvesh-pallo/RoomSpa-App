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
import { useAuth } from '../../../context/authContext';
import { 
    fetchConversations, 
    fetchMessages, 
    ChatWebSocketManager, 
    type Conversation, 
    type ChatMessage 
} from '../../../services/chatService';
import { getAuthToken } from '../../../services/storageService';
import { getUserProfile } from '../../../services/authService';
import { getBookingWithDynamicIds, DynamicBookingResult } from '../../../services/bookingService';

interface Message {
    id: string;
    text: string;
    isUser: boolean;
    timestamp: Date;
    sender_id: string;
    message_id?: string;
}

const TherapistChatScreen = () => {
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
    const [actualTherapistId, setActualTherapistId] = useState<string>('');
    const [customerName, setCustomerName] = useState<string>('');

    // Get customer ID from route params first, then fall back to booking data
    const routeCustomerId = params.customer_id as string;
    const routeBookingId = params.booking_id as string;
    
    // Debug route params
    console.log('🔍 DEBUG - Route params:', { 
        customer_id: routeCustomerId,
        booking_id: routeBookingId,
        raw_params: params
    });
    
    // For customer ID, prioritize route params over booking data
    const customerId = routeCustomerId || bookingData?.customerId || "";
    
    // For therapist ID, we'll use the current user's ID since they are logged in as a therapist
    // Initialize with params.therapist_id if available, otherwise it will be set in loadUserProfile
    const [therapistId, setTherapistId] = useState<string>(params.therapist_id ? String(params.therapist_id) : "");
    
    // Call loadUserProfile immediately to ensure we have the therapist ID
    useEffect(() => {
        loadUserProfile();
    }, []);
    
    // Debug IDs
    console.log('🔍 DEBUG - IDs being used:', { 
        customerId, 
        therapistId: therapistId || "Will be set from user profile"
    });

    const flatListRef = useRef<FlatList>(null);
    const wsManager = useRef<ChatWebSocketManager | null>(null);

    // Load booking data with dynamic IDs
    const loadBookingData = async () => {
        try {
            setIsLoadingBooking(true);
            console.log('🔄 Loading booking data for therapist chat...');
            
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
            
            // Extract therapist ID from profile
            if (profile?.data?.id) {
                const profileTherapistId = profile.data.id.toString();
                console.log('🔑 Using therapist ID from profile:', profileTherapistId);
                setTherapistId(profileTherapistId);
                setActualTherapistId(profileTherapistId);
            } else {
                console.error('No therapist ID found in user profile');
            }
        } catch (error) {
            console.error('Failed to load user profile:', error);
        }
    };

    useEffect(() => {
        console.log('📡 DEBUG - useEffect triggered with:', { 
            hasBookingData: !!bookingData, 
            customerId, 
            therapistId 
        });
        
        // Always load user profile first to ensure therapist ID is set
        loadUserProfile();
        
        // Only proceed with other initialization if we have the required IDs
        if (customerId && therapistId) {
            console.log('🔑 Have required IDs, initializing chat:', { customerId, therapistId });
            loadConversations();
            
            // Initialize WebSocket with a slight delay to ensure IDs are properly set
            setTimeout(() => {
                console.log('📡 DEBUG - Initializing WebSocket after delay with:', { 
                    customerId, 
                    therapistId 
                });
                initializeWebSocket();
            }, 500);
        } else {
            console.warn('⚠️ Missing required IDs for chat initialization, waiting for profile to load');
        }
        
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
            
            // Verify we have a valid customer ID
            if (!customerId) {
                console.error('No customer ID available for WebSocket connection');
                Alert.alert('Connection Error', 'Missing customer information. Please try again.');
                return;
            }
            
            // Verify we have a valid therapist ID (should be set from user profile)
            if (!therapistId) {
                console.error('No therapist ID available for WebSocket connection');
                Alert.alert('Connection Error', 'Please wait while we load your profile information.');
                
                // Wait a moment and try again
                setTimeout(() => {
                    loadUserProfile().then(() => {
                        // Try to initialize again after loading profile
                        setTimeout(initializeWebSocket, 500);
                    });
                }, 1000);
                return;
            }
            
            console.log('🔄 Initializing WebSocket with IDs:', { 
                customerId, 
                therapistId
            });
            
            // Initialize WebSocket connection with IDs
            wsManager.current = new ChatWebSocketManager(
                customerId, 
                therapistId, 
                token,
                handleWebSocketMessage,
                (connected: boolean) => setIsConnected(connected)
            );
            
            // Connect the WebSocket
            wsManager.current.connect();
            
            // Check connection status after a short delay
            setTimeout(() => {
                if (wsManager.current && wsManager.current.isConnected()) {
                    console.log('✅ WebSocket connected successfully');
                } else {
                    console.warn('⚠️ WebSocket failed to connect after initialization');
                }
            }, 2000);
            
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

    const fetchTherapistId = async () => {
        // Use dynamic therapist ID from booking data
        setActualTherapistId(therapistId);
        console.log('🔧 Using dynamic therapist ID:', therapistId);
    };

    const loadConversations = async () => {
        try {
            const response = await fetchConversations();
            if (response.success && response.data) {
                setConversations(response.data);
                
                // Try to find conversation with the current customer
                const existingConversation = response.data.find(
                    (conv: Conversation) => 
                        conv.participants.includes(Number(customerId)) && 
                        conv.participants.includes(Number(therapistId))
                );
                
                if (existingConversation) {
                    console.log('✅ Found existing conversation:', existingConversation);
                    setSelectedConversation(existingConversation);
                    await loadMessages(existingConversation.id.toString());
                    
                    // Extract customer name from conversation
                    const customerParticipant = existingConversation.participants_details?.find(
                        (p: any) => p.id.toString() === customerId
                    );
                    
                    if (customerParticipant) {
                        setCustomerName(customerParticipant.name || 'Customer');
                    } else {
                        setCustomerName(params.customer_name as string || 'Customer');
                    }
                } else {
                    console.log('⚠️ No existing conversation found, will create one when sending first message');
                    setCustomerName(params.customer_name as string || 'Customer');
                }
            }
        } catch (error) {
            console.error('Failed to load conversations:', error);
        }
    };

    const loadMessages = async (conversationId: string) => {
        try {
            const response = await fetchMessages(conversationId);
            if (response.success && response.data) {
                console.log(`📚 Loaded ${response.data.length} historical messages`);
                
                // Convert API messages to our Message format
                const formattedMessages = response.data.map((msg: ChatMessage) => ({
                    id: msg.id.toString(),
                    text: msg.content,
                    isUser: msg.sender.toString() === therapistId,
                    timestamp: new Date(msg.created_at),
                    sender_id: msg.sender.toString(),
                    message_id: msg.id.toString()
                }));
                
                setMessages(formattedMessages);
            }
        } catch (error) {
            console.error('Failed to load messages:', error);
        }
    };

    // Keep track of processed message IDs to prevent duplicates
    const processedMessageIds = useRef<Set<string>>(new Set());
    
    const handleWebSocketMessage = (data: any) => {
        if (data.type === 'message') {
            // Use message_id for deduplication
            const messageId = data.message_id?.toString();
            if (!messageId) {
                console.error('Received message without ID:', data);
                return;
            }
            
            // Check if we've already processed this message
            if (processedMessageIds.current.has(messageId)) {
                console.log('🔔 Duplicate message already processed, ignoring:', messageId);
                return;
            }
            
            // Add to processed set
            processedMessageIds.current.add(messageId);
            
            // Create a unique ID for React key
            const uniqueId = `msg_${messageId}_${Date.now()}`;
            
            const newMessage: Message = {
                id: uniqueId,
                text: data.message,
                isUser: data.sender_id === therapistId,
                timestamp: new Date(data.timestamp || Date.now()),
                sender_id: data.sender_id,
                message_id: messageId
            };
            
            // Add message to state (use functional update to ensure we're working with latest state)
            setMessages(prevMessages => {
                // Double-check that message isn't already in the list
                if (prevMessages.some(msg => msg.message_id === messageId)) {
                    return prevMessages;
                }
                return [...prevMessages, newMessage];
            });
        }
    };

    const sendMessage = () => {
        if (!inputText.trim() || !wsManager.current) return;
        
        // Send message via WebSocket
        wsManager.current.sendMessage(inputText);
        
        // Clear input
        setInputText('');
    };

    const renderMessage = ({ item }: { item: Message }) => (
        <View 
            style={{ 
                alignSelf: item.isUser ? 'flex-end' : 'flex-start',
                backgroundColor: item.isUser ? '#9E39BF' : '#F0F0F0',
                padding: 12,
                borderRadius: 16,
                marginVertical: 4,
                marginHorizontal: 8,
                maxWidth: '80%'
            }}
        >
            <Text style={{ color: item.isUser ? 'white' : 'black', fontSize: 16 }}>
                {item.text}
            </Text>
            <Text 
                style={{ 
                    color: item.isUser ? 'rgba(255,255,255,0.7)' : 'gray', 
                    fontSize: 10,
                    marginTop: 4
                }}
            >
                {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </Text>
        </View>
    );

    if (isLoadingBooking) {
        return (
            <View className="flex-1 justify-center items-center bg-white">
                <ActivityIndicator size="large" color="#9E39BF" />
                <Text className="mt-4 text-gray-600">Loading chat...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white mt-5">
            <StatusBar style="dark" />
            
            {/* Header */}
            <View className="flex-row items-center p-4 border-b border-gray-200">
                <TouchableOpacity onPress={() => router.back()} className="mr-4">
                    <Ionicons name="chevron-back" size={24} color="#333" />
                </TouchableOpacity>
                <View className="flex-1">
                    <Text className="font-bold text-lg">{customerName || 'Customer'}</Text>
                    <View className="flex-row items-center">
                        <View 
                            style={{ 
                                width: 8, 
                                height: 8, 
                                borderRadius: 4, 
                                backgroundColor: isConnected ? '#4CAF50' : '#F44336',
                                marginRight: 6
                            }} 
                        />
                        <Text className="text-xs text-gray-500">
                            {isConnected ? 'Connected' : 'Disconnected'}
                        </Text>
                    </View>
                </View>
            </View>
            
            {/* Messages */}
            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={renderMessage}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ paddingVertical: 16 }}
                inverted={false}
            />
            
            {/* Input Area */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
            >
                <View 
                    className="flex-row items-center border-t border-gray-200 p-2 bg-white"
                    style={{ paddingBottom: Math.max(8, keyboardHeight ? 8 : 24) }}
                >
                    <TextInput
                        className="flex-1 border border-gray-300 rounded-full px-4 py-2 mr-2 bg-gray-100"
                        placeholder="Type a message..."
                        value={inputText}
                        onChangeText={setInputText}
                        multiline
                        style={{ maxHeight: 100 }}
                        onContentSizeChange={(e) => {
                            const height = Math.min(100, Math.max(40, e.nativeEvent.contentSize.height));
                            setInputHeight(height);
                        }}
                    />
                    <TouchableOpacity 
                        className="w-10 h-10 rounded-full bg-primary justify-center items-center"
                        onPress={sendMessage}
                        disabled={!inputText.trim() || !isConnected}
                    >
                        <Ionicons name="send" size={20} color="white" />
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default TherapistChatScreen;
