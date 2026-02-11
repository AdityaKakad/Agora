import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { CustomerStackParamList } from '../types/navigation';
import { useAuthStore } from '../stores/authStore';
import { AIAgentService } from '../services/aiAgentService';
import { styles } from './AIAgentChatScreen.styles';
import { theme } from '../theme';

type AIAgentChatRouteProp = RouteProp<CustomerStackParamList, 'AIAgentChat'>;
type AIAgentChatNavigationProp = StackNavigationProp<CustomerStackParamList, 'AIAgentChat'>;

interface Message {
  id: string;
  text: string;
  fromAI: boolean;
  timestamp: Date;
  messageType: 'text' | 'offer' | 'counter_offer' | 'acceptance' | 'system';
  offerData?: {
    originalPrice: number;
    proposedPrice: number;
    discount: number;
    conditions?: string[];
    timing?: string;
    extras?: string[];
  };
}

interface BusinessInfo {
  businessId: string;
  businessName: string;
  category: string;
  rating: number;
}

export default function AIAgentChatScreen() {
  const route = useRoute<AIAgentChatRouteProp>();
  const navigation = useNavigation<AIAgentChatNavigationProp>();
  const { user, isAuthenticated, accessToken } = useAuthStore();
  
  // Route params
  const { businessId, dealId, businessName } = route.params;
  
  // State
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo | null>(null);
  const [negotiationStatus, setNegotiationStatus] = useState<'starting' | 'active' | 'completed' | 'cancelled'>('starting');
  
  // Refs
  const flatListRef = useRef<FlatList>(null);
  const aiAgentService = useRef(new AIAgentService()).current;

  // Debug authentication state
  useEffect(() => {
    console.log('💬 AI Chat - Auth State:', {
      isAuthenticated,
      hasUser: !!user,
      hasAccessToken: !!accessToken,
      userEmail: user?.email
    });
  }, [isAuthenticated, user, accessToken]);
  
  // Initialize conversation
  useEffect(() => {
    // Temporarily bypass auth check for testing
    // if (!isAuthenticated || !user || !accessToken) {
    //   Alert.alert(
    //     'Authentication Required',
    //     'Please log in to start AI negotiations.',
    //     [
    //       { text: 'OK', onPress: () => navigation.goBack() }
    //     ]
    //   );
    //   return;
    // }
    
    initializeConversation();
    loadBusinessInfo();
  }, [isAuthenticated, user, accessToken]);

  const initializeConversation = async () => {
    // Remove auth check for testing
    // if (!user || !accessToken) {
    //   Alert.alert('Error', 'Please log in to start a conversation');
    //   navigation.goBack();
    //   return;
    // }

    setIsLoading(true);
    try {
      const response = await aiAgentService.startConversation({
        businessId,
        dealId,
        message: `Hi! I'm interested in negotiating a deal with ${businessName}. Can we discuss pricing and options?`
      });

      if (response?.conversationId) {
        setConversationId(response.conversationId);
      }

      // Start the AI conversation flow with initial message
      const initialMessage: Message = {
        id: 'initial',
        text: `Your AI Agent is now negotiating with ${businessName}. I'll work to get you the best deal possible!`,
        fromAI: true,
        timestamp: new Date(),
        messageType: 'system'
      };
      
      setMessages([initialMessage]);
      
      // Start the automated AI negotiation
      setTimeout(() => {
        addAIMessage("Hello! I'm interested in your services. I'd like to discuss pricing options that work for both of us.", 'text');
        
        // Simulate business AI response
        setTimeout(() => {
          simulateBusinessResponse();
        }, 2000);
      }, 1000);

    } catch (error) {
      console.error('Failed to start conversation:', error);
      Alert.alert('Error', 'Failed to start conversation. Please try again.');
    }
    setIsLoading(false);
  };

  const loadBusinessInfo = async () => {
    // Mock business info for now
    setBusinessInfo({
      businessId,
      businessName,
      category: 'Hair Salons & Beauty',
      rating: 4.8
    });
  };

  const simulateBusinessResponse = () => {
    const businessResponses = [
      {
        text: "Welcome! I'd be happy to discuss our services with you. Our standard haircut is $50, but I'm open to finding something that works for your budget.",
        offerData: {
          originalPrice: 50,
          proposedPrice: 50,
          discount: 0,
          conditions: [],
          timing: 'Standard business hours'
        }
      },
      {
        text: "I appreciate your interest! While our regular rate is $50, I could offer you a package deal - haircut plus styling for $45 total. Would that work for you?",
        offerData: {
          originalPrice: 50,
          proposedPrice: 45,
          discount: 10,
          conditions: ['Package deal includes styling'],
          extras: ['Professional styling', 'Product consultation']
        }
      }
    ];

    const response = businessResponses[Math.floor(Math.random() * businessResponses.length)];
    
    setTimeout(() => {
      addAIMessage(response.text, response.offerData ? 'offer' : 'text', response.offerData);
    }, 1500);
  };

  const addAIMessage = (text: string, messageType: Message['messageType'] = 'text', offerData?: Message['offerData']) => {
    const newMessage: Message = {
      id: Date.now().toString() + Math.random(),
      text,
      fromAI: true,
      timestamp: new Date(),
      messageType,
      offerData
    };
    
    setMessages(prev => [...prev, newMessage]);
    scrollToBottom();
  };

  const addUserMessage = (text: string) => {
    const newMessage: Message = {
      id: Date.now().toString() + Math.random(),
      text,
      fromAI: false,
      timestamp: new Date(),
      messageType: 'text'
    };
    
    setMessages(prev => [...prev, newMessage]);
    scrollToBottom();
  };

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const messageText = inputText.trim();
    setInputText('');
    
    // Add user message
    addUserMessage(`You: ${messageText}`);
    
    try {
      setIsLoading(true);
      
      // Show AI agent thinking
      setTimeout(() => {
        addAIMessage("Your AI Agent is analyzing the offer and preparing a response...", 'system');
        
        // Simulate AI agent negotiation response
        setTimeout(() => {
          simulateAIAgentResponse(messageText);
        }, 2000);
      }, 500);
      
    } catch (error) {
      console.error('Error sending message:', error);
      Alert.alert('Error', 'Failed to send message. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateAIAgentResponse = (userInput: string) => {
    const aiResponses = [
      "I understand you're looking for a good deal. Let me see if we can work with that budget. How about we try $42 if you're flexible with the timing?",
      "That's a fair request. I could negotiate $45 if you're willing to book during off-peak hours. Plus, I'll ask about including a complimentary hair wash.",
      "I appreciate the offer, but let me see if we can find some middle ground. What if we could do $47 and include some premium products at no extra cost?",
      "I'm working on getting you the best value. How about $44 for the service, and I'll see if they can throw in a discount for your next visit?"
    ];

    const response = aiResponses[Math.floor(Math.random() * aiResponses.length)];
    
    addAIMessage(`Your AI Agent: ${response}`, 'counter_offer', {
      originalPrice: 50,
      proposedPrice: 42 + Math.floor(Math.random() * 6), // Random price between 42-47
      discount: 10 + Math.floor(Math.random() * 10), // Random discount 10-20%
      conditions: ['Flexible timing', 'Off-peak hours'],
      timing: 'Tuesday-Thursday 2-4 PM',
      extras: ['Complimentary hair wash', 'Product consultation']
    });

    // Simulate business counter-response
    setTimeout(() => {
      simulateBusinessCounterOffer();
    }, 3000);
  };

  const simulateBusinessCounterOffer = () => {
    const counterOffers = [
      "That works for me! I can do $44 for Tuesday afternoon, and I'll include the hair wash. When would you like to book?",
      "I can meet you at $45 and include a premium shampoo treatment. That's a great deal for the quality of service you'll receive.",
      "How about we settle at $46? I'll throw in a scalp massage and guarantee you'll love the result, or we'll make it right."
    ];

    const offer = counterOffers[Math.floor(Math.random() * counterOffers.length)];
    
    setTimeout(() => {
      addAIMessage(`Business: ${offer}`, 'counter_offer', {
        originalPrice: 50,
        proposedPrice: 44 + Math.floor(Math.random() * 3), // 44-46
        discount: 8 + Math.floor(Math.random() * 4), // 8-12%
        conditions: ['Tuesday afternoon appointment'],
        extras: ['Premium shampoo', 'Scalp massage', 'Satisfaction guarantee']
      });
    }, 1000);
  };

  const acceptOffer = (offerData: Message['offerData']) => {
    if (!offerData) return;
    
    Alert.alert(
      'Accept Offer',
      `Accept the offer for $${offerData.proposedPrice}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: () => {
            addAIMessage(`Offer accepted! Your AI Agent has agreed to $${offerData.proposedPrice}. Proceeding to booking...`, 'acceptance');
            setNegotiationStatus('completed');
            
            setTimeout(() => {
              navigation.navigate('BookingForm', {
                businessId,
                negotiatedPrice: offerData.proposedPrice,
                offerDetails: offerData
              });
            }, 2000);
          }
        }
      ]
    );
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View style={[styles.messageContainer, item.fromAI ? styles.aiMessage : styles.userMessage]}>
      <Text style={[styles.messageText, item.fromAI ? styles.aiMessageText : styles.userMessageText]}>
        {item.text}
      </Text>
      
      {item.offerData && (
        <View style={styles.offerContainer}>
          <View style={styles.offerHeader}>
            <View style={styles.offerTitleRow}>
              <Icon name="pricetag" size={18} color={theme.primary.main} style={styles.offerIcon} />
              <Text style={styles.offerTitle}>Offer Details</Text>
            </View>
            <Text style={styles.discountBadge}>{item.offerData.discount}% OFF</Text>
          </View>
          
          <View style={styles.priceRow}>
            <Text style={styles.originalPrice}>${item.offerData.originalPrice}</Text>
            <Text style={styles.proposedPrice}>${item.offerData.proposedPrice}</Text>
          </View>
          
          {item.offerData.timing && (
            <View style={styles.timingRow}>
              <Icon name="calendar-outline" size={16} color={theme.text.secondary} style={styles.timingIcon} />
              <Text style={styles.offerDetail}>{item.offerData.timing}</Text>
            </View>
          )}
          
          {item.offerData.extras && item.offerData.extras.length > 0 && (
            <View style={styles.extrasContainer}>
              <View style={styles.extrasTitleRow}>
                <Icon name="star" size={16} color={theme.warning.main} style={styles.extrasIcon} />
                <Text style={styles.extrasTitle}>Included:</Text>
              </View>
              {item.offerData.extras.map((extra, index) => (
                <Text key={index} style={styles.extraItem}>• {extra}</Text>
              ))}
            </View>
          )}
          
          {item.messageType === 'offer' || item.messageType === 'counter_offer' ? (
            <TouchableOpacity
              style={styles.acceptButton}
              onPress={() => acceptOffer(item.offerData)}
            >
              <Text style={styles.acceptButtonText}>Accept Offer</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      )}
      
      <Text style={styles.timestamp}>
        {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );

  if (isLoading && messages.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.primary.main} />
        <Text style={styles.loadingText}>Starting AI negotiation...</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="chevron-back" size={20} color={theme.primary.main} style={styles.backIcon} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.businessName}>{businessName}</Text>
          <View style={styles.statusContainer}>
            <View style={[styles.statusDot, { backgroundColor: isConnected ? theme.success.main : theme.error.main }]} />
            <Icon 
              name={negotiationStatus === 'active' ? 'chatbubbles' : 
                    negotiationStatus === 'completed' ? 'checkmark-circle' : 'refresh'} 
              size={16} 
              color={theme.text.secondary} 
              style={styles.statusIcon} 
            />
            <Text style={styles.statusText}>
              {negotiationStatus === 'active' ? 'AI Negotiating' : 
               negotiationStatus === 'completed' ? 'Deal Agreed' : 'Starting...'}
            </Text>
          </View>
        </View>
      </View>

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={item => item.id}
        style={styles.messagesList}
        contentContainerStyle={styles.messagesContainer}
        showsVerticalScrollIndicator={false}
      />

      {/* Input */}
      {negotiationStatus === 'active' && (
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.textInput}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Give instructions to your AI agent..."
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, { opacity: inputText.trim() ? 1 : 0.5 }]}
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  );
} 