# Agora System Architecture

## 🏗️ Overview

Agora follows a modern serverless microservices architecture designed for scalability, reliability, and rapid development. The system is built on AWS using a combination of managed services and custom applications.

## 🎯 Architecture Principles

### 1. **Serverless-First**
- Zero server management overhead
- Automatic scaling and high availability
- Pay-per-use cost model
- Built-in security and compliance

### 2. **Microservices Architecture**
- Independent service deployment
- Technology diversity where appropriate
- Clear service boundaries
- Event-driven communication

### 3. **AI-Native Design**
- AI agents as first-class citizens
- Real-time AI model integration
- Conversation state management
- Learning and optimization loops

### 4. **Mobile-First**
- Progressive Web App approach
- Offline-capable where possible
- Performance optimized for mobile
- Responsive design across all devices

## 🔧 System Components

### Frontend Applications

#### Customer App (`/apps/customer`) - Multi-Platform
```typescript
Technology Stack:
- React Native + Expo (iOS, Android, Web)
- TypeScript
- Zustand (State Management)
- React Navigation 6
- React Query (Data Fetching)
- Socket.io Client (Real-time)
- Stripe React Native (Payments)

Platform Support:
- iOS Mobile App
- Android Mobile App  
- Web App (responsive)

Key Features:
- Deal discovery and browsing
- AI-powered negotiations
- Real-time chat interface
- Booking and scheduling
- Payment processing
- Push notifications (mobile)
- Responsive web interface
```

#### Business App (`/apps/business`) - Multi-Platform
```typescript
Technology Stack:
- React Native + Expo (iOS, Android, Web)
- TypeScript
- Zustand (State Management)
- React Navigation 6
- React Query (Data Fetching)
- Socket.io Client (Real-time)
- Stripe React Native (Payments)

Platform Support:
- iOS Mobile App
- Android Mobile App
- Web Dashboard (responsive)

Key Features:
- Deal management (mobile & web)
- Real-time negotiation responses
- Booking confirmations and management
- Push notifications (mobile)
- AI agent configuration
- Analytics dashboard
- Calendar and availability management
- Payment and booking oversight
- Responsive web interface for desktop use
```

#### Admin Panel (`/apps/admin`)
```typescript
Technology Stack:
- React 18 + TypeScript
- Tailwind CSS + Headless UI
- Zustand (State Management)
- React Query (Data Fetching)
- React Hook Form (Forms)
- Recharts (Analytics)
- FullCalendar (Scheduling)

Key Features:
- Deal management interface
- Calendar and booking management
- AI agent configuration
- Analytics dashboard
- Customer communication
- Revenue reporting
```

#### Admin Panel (`/apps/admin`)
```typescript
Technology Stack:
- React 18 + TypeScript
- React Admin Framework
- Material-UI Components
- Real-time monitoring
- System health dashboards

Key Features:
- Platform management
- User and business management
- System monitoring
- AI model performance
- Revenue analytics
```

### Backend Services (AWS Serverless)

#### API Gateway & Authentication
```yaml
Services:
  - API Gateway (REST & WebSocket)
  - AWS Cognito (User Pools)
  - Lambda Authorizers
  - AWS WAF (Security)

Responsibilities:
  - Request routing and validation
  - Authentication and authorization
  - Rate limiting and throttling
  - CORS and security headers
```

#### Core Microservices

##### Authentication Service (`/services/auth`)
```typescript
Technology: Node.js + TypeScript
Database: DynamoDB (Users, Sessions)
Responsibilities:
  - User registration and login
  - JWT token management
  - Social authentication
  - Password reset flows
  - User profile management
```

##### Deal Management Service (`/services/deals`)
```typescript
Technology: Node.js + TypeScript
Database: DynamoDB (Deals, Categories)
Responsibilities:
  - Deal creation and management
  - Category and tagging system
  - Search and filtering
  - Deal analytics
  - Inventory management
```

##### Booking Service (`/services/booking`)
```typescript
Technology: Node.js + TypeScript
Database: DynamoDB (Bookings, Availability)
External APIs: Google Calendar, Outlook
Responsibilities:
  - Availability management
  - Booking creation and updates
  - Calendar synchronization
  - Conflict resolution
  - Booking notifications
```

##### Payment Service (`/services/payments`)
```typescript
Technology: Node.js + TypeScript
External APIs: Stripe Connect
Database: DynamoDB (Transactions)
Responsibilities:
  - Payment processing
  - Marketplace split payments
  - Refund handling
  - Invoice generation
  - Payment analytics
```

##### AI Agent Service (`/services/ai-agents`)
```python
Technology: Python + LangChain
AI Models: OpenAI GPT-4, Claude
Database: Vector DB (Pinecone)
Responsibilities:
  - Agent conversation management
  - Multi-agent negotiations
  - Personality customization
  - Learning and optimization
  - Context management
```

##### Notification Service (`/services/notifications`)
```typescript
Technology: Node.js + TypeScript
External APIs: Twilio, SendGrid, FCM
Database: DynamoDB (Notification Templates)
Responsibilities:
  - Push notifications
  - SMS messaging
  - Email campaigns
  - In-app notifications
  - Notification preferences
```

##### Analytics Service (`/services/analytics`)
```typescript
Technology: Node.js + TypeScript
Database: DynamoDB + S3 (Data Lake)
Analytics: Amazon Athena + QuickSight
Responsibilities:
  - Event tracking
  - Business intelligence
  - AI performance metrics
  - Revenue analytics
  - Predictive analytics
```

### Database Architecture

#### Primary Database: DynamoDB
```yaml
Tables:
  Users:
    PK: userId
    SK: profile
    GSI1: email, phone, userType
    
  Businesses:
    PK: businessId
    SK: profile
    GSI1: industry, location, status
    
  Deals:
    PK: businessId
    SK: dealId
    GSI1: category, status, expirationDate
    GSI2: location, priceRange
    
  Bookings:
    PK: businessId
    SK: bookingId
    GSI1: customerId, status, bookingDate
    GSI2: serviceDate, status
    
  Negotiations:
    PK: negotiationId
    SK: messageId
    GSI1: customerId, businessId, status
    TTL: autoCleanup
    
  Availability:
    PK: businessId
    SK: date#timeSlot
    GSI1: availabilityStatus
```

#### Caching Layer: Redis (ElastiCache)
```yaml
Use Cases:
  - Session management
  - Real-time chat data
  - Frequently accessed deals
  - User preferences
  - API response caching
  - Rate limiting counters
```

#### Vector Database: Pinecone
```yaml
Collections:
  - User preference embeddings
  - Deal similarity vectors
  - Conversation context vectors
  - Business profile embeddings
```

### AI Architecture

#### Agent Framework
```python
class AgoraAgent:
    def __init__(self, agent_type, config):
        self.agent_type = agent_type  # customer | business
        self.personality = config.personality
        self.boundaries = config.boundaries
        self.memory = ConversationMemory()
        self.tools = AgentTools()
    
    async def negotiate(self, context):
        # Multi-step reasoning and response generation
        pass
    
    async def learn_from_interaction(self, interaction):
        # Continuous learning from negotiations
        pass
```

#### AI Model Pipeline
```yaml
Models:
  Primary: OpenAI GPT-4 Turbo
  Backup: Anthropic Claude 3
  Embeddings: text-embedding-ada-002
  
Workflow:
  1. Context gathering and preparation
  2. Prompt engineering and optimization
  3. Model inference and response generation
  4. Post-processing and validation
  5. Learning and model improvement
```

### Event-Driven Architecture

#### EventBridge Integration
```yaml
Event Types:
  - user.registered
  - business.verified
  - deal.created
  - booking.confirmed
  - negotiation.started
  - payment.completed
  - ai.conversation.ended

Event Handlers:
  - Analytics service
  - Notification service
  - AI learning pipeline
  - Business intelligence
```

## 🔐 Security Architecture

### Authentication & Authorization
```yaml
Authentication:
  # Separate AWS Cognito User Pools for Customer and Business users
  Customer User Pool:
    Pool ID: us-east-1_q4IcDOMr0
    Client ID: 6qmnquf0mimru35b90hdehok33
    Features:
      - Email alias login support
      - Phone number verification (optional)
      - Custom attributes: userType, businessId
      - Standard attributes: email, given_name, family_name, phone_number
  
  Business User Pool:
    Pool ID: us-east-1_gBwNe6dy5
    Client ID: 44m3unqu1fqu1d58ic1pqmtmqa
    Features:
      - Email alias login support
      - Phone number verification (optional)
      - Custom attributes: userType, businessId, businessName, industry
      - Standard attributes: email, given_name, family_name, phone_number
  
  Authentication Flow:
    - Username generation from email (removes @ and .)
    - E.164 phone number formatting (+1234567890)
    - AWS Amplify V6 with modular imports
    - JWT tokens with automatic refresh
    - Cross-platform session persistence

Authorization:
  - Role-based access control (RBAC)
  - Resource-level permissions
  - API-level authorization
  - Lambda authorizers
```

### Data Security
```yaml
Encryption:
  - Data at rest: AWS KMS encryption
  - Data in transit: TLS 1.3
  - Database encryption: DynamoDB encryption
  - File storage: S3 server-side encryption

Security Monitoring:
  - AWS CloudTrail for audit logs
  - AWS GuardDuty for threat detection
  - AWS WAF for application protection
  - Security scanning and vulnerability assessment
```

## 📊 Monitoring & Observability

### Application Monitoring
```yaml
Metrics:
  - AWS CloudWatch for infrastructure metrics
  - Custom business metrics
  - Real-time performance monitoring
  - AI model performance tracking

Logging:
  - Centralized logging with CloudWatch Logs
  - Structured logging format
  - Log aggregation and analysis
  - Error tracking and alerting

Tracing:
  - AWS X-Ray for distributed tracing
  - Request flow visualization
  - Performance bottleneck identification
  - Error root cause analysis
```

### Business Intelligence
```yaml
Analytics Pipeline:
  - Real-time event streaming
  - Data lake in S3
  - ETL with AWS Glue
  - Analytics with Athena
  - Visualization with QuickSight

Key Metrics:
  - User acquisition and retention
  - Deal conversion rates
  - AI negotiation success rates
  - Revenue and profitability
  - Customer satisfaction scores
```

## 🚀 Deployment & DevOps

### Infrastructure as Code
```yaml
Tools:
  - AWS CDK (TypeScript)
  - Terraform for multi-cloud resources
  - GitHub Actions for CI/CD
  - Docker for containerization

Environments:
  - Development: Full AWS stack with reduced capacity
  - Staging: Production-like environment for testing
  - Production: High-availability, multi-AZ deployment
```

### CI/CD Pipeline
```yaml
Pipeline Stages:
  1. Code commit and pull request
  2. Automated testing (unit, integration, e2e)
  3. Security scanning and vulnerability assessment
  4. Build and package applications
  5. Deploy to staging environment
  6. Automated acceptance testing
  7. Deploy to production with blue-green deployment
  8. Post-deployment monitoring and validation
```

## 📈 Scalability & Performance

### Auto-scaling Strategy
```yaml
Lambda Functions:
  - Automatic scaling based on request volume
  - Reserved concurrency for critical functions
  - Provisioned concurrency for low-latency requirements

DynamoDB:
  - On-demand billing for automatic scaling
  - Global secondary indexes for query optimization
  - DynamoDB Accelerator (DAX) for caching

API Gateway:
  - Built-in rate limiting and throttling
  - Regional endpoints for low latency
  - Edge-optimized distributions
```

### Performance Optimization
```yaml
Frontend:
  - Code splitting and lazy loading
  - Image optimization and CDN
  - Service worker for offline functionality
  - Progressive web app features

Backend:
  - Connection pooling and caching
  - Database query optimization
  - Asynchronous processing with SQS
  - Content delivery network (CloudFront)
```

## 🔄 Data Flow Diagrams

### Customer Deal Discovery Flow
```mermaid
graph TD
    A[Customer Opens App] --> B[Location Request]
    B --> C[Fetch Nearby Deals]
    C --> D[AI Recommendation Engine]
    D --> E[Display Personalized Deals]
    E --> F[Customer Selects Deal]
    F --> G[Start AI Negotiation]
```

### Business Deal Creation Flow
```mermaid
graph TD
    A[Business Owner Login] --> B[Navigate to Deals]
    B --> C[Create New Deal]
    C --> D[AI Optimization Suggestions]
    D --> E[Configure Deal Parameters]
    E --> F[Set AI Agent Boundaries]
    F --> G[Publish Deal]
    G --> H[Sync to Customer Apps]
```

### AI Negotiation Flow
```mermaid
graph TD
    A[Customer Initiates Chat] --> B[Customer AI Agent]
    B --> C[Business AI Agent]
    C --> D[Multi-Agent Negotiation]
    D --> E[Check Business Rules]
    E --> F[Generate Counter-Offer]
    F --> G[Customer Response]
    G --> H{Agreement Reached?}
    H -->|Yes| I[Create Booking]
    H -->|No| D
    I --> J[Process Payment]
```

This architecture is designed to handle millions of users, thousands of businesses, and real-time AI negotiations while maintaining high performance, security, and scalability. 