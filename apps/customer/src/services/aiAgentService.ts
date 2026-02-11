import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuthStore } from '../stores/authStore';

const API_BASE_URL = 'https://swicuumbg9.execute-api.us-east-1.amazonaws.com/dev';
const WEBSOCKET_URL = 'wss://c04ealng5e.execute-api.us-east-1.amazonaws.com';

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp?: string;
}

interface StartConversationParams {
  businessId: string;
  dealId?: string;
  initialMessage?: string;
}

interface ConversationHistory {
  conversationId: string;
  participants: any[];
  lastMessage: string;
  timestamp: string;
}

interface PersonalityConfig {
  aggressiveness: number;
  patience: number;
  qualitySensitivity: number;
  riskTolerance: number;
  socialOrientation: number;
  communicationStyle: 'formal' | 'casual' | 'friendly' | 'professional';
  responseLength: 'concise' | 'moderate' | 'detailed';
  openToExperimentation: boolean;
  loyaltyPriority: boolean;
  priceFlexibility: number;
}

export class AIAgentService {
  private token: string | null = null;
  private wsConnection: WebSocket | null = null;

  constructor() {
    this.initializeToken();
  }

  private async initializeToken() {
    try {
      this.token = await AsyncStorage.getItem('authToken');
    } catch (error) {
      console.error('Failed to get auth token:', error);
    }
  }

  private async getAuthHeaders(): Promise<{ [key: string]: string }> {
    if (!this.token) {
      await this.initializeToken();
    }

    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token}`,
    };
  }

  private async makeRequest<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    try {
      const headers = await this.getAuthHeaders();
      
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
          ...headers,
          ...options.headers,
        },
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  // ============================================================================
  // CONVERSATION MANAGEMENT
  // ============================================================================

  async startConversation(params: StartConversationParams): Promise<ApiResponse<{ conversationId: string }>> {
    const response = await this.makeRequest('/ai/customer/conversation', {
      method: 'POST',
      body: JSON.stringify(params),
    });
    
    return response as ApiResponse<{ conversationId: string }>;
  }

  async getConversationHistory(): Promise<ApiResponse<ConversationHistory[]>> {
    return await this.makeRequest('/ai/customer/conversations') as ApiResponse<ConversationHistory[]>;
  }

  // ============================================================================
  // PERSONALITY MANAGEMENT
  // ============================================================================

  async getPersonality(): Promise<ApiResponse<PersonalityConfig>> {
    return await this.makeRequest('/ai/customer/personality') as ApiResponse<PersonalityConfig>;
  }

  async updatePersonality(personality: PersonalityConfig): Promise<ApiResponse<{ message: string }>> {
    const response = await this.makeRequest('/ai/customer/personality', {
      method: 'PUT',
      body: JSON.stringify(personality),
    });
    
    return response as ApiResponse<{ message: string }>;
  }

  // ============================================================================
  // WEBSOCKET CONNECTION
  // ============================================================================

  connectWebSocket(
    conversationId: string,
    onMessage: (message: any) => void,
    onConnect?: () => void,
    onDisconnect?: () => void
  ): void {
    try {
      // Close existing connection
      if (this.wsConnection) {
        this.wsConnection.close();
      }

      // For now, we'll simulate WebSocket with polling
      // In a real implementation, you'd connect to the WebSocket endpoint
      console.log('Simulating WebSocket connection for conversation:', conversationId);
      
      if (onConnect) {
        onConnect();
      }

      // Simulate periodic messages (for development)
      this.simulateWebSocketMessages(onMessage);

    } catch (error) {
      console.error('WebSocket connection failed:', error);
      if (onDisconnect) {
        onDisconnect();
      }
    }
  }

  private simulateWebSocketMessages(onMessage: (message: any) => void): void {
    // Simulate incoming messages for development
    const simulatedMessages = [
      {
        type: 'ai_response',
        text: 'I\'m analyzing the current market conditions...',
        timestamp: new Date().toISOString(),
      },
      {
        type: 'business_response',
        text: 'The business is considering your request...',
        timestamp: new Date().toISOString(),
      },
    ];

    // Send periodic simulated messages
    simulatedMessages.forEach((message, index) => {
      setTimeout(() => {
        onMessage(message);
      }, (index + 1) * 5000); // Every 5 seconds
    });
  }

  disconnectWebSocket(): void {
    if (this.wsConnection) {
      this.wsConnection.close();
      this.wsConnection = null;
    }
  }

  sendWebSocketMessage(message: any): void {
    if (this.wsConnection && this.wsConnection.readyState === WebSocket.OPEN) {
      this.wsConnection.send(JSON.stringify(message));
    } else {
      console.warn('WebSocket not connected. Message not sent:', message);
    }
  }

  // ============================================================================
  // UTILITY METHODS
  // ============================================================================

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  }

  calculateDiscount(originalPrice: number, finalPrice: number): number {
    return Math.round(((originalPrice - finalPrice) / originalPrice) * 100);
  }

  generateConversationId(): string {
    return `conv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
} 