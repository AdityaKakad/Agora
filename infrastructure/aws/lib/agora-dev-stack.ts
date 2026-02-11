import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as cognito from 'aws-cdk-lib/aws-cognito';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as apigatewayv2 from 'aws-cdk-lib/aws-apigatewayv2';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';

export class AgoraDevStack extends cdk.Stack {
  public readonly userPool: cognito.UserPool;
  public readonly userPoolClient: cognito.UserPoolClient;
  public readonly api: apigateway.RestApi;
  
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // ============================================================================
    // DYNAMODB TABLES
    // ============================================================================
    
    // Users table
    const usersTable = new dynamodb.Table(this, 'AgoraUsersTable', {
      tableName: 'agora-dev-users',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'profile', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY, // For dev environment
    });

    // Add GSI for email and phone lookup
    usersTable.addGlobalSecondaryIndex({
      indexName: 'EmailIndex',
      partitionKey: { name: 'email', type: dynamodb.AttributeType.STRING },
    });

    usersTable.addGlobalSecondaryIndex({
      indexName: 'PhoneIndex', 
      partitionKey: { name: 'phone', type: dynamodb.AttributeType.STRING },
    });

    // Businesses table
    const businessesTable = new dynamodb.Table(this, 'AgoraBusinessesTable', {
      tableName: 'agora-dev-businesses',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'profile', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    businessesTable.addGlobalSecondaryIndex({
      indexName: 'IndustryLocationIndex',
      partitionKey: { name: 'industry', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'location', type: dynamodb.AttributeType.STRING },
    });

    // Deals table
    const dealsTable = new dynamodb.Table(this, 'AgoraDealsTable', {
      tableName: 'agora-dev-deals',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'dealId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    dealsTable.addGlobalSecondaryIndex({
      indexName: 'CategoryStatusIndex',
      partitionKey: { name: 'category', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'status', type: dynamodb.AttributeType.STRING },
    });

    dealsTable.addGlobalSecondaryIndex({
      indexName: 'LocationPriceIndex',
      partitionKey: { name: 'location', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'priceRange', type: dynamodb.AttributeType.STRING },
    });

    // Bookings table
    const bookingsTable = new dynamodb.Table(this, 'AgoraBookingsTable', {
      tableName: 'agora-dev-bookings',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'bookingId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    bookingsTable.addGlobalSecondaryIndex({
      indexName: 'CustomerStatusIndex',
      partitionKey: { name: 'customerId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'status', type: dynamodb.AttributeType.STRING },
    });

    // Negotiations table
    const negotiationsTable = new dynamodb.Table(this, 'AgoraNegotiationsTable', {
      tableName: 'agora-dev-negotiations',
      partitionKey: { name: 'negotiationId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'messageId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      timeToLiveAttribute: 'ttl', // Auto cleanup old negotiations
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    negotiationsTable.addGlobalSecondaryIndex({
      indexName: 'CustomerBusinessIndex',
      partitionKey: { name: 'customerId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
    });

    // Booking Configuration table
    const bookingConfigTable = new dynamodb.Table(this, 'AgoraBookingConfigTable', {
      tableName: 'agora-dev-booking-config',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'configType', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Availability table
    const availabilityTable = new dynamodb.Table(this, 'AgoraAvailabilityTable', {
      tableName: 'agora-dev-availability-v2',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'dateSlot', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      timeToLiveAttribute: 'ttl', // Enable TTL for automatic cleanup
    });

    // Add GSI for resource-based availability queries
    availabilityTable.addGlobalSecondaryIndex({
      indexName: 'ResourceAvailabilityIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'resourceId', type: dynamodb.AttributeType.STRING },
    });

    // Booking Intelligence table - NEW
    const bookingIntelligenceTable = new dynamodb.Table(this, 'AgoraBookingIntelligenceTable', {
      tableName: 'agora-dev-booking-intelligence',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'analysisDate', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      timeToLiveAttribute: 'ttl', // Auto-cleanup old analysis
    });

    // Add GSI for category-based intelligence queries
    bookingIntelligenceTable.addGlobalSecondaryIndex({
      indexName: 'CategoryAnalysisIndex',
      partitionKey: { name: 'category', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'analysisDate', type: dynamodb.AttributeType.STRING },
    });

    // Bundles table - NEW
    const bundlesTable = new dynamodb.Table(this, 'AgoraBundlesTable', {
      tableName: 'agora-dev-bundles',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'bundleId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Add GSI for bundle queries by type and status
    bundlesTable.addGlobalSecondaryIndex({
      indexName: 'BundleTypeStatusIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'bundleTypeStatus', type: dynamodb.AttributeType.STRING }, // Format: "fixed#active" or "tiered#inactive"
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Add GSI for bundle pricing queries
    bundlesTable.addGlobalSecondaryIndex({
      indexName: 'BundlePricingIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'totalBundlePrice', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Add GSI for AI-enabled bundles
    bundlesTable.addGlobalSecondaryIndex({
      indexName: 'AIEnabledBundlesIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'aiEnabled', type: dynamodb.AttributeType.STRING }, // "true" or "false"
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // MULTI-BUSINESS PARTNERSHIP TABLES - NEW

    // Partnerships table
    const partnershipsTable = new dynamodb.Table(this, 'AgoraPartnershipsTable', {
      tableName: 'agora-dev-partnerships',
      partitionKey: { name: 'businessId1', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'partnershipId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for reverse partnership lookup (business2 as partition key)
    partnershipsTable.addGlobalSecondaryIndex({
      indexName: 'Business2PartnershipsIndex',
      partitionKey: { name: 'businessId2', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'partnershipId', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for partnership status queries
    partnershipsTable.addGlobalSecondaryIndex({
      indexName: 'PartnershipStatusIndex',
      partitionKey: { name: 'businessId1', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'status', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for partnership performance queries
    partnershipsTable.addGlobalSecondaryIndex({
      indexName: 'PartnershipPerformanceIndex',
      partitionKey: { name: 'businessId1', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'totalRevenue', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Partnership Invitations table
    const partnershipInvitationsTable = new dynamodb.Table(this, 'AgoraPartnershipInvitationsTable', {
      tableName: 'agora-dev-partnership-invitations',
      partitionKey: { name: 'toBusinessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'invitationId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for sent invitations lookup
    partnershipInvitationsTable.addGlobalSecondaryIndex({
      indexName: 'SentInvitationsIndex',
      partitionKey: { name: 'fromBusinessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for invitation status queries
    partnershipInvitationsTable.addGlobalSecondaryIndex({
      indexName: 'InvitationStatusIndex',
      partitionKey: { name: 'toBusinessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'status', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Cross-Business Bundles table
    const crossBusinessBundlesTable = new dynamodb.Table(this, 'AgoraCrossBusinessBundlesTable', {
      tableName: 'agora-dev-cross-business-bundles',
      partitionKey: { name: 'partnershipId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'bundleId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for business-specific bundle queries
    crossBusinessBundlesTable.addGlobalSecondaryIndex({
      indexName: 'BusinessBundlesIndex',
      partitionKey: { name: 'businessId1', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'status', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for bundle pricing and performance
    crossBusinessBundlesTable.addGlobalSecondaryIndex({
      indexName: 'BundlePricingPerformanceIndex',
      partitionKey: { name: 'partnershipId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'totalBundlePrice', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for AI-optimized bundles
    crossBusinessBundlesTable.addGlobalSecondaryIndex({
      indexName: 'AIOptimizedBundlesIndex',
      partitionKey: { name: 'partnershipId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'aiEnabled', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Partnership Compatibility table (for AI analysis caching)
    const partnershipCompatibilityTable = new dynamodb.Table(this, 'AgoraPartnershipCompatibilityTable', {
      tableName: 'agora-dev-partnership-compatibility',
      partitionKey: { name: 'businessId1', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'businessId2', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for high compatibility scores
    partnershipCompatibilityTable.addGlobalSecondaryIndex({
      indexName: 'HighCompatibilityIndex',
      partitionKey: { name: 'businessId1', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'compatibilityScore', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Revenue Share Transactions table
    const revenueShareTransactionsTable = new dynamodb.Table(this, 'AgoraRevenueShareTransactionsTable', {
      tableName: 'agora-dev-revenue-share-transactions',
      partitionKey: { name: 'bundleId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'transactionId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for business revenue tracking
    revenueShareTransactionsTable.addGlobalSecondaryIndex({
      indexName: 'BusinessRevenueIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for partnership revenue tracking
    revenueShareTransactionsTable.addGlobalSecondaryIndex({
      indexName: 'PartnershipRevenueIndex',
      partitionKey: { name: 'partnershipId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for transaction status tracking
    revenueShareTransactionsTable.addGlobalSecondaryIndex({
      indexName: 'TransactionStatusIndex',
      partitionKey: { name: 'status', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'createdAt', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // ============================================================================
    // INVENTORY & STORE PROFILE TABLES - NEW
    // ============================================================================

    // Inventory Items table
    const inventoryItemsTable = new dynamodb.Table(this, 'AgoraInventoryItemsTable', {
      tableName: 'agora-dev-inventory-items',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'itemId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for category-based inventory queries
    inventoryItemsTable.addGlobalSecondaryIndex({
      indexName: 'CategoryInventoryIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'category', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for expiring items (TTL-based queries)
    inventoryItemsTable.addGlobalSecondaryIndex({
      indexName: 'ExpiryInventoryIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'expiryDate', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for stock level queries
    inventoryItemsTable.addGlobalSecondaryIndex({
      indexName: 'StockLevelIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'currentStock', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for featured items and bundle eligibility
    inventoryItemsTable.addGlobalSecondaryIndex({
      indexName: 'FeaturedBundleIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'featured', type: dynamodb.AttributeType.STRING }, // "true" or "false"
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Inventory Transactions table (for tracking stock changes)
    const inventoryTransactionsTable = new dynamodb.Table(this, 'AgoraInventoryTransactionsTable', {
      tableName: 'agora-dev-inventory-transactions',
      partitionKey: { name: 'itemId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'transactionId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      timeToLiveAttribute: 'ttl', // Auto cleanup old transactions after 90 days
    });

    // GSI for business transaction history
    inventoryTransactionsTable.addGlobalSecondaryIndex({
      indexName: 'BusinessTransactionIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'timestamp', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for transaction type queries (sale, restock, adjustment)
    inventoryTransactionsTable.addGlobalSecondaryIndex({
      indexName: 'TransactionTypeIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'type', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Dynamic Bundles table (AI-generated inventory-based bundles)
    const dynamicBundlesTable = new dynamodb.Table(this, 'AgoraDynamicBundlesTable', {
      tableName: 'agora-dev-dynamic-bundles',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'bundleId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      timeToLiveAttribute: 'validUntil', // Auto-expire time-limited bundles
    });

    // GSI for bundle type and status queries
    dynamicBundlesTable.addGlobalSecondaryIndex({
      indexName: 'BundleTypeStatusIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'bundleTypeStatus', type: dynamodb.AttributeType.STRING }, // Format: "expiry#active"
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for AI-generated bundles
    dynamicBundlesTable.addGlobalSecondaryIndex({
      indexName: 'AIGeneratedBundlesIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'aiGenerated', type: dynamodb.AttributeType.STRING }, // "true" or "false"
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for bundle performance tracking
    dynamicBundlesTable.addGlobalSecondaryIndex({
      indexName: 'BundlePerformanceIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'conversionRate', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for bundle priority and display order
    dynamicBundlesTable.addGlobalSecondaryIndex({
      indexName: 'BundlePriorityIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'priority', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Store Profiles table (enhanced business profiles with inventory features)
    const storeProfilesTable = new dynamodb.Table(this, 'AgoraStoreProfilesTable', {
      tableName: 'agora-dev-store-profiles',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'profile', type: dynamodb.AttributeType.STRING }, // "main" for primary profile
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for location-based store discovery
    storeProfilesTable.addGlobalSecondaryIndex({
      indexName: 'LocationCategoryIndex',
      partitionKey: { name: 'location', type: dynamodb.AttributeType.STRING }, // city or coordinates
      sortKey: { name: 'category', type: dynamodb.AttributeType.STRING },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for category-based store discovery
    storeProfilesTable.addGlobalSecondaryIndex({
      indexName: 'CategoryRatingIndex',
      partitionKey: { name: 'category', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'customerRating', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // GSI for featured stores and inventory-enabled stores
    storeProfilesTable.addGlobalSecondaryIndex({
      indexName: 'InventoryEnabledIndex',
      partitionKey: { name: 'inventoryEnabled', type: dynamodb.AttributeType.STRING }, // "true" or "false"
      sortKey: { name: 'customerRating', type: dynamodb.AttributeType.NUMBER },
      projectionType: dynamodb.ProjectionType.ALL,
    });

    // Inventory Categories table (lookup table for business categories and their inventory types)
    const inventoryCategoriesTable = new dynamodb.Table(this, 'AgoraInventoryCategoriesTable', {
      tableName: 'agora-dev-inventory-categories',
      partitionKey: { name: 'businessCategory', type: dynamodb.AttributeType.STRING }, // "cafe", "gym", "salon"
      sortKey: { name: 'inventoryType', type: dynamodb.AttributeType.STRING }, // "perishables", "merchandise"
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Customer Favorites table
    const favoritesTable = new dynamodb.Table(this, 'AgoraFavoritesTable', {
      tableName: 'agora-dev-favorites',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'dealId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Add GSI for deal-based lookups (to find all users who favorited a deal)
    favoritesTable.addGlobalSecondaryIndex({
      indexName: 'DealUserIndex',
      partitionKey: { name: 'dealId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
    });

    // Deal Redemptions table
    const redemptionsTable = new dynamodb.Table(this, 'AgoraRedemptionsTable', {
      tableName: 'agora-dev-redemptions',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'redemptionId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Add GSI for business to query redemptions by deal
    redemptionsTable.addGlobalSecondaryIndex({
      indexName: 'DealBusinessIndex',
      partitionKey: { name: 'dealId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
    });

    // Add GSI for business to query all their redemptions
    redemptionsTable.addGlobalSecondaryIndex({
      indexName: 'BusinessDateIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'redemptionDate', type: dynamodb.AttributeType.STRING },
    });

    // ============================================================================
    // AI AGENT TABLES
    // ============================================================================

    // Conversations table for AI chat messages
    const conversationsTable = new dynamodb.Table(this, 'AgoraConversationsTable', {
      tableName: 'agora-dev-conversations',
      partitionKey: { name: 'conversationId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'messageId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      timeToLiveAttribute: 'ttl', // Auto cleanup old conversations
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for participant-based lookups
    conversationsTable.addGlobalSecondaryIndex({
      indexName: 'ParticipantConversationIndex',
      partitionKey: { name: 'participantId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'timestamp', type: dynamodb.AttributeType.STRING },
    });

    // Negotiation Sessions table for tracking active negotiations
    const negotiationSessionsTable = new dynamodb.Table(this, 'AgoraNegotiationSessionsTable', {
      tableName: 'agora-dev-negotiation-sessions',
      partitionKey: { name: 'sessionId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'version', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      timeToLiveAttribute: 'ttl', // Auto cleanup completed/expired sessions
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // GSI for participant-based session lookups
    negotiationSessionsTable.addGlobalSecondaryIndex({
      indexName: 'ParticipantSessionIndex',
      partitionKey: { name: 'customerId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
    });

    // GSI for business session lookups
    negotiationSessionsTable.addGlobalSecondaryIndex({
      indexName: 'BusinessSessionIndex',
      partitionKey: { name: 'businessId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'status', type: dynamodb.AttributeType.STRING },
    });

    // AI Agent Profiles table for personality and learning data
    const aiAgentProfilesTable = new dynamodb.Table(this, 'AgoraAIAgentProfilesTable', {
      tableName: 'agora-dev-ai-agent-profiles',
      partitionKey: { name: 'userId', type: dynamodb.AttributeType.STRING },
      sortKey: { name: 'agentType', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      encryption: dynamodb.TableEncryption.AWS_MANAGED,
      pointInTimeRecovery: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // ============================================================================
    // COGNITO USER POOLS
    // ============================================================================

    // Customer User Pool
    this.userPool = new cognito.UserPool(this, 'AgoraCustomerUserPool', {
      userPoolName: 'agora-dev-customers',
      selfSignUpEnabled: true,
      signInAliases: {
        email: true,
        phone: true,
        username: true,
      },
      signInCaseSensitive: false,
      // DISABLE EMAIL VERIFICATION FOR TESTING
      autoVerify: {
        // Remove email and phone from auto-verification
      },
      standardAttributes: {
        email: {
          required: true,
          mutable: true,
        },
        phoneNumber: {
          required: false,
          mutable: true,
        },
        givenName: {
          required: true,
          mutable: true,
        },
        familyName: {
          required: true,
          mutable: true,
        },
      },
      customAttributes: {
        'userType': new cognito.StringAttribute({ mutable: true }),
        'businessId': new cognito.StringAttribute({ mutable: true }),
      },
      passwordPolicy: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: true,
      },
      mfa: cognito.Mfa.OFF, // Disable MFA for testing
      accountRecovery: cognito.AccountRecovery.EMAIL_AND_PHONE_WITHOUT_MFA,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Business User Pool (separate from customers)
    const businessUserPool = new cognito.UserPool(this, 'AgoraBusinessUserPool', {
      userPoolName: 'agora-dev-businesses',
      selfSignUpEnabled: true,
      signInAliases: {
        email: true,
        phone: true,
        username: true,
      },
      signInCaseSensitive: false,
      // DISABLE EMAIL VERIFICATION FOR TESTING
      autoVerify: {
        // Remove email and phone from auto-verification
      },
      standardAttributes: {
        email: {
          required: true,
          mutable: true,
        },
        phoneNumber: {
          required: false,
          mutable: true,
        },
        givenName: {
          required: true,
          mutable: true,
        },
        familyName: {
          required: true,
          mutable: true,
        },
      },
      customAttributes: {
        'userType': new cognito.StringAttribute({ mutable: true }),
        'businessId': new cognito.StringAttribute({ mutable: true }),
        'businessName': new cognito.StringAttribute({ mutable: true }),
        'industry': new cognito.StringAttribute({ mutable: true }),
      },
      passwordPolicy: {
        minLength: 8,
        requireLowercase: true,
        requireUppercase: true,
        requireDigits: true,
        requireSymbols: true,
      },
      mfa: cognito.Mfa.OFF, // Disable MFA for testing
      accountRecovery: cognito.AccountRecovery.EMAIL_AND_PHONE_WITHOUT_MFA,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // Customer Mobile App User Pool Client
    this.userPoolClient = new cognito.UserPoolClient(this, 'AgoraCustomerUserPoolClient', {
      userPool: this.userPool,
      userPoolClientName: 'agora-dev-customer-mobile-client',
      generateSecret: false, // For mobile apps, don't use client secret
      authFlows: {
        userPassword: true,
        userSrp: true,
        custom: true,
        adminUserPassword: false,
      },
      oAuth: {
        flows: {
          authorizationCodeGrant: true,
        },
        scopes: [
          cognito.OAuthScope.EMAIL,
          cognito.OAuthScope.OPENID,
          cognito.OAuthScope.PROFILE,
        ],
        callbackUrls: ['agoraapp://callback'],
        logoutUrls: ['agoraapp://logout'],
      },
      preventUserExistenceErrors: true,
      readAttributes: new cognito.ClientAttributes()
        .withStandardAttributes({
          email: true,
          phoneNumber: true,
          givenName: true,
          familyName: true,
        })
        .withCustomAttributes('userType', 'businessId'),
      writeAttributes: new cognito.ClientAttributes()
        .withStandardAttributes({
          email: true,
          phoneNumber: true,
          givenName: true,
          familyName: true,
        })
        .withCustomAttributes('userType', 'businessId'),
    });

    // Business User Pool Client (shared by mobile app AND web dashboard)
    const businessUserPoolClient = new cognito.UserPoolClient(this, 'AgoraBusinessUserPoolClient', {
      userPool: businessUserPool,
      userPoolClientName: 'agora-dev-business-client',
      generateSecret: false, // Mobile apps can't use secrets, so keep it disabled for cross-platform compatibility
      authFlows: {
        userPassword: true,
        userSrp: true,
        custom: true,
        adminUserPassword: false,
      },
      oAuth: {
        flows: {
          authorizationCodeGrant: true,
        },
        scopes: [
          cognito.OAuthScope.EMAIL,
          cognito.OAuthScope.OPENID,
          cognito.OAuthScope.PROFILE,
        ],
        callbackUrls: [
          'agorabusiness://callback',           // Mobile app deep link
          'http://localhost:3000/callback',     // Local web development
          'https://dev.agora.com/callback'      // Production web
        ],
        logoutUrls: [
          'agorabusiness://logout',             // Mobile app deep link  
          'http://localhost:3000/logout',       // Local web development
          'https://dev.agora.com/logout'        // Production web
        ],
      },
      preventUserExistenceErrors: true,
      readAttributes: new cognito.ClientAttributes()
        .withStandardAttributes({
          email: true,
          phoneNumber: true,
          givenName: true,
          familyName: true,
        })
        .withCustomAttributes('userType', 'businessId', 'businessName', 'industry'),
      writeAttributes: new cognito.ClientAttributes()
        .withStandardAttributes({
          email: true,
          phoneNumber: true,
          givenName: true,
          familyName: true,
        })
        .withCustomAttributes('userType', 'businessId', 'businessName', 'industry'),
    });

    // ============================================================================
    // S3 BUCKETS
    // ============================================================================

    // File storage bucket for images, documents, etc.
    const fileStorageBucket = new s3.Bucket(this, 'AgoraFileStorageBucket', {
      bucketName: 'agora-dev-file-storage',
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      versioned: true,
      lifecycleRules: [
        {
          id: 'DeleteOldVersions',
          enabled: true,
          noncurrentVersionExpiration: cdk.Duration.days(30),
        },
      ],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true, // For dev environment
    });

    // Analytics data lake bucket
    const analyticsDataBucket = new s3.Bucket(this, 'AgoraAnalyticsDataBucket', {
      bucketName: 'agora-dev-analytics-data',
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      lifecycleRules: [
        {
          id: 'TransitionToIA',
          enabled: true,
          transitions: [
            {
              storageClass: s3.StorageClass.INFREQUENT_ACCESS,
              transitionAfter: cdk.Duration.days(30),
            },
            {
              storageClass: s3.StorageClass.GLACIER,
              transitionAfter: cdk.Duration.days(90),
            },
          ],
        },
      ],
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // ============================================================================
    // CLOUDWATCH LOG GROUPS
    // ============================================================================

    const apiLogGroup = new logs.LogGroup(this, 'AgoraApiLogGroup', {
      logGroupName: '/aws/apigateway/agora-dev-api',
      retention: logs.RetentionDays.ONE_WEEK, // Short retention for dev
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    const lambdaLogGroup = new logs.LogGroup(this, 'AgoraLambdaLogGroup', {
      logGroupName: '/aws/lambda/agora-dev',
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // ============================================================================
    // IAM ROLES FOR LAMBDA FUNCTIONS
    // ============================================================================

    const lambdaExecutionRole = new iam.Role(this, 'AgoraLambdaExecutionRole', {
      roleName: 'agora-dev-lambda-execution-role',
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        DynamoDBAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'dynamodb:GetItem',
                'dynamodb:PutItem',
                'dynamodb:UpdateItem',
                'dynamodb:DeleteItem',
                'dynamodb:Query',
                'dynamodb:Scan',
                'dynamodb:BatchGetItem',
                'dynamodb:BatchWriteItem',
              ],
              resources: [
                usersTable.tableArn,
                businessesTable.tableArn,
                dealsTable.tableArn,
                bookingsTable.tableArn,
                bookingConfigTable.tableArn,
                availabilityTable.tableArn,
                favoritesTable.tableArn,
                redemptionsTable.tableArn,
                negotiationsTable.tableArn,
                conversationsTable.tableArn,
                negotiationSessionsTable.tableArn,
                aiAgentProfilesTable.tableArn,
                bookingIntelligenceTable.tableArn,
                bundlesTable.tableArn,
                partnershipsTable.tableArn,
                partnershipInvitationsTable.tableArn,
                crossBusinessBundlesTable.tableArn,
                partnershipCompatibilityTable.tableArn,
                revenueShareTransactionsTable.tableArn,
                inventoryItemsTable.tableArn,
                inventoryTransactionsTable.tableArn,
                dynamicBundlesTable.tableArn,
                storeProfilesTable.tableArn,
                inventoryCategoriesTable.tableArn,
                `${usersTable.tableArn}/index/*`,
                `${businessesTable.tableArn}/index/*`,
                `${dealsTable.tableArn}/index/*`,
                `${bookingsTable.tableArn}/index/*`,
                `${bookingConfigTable.tableArn}/index/*`,
                `${availabilityTable.tableArn}/index/*`,
                `${favoritesTable.tableArn}/index/*`,
                `${redemptionsTable.tableArn}/index/*`,
                `${negotiationsTable.tableArn}/index/*`,
                `${conversationsTable.tableArn}/index/*`,
                `${negotiationSessionsTable.tableArn}/index/*`,
                `${aiAgentProfilesTable.tableArn}/index/*`,
                `${bookingIntelligenceTable.tableArn}/index/*`,
                `${bundlesTable.tableArn}/index/*`,
                `${partnershipsTable.tableArn}/index/*`,
                `${partnershipInvitationsTable.tableArn}/index/*`,
                `${crossBusinessBundlesTable.tableArn}/index/*`,
                `${partnershipCompatibilityTable.tableArn}/index/*`,
                `${revenueShareTransactionsTable.tableArn}/index/*`,
                `${inventoryItemsTable.tableArn}/index/*`,
                `${inventoryTransactionsTable.tableArn}/index/*`,
                `${dynamicBundlesTable.tableArn}/index/*`,
                `${storeProfilesTable.tableArn}/index/*`,
                `${inventoryCategoriesTable.tableArn}/index/*`,
              ],
            }),
          ],
        }),
        S3Access: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                's3:GetObject',
                's3:PutObject',
                's3:DeleteObject',
                's3:ListBucket',
              ],
              resources: [
                fileStorageBucket.bucketArn,
                `${fileStorageBucket.bucketArn}/*`,
                analyticsDataBucket.bucketArn,
                `${analyticsDataBucket.bucketArn}/*`,
              ],
            }),
          ],
        }),
        CognitoAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'cognito-idp:AdminCreateUser',
                'cognito-idp:AdminDeleteUser',
                'cognito-idp:AdminGetUser',
                'cognito-idp:AdminUpdateUserAttributes',
                'cognito-idp:ListUsers',
              ],
              resources: [this.userPool.userPoolArn, businessUserPool.userPoolArn],
            }),
          ],
        }),
        BedrockAccess: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'bedrock:InvokeModel',
                'bedrock:InvokeModelWithResponseStream',
                'bedrock:ListFoundationModels',
                'bedrock:GetFoundationModel',
              ],
              resources: [
                'arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-5-haiku-20241022-v1:0',
                'arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-7-sonnet-20250109-v1:0',
                'arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-5-sonnet-20241022-v2:0',
                'arn:aws:bedrock:us-east-1::foundation-model/anthropic.claude-3-5-sonnet-20240620-v1:0',
              ],
            }),
          ],
        }),
      },
    });

    // ============================================================================
    // API GATEWAY
    // ============================================================================

    // REST API
    this.api = new apigateway.RestApi(this, 'AgoraRestApi', {
      restApiName: 'agora-dev-api',
      description: 'Agora Development REST API',
      deployOptions: {
        stageName: 'dev',
        // Temporarily disabled logging to avoid CloudWatch role issue
        // loggingLevel: apigateway.MethodLoggingLevel.INFO,
        // dataTraceEnabled: true,
        metricsEnabled: true,
        // accessLogDestination: new apigateway.LogGroupLogDestination(apiLogGroup),
        // accessLogFormat: apigateway.AccessLogFormat.jsonWithStandardFields(),
      },
      defaultCorsPreflightOptions: {
        allowOrigins: ['*'], // Restrict in production
        allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
        allowHeaders: ['Content-Type', 'Authorization', 'X-Amz-Date', 'X-Api-Key'],
      },
    });

    // API Gateway Authorizer using Cognito (Customer)
    const cognitoAuthorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'AgoraCognitoAuthorizer', {
      cognitoUserPools: [this.userPool],
      identitySource: 'method.request.header.Authorization',
      authorizerName: 'agora-dev-authorizer',
    });

    // Business API Gateway Authorizer
    const businessAuthorizer = new apigateway.CognitoUserPoolsAuthorizer(this, 'AgoraBusinessAuthorizer', {
      cognitoUserPools: [businessUserPool],
      identitySource: 'method.request.header.Authorization',
      authorizerName: 'agora-dev-business-authorizer',
    });

    // ============================================================================
    // PLACEHOLDER LAMBDA FUNCTIONS
    // ============================================================================

    // Auth service Lambda
    const authLambda = new lambda.Function(this, 'AgoraAuthLambda', {
      functionName: 'agora-dev-auth-service',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
        exports.handler = async (event) => {
          console.log('Auth service called:', JSON.stringify(event, null, 2));
          return {
            statusCode: 200,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify({
              message: 'Auth service placeholder - ready for implementation',
              service: 'authentication',
              environment: 'development'
            })
          };
        };
      `),
      role: lambdaExecutionRole,
      logGroup: lambdaLogGroup,
      environment: {
        USER_POOL_ID: this.userPool.userPoolId,
        USER_POOL_CLIENT_ID: this.userPoolClient.userPoolClientId,
        USERS_TABLE: usersTable.tableName,
      },
    });

    // Deals service Lambda
    const dealsLambda = new lambda.Function(this, 'AgoraDealsLambda', {
      functionName: 'agora-dev-deals-service',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../../services/deals/dist'),
      role: lambdaExecutionRole,
      logGroup: lambdaLogGroup,
      environment: {
        DEALS_TABLE: dealsTable.tableName,
        BUSINESSES_TABLE: businessesTable.tableName,
        FAVORITES_TABLE: favoritesTable.tableName,
        REDEMPTIONS_TABLE: redemptionsTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // Booking service Lambda
    const bookingLambda = new lambda.Function(this, 'AgoraBookingLambda', {
      functionName: 'agora-dev-booking-service',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../../services/booking/dist'),
      role: lambdaExecutionRole,
      logGroup: lambdaLogGroup,
      environment: {
        BOOKINGS_TABLE: bookingsTable.tableName,
        AVAILABILITY_TABLE: availabilityTable.tableName,
        BOOKING_CONFIG_TABLE: bookingConfigTable.tableName,
        BUSINESSES_TABLE: businessesTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // Business service Lambda
    const businessLambda = new lambda.Function(this, 'AgoraBusinessLambda', {
      functionName: 'agora-dev-business-service',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../../services/business/dist'),
      role: lambdaExecutionRole,
      logGroup: lambdaLogGroup,
      environment: {
        BUSINESSES_TABLE: businessesTable.tableName,
        USERS_TABLE: usersTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // AI Agents service Lambda
    const aiAgentsLambda = new lambda.Function(this, 'AgoraAIAgentsLambda', {
      functionName: 'agora-dev-ai-agents-service',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../../services/ai-agents/dist'),
      role: lambdaExecutionRole,
      logGroup: lambdaLogGroup,
      environment: {
        CONVERSATIONS_TABLE: conversationsTable.tableName,
        NEGOTIATION_SESSIONS_TABLE: negotiationSessionsTable.tableName,
        AI_AGENT_PROFILES_TABLE: aiAgentProfilesTable.tableName,
        DEALS_TABLE: dealsTable.tableName,
        BUSINESSES_TABLE: businessesTable.tableName,
        USERS_TABLE: usersTable.tableName,
        // AWS Bedrock Configuration (AWS_REGION is automatically available)
        BEDROCK_CLAUDE_SONNET_MODEL_ID: 'anthropic.claude-3-7-sonnet-20250109-v1:0',
        BEDROCK_CLAUDE_HAIKU_MODEL_ID: 'anthropic.claude-3-5-haiku-20241022-v1:0',
      },
      timeout: cdk.Duration.seconds(30),
    });

    // Analytics service Lambda
    const analyticsLambda = new lambda.Function(this, 'AgoraAnalyticsLambda', {
      functionName: 'agora-dev-analytics-service',
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset('../../services/analytics/dist'),
      role: lambdaExecutionRole,
      logGroup: lambdaLogGroup,
      environment: {
        DEALS_TABLE: dealsTable.tableName,
        BOOKINGS_TABLE: bookingsTable.tableName,
        CONVERSATIONS_TABLE: conversationsTable.tableName,
        REDEMPTIONS_TABLE: redemptionsTable.tableName,
        BUSINESSES_TABLE: businessesTable.tableName,
        AVAILABILITY_TABLE: availabilityTable.tableName,
        BOOKING_CONFIG_TABLE: bookingConfigTable.tableName,
      },
      timeout: cdk.Duration.seconds(30),
    });

    // ============================================================================
    // WEBSOCKET API GATEWAY
    // ============================================================================

    // WebSocket API for real-time chat
    const webSocketApi = new apigatewayv2.WebSocketApi(this, 'AgoraWebSocketApi', {
      apiName: 'agora-dev-websocket-api',
      description: 'Agora Development WebSocket API for real-time chat and negotiations',
    });

    // WebSocket deployment stage
    const webSocketStage = new apigatewayv2.WebSocketStage(this, 'AgoraWebSocketStage', {
      webSocketApi: webSocketApi,
      stageName: 'dev',
      autoDeploy: true,
    });

    // ============================================================================
    // API ROUTES
    // ============================================================================

    // Auth routes
    const authResource = this.api.root.addResource('auth');
    authResource.addMethod('POST', new apigateway.LambdaIntegration(authLambda));
    authResource.addResource('{proxy+}').addMethod('ANY', new apigateway.LambdaIntegration(authLambda));

    // Deals routes (protected - business only)
    const dealsResource = this.api.root.addResource('deals');
    
    // Health check route (public - must be defined before proxy+)
    const healthResource = dealsResource.addResource('health');
    healthResource.addMethod('GET', new apigateway.LambdaIntegration(dealsLambda));
    
    // Customer deal discovery routes (protected - customer auth required)
    const discoverResource = dealsResource.addResource('discover');
    discoverResource.addMethod('GET', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: cognitoAuthorizer, // Use customer authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Customer deal detail routes (protected - customer auth required)
    const customerDealsResource = dealsResource.addResource('customer');
    customerDealsResource.addResource('{dealId}').addMethod('GET', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: cognitoAuthorizer, // Use customer authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Customer favorites routes (protected - customer auth required)
    const favoritesResource = dealsResource.addResource('favorites');
    favoritesResource.addMethod('GET', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: cognitoAuthorizer, // Use customer authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    favoritesResource.addMethod('POST', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: cognitoAuthorizer, // Use customer authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    favoritesResource.addMethod('DELETE', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: cognitoAuthorizer, // Use customer authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Favorites status check routes (protected - customer auth required)
    favoritesResource.addResource('{dealId}').addMethod('GET', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: cognitoAuthorizer, // Use customer authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Customer redemptions routes (protected - customer auth required)
    const redemptionsResource = dealsResource.addResource('redemptions');
    redemptionsResource.addMethod('GET', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: cognitoAuthorizer, // Use customer authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    redemptionsResource.addMethod('POST', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: cognitoAuthorizer, // Use customer authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Business redemptions routes (protected - business auth required)
    const businessRedemptionsResource = redemptionsResource.addResource('business');
    businessRedemptionsResource.addMethod('GET', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: businessAuthorizer, // Use business authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Redemption validation routes (protected - business auth required)
    const validateRedemptionsResource = redemptionsResource.addResource('validate');
    validateRedemptionsResource.addMethod('POST', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: businessAuthorizer, // Use business authorizer
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Base deals routes (protected - business only)
    dealsResource.addMethod('GET', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    dealsResource.addMethod('POST', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Use proxy integration for all other deal operations (protected - business only)
    dealsResource.addResource('{proxy+}').addMethod('ANY', new apigateway.LambdaIntegration(dealsLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // ============================================================================
    // BOOKING ROUTES
    // ============================================================================

    // Customer booking routes (protected - customer auth required)
    const bookingResource = this.api.root.addResource('bookings');
    
    // Get customer bookings
    bookingResource.addMethod('GET', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: cognitoAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Create new booking
    bookingResource.addMethod('POST', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: cognitoAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Get availability for a business (customer view)
    const availabilityResource = bookingResource.addResource('availability');
    availabilityResource.addResource('{businessId}').addMethod('GET', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: cognitoAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Booking status updates (customer cancellations)
    const bookingStatusResource = bookingResource.addResource('status');
    bookingStatusResource.addMethod('PUT', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: cognitoAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Business routes (protected)
    const businessResource = this.api.root.addResource('business');
    
    // Categories routes (public - no auth needed to view categories)
    const categoriesResource = businessResource.addResource('categories');
    categoriesResource.addMethod('GET', new apigateway.LambdaIntegration(businessLambda));
    categoriesResource.addResource('{categoryId}').addMethod('GET', new apigateway.LambdaIntegration(businessLambda));
    
    // Category selection route (protected)
    businessResource.addResource('category').addMethod('POST', new apigateway.LambdaIntegration(businessLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Profile routes (protected)
    const profileResource = businessResource.addResource('profile');
    profileResource.addMethod('GET', new apigateway.LambdaIntegration(businessLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    profileResource.addMethod('POST', new apigateway.LambdaIntegration(businessLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    profileResource.addResource('{businessId}').addMethod('GET', new apigateway.LambdaIntegration(businessLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Setup routes (protected)
    const setupResource = businessResource.addResource('setup');
    const statusResource = setupResource.addResource('status');
    statusResource.addMethod('GET', new apigateway.LambdaIntegration(businessLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    statusResource.addResource('{businessId}').addMethod('GET', new apigateway.LambdaIntegration(businessLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // User businesses route (protected)
    businessResource.addResource('user').addMethod('GET', new apigateway.LambdaIntegration(businessLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // ============================================================================
    // AI AGENT ROUTES
    // ============================================================================

    // AI agent routes (protected)
    const aiResource = this.api.root.addResource('ai');
    
    // Customer AI agent routes (protected - customer auth required)
    const customerAiResource = aiResource.addResource('customer');
    
    // Start conversation
    customerAiResource.addResource('conversation').addMethod('POST', new apigateway.LambdaIntegration(aiAgentsLambda), {
      authorizer: cognitoAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Get conversation history
    customerAiResource.addResource('conversations').addMethod('GET', new apigateway.LambdaIntegration(aiAgentsLambda), {
      authorizer: cognitoAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // AI agent personality configuration
    const personalityResource = customerAiResource.addResource('personality');
    personalityResource.addMethod('GET', new apigateway.LambdaIntegration(aiAgentsLambda), {
      authorizer: cognitoAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    personalityResource.addMethod('PUT', new apigateway.LambdaIntegration(aiAgentsLambda), {
      authorizer: cognitoAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Business AI agent routes (protected - business auth required)
    const businessAiResource = aiResource.addResource('business');
    
    // Monitor conversations
    businessAiResource.addResource('conversations').addMethod('GET', new apigateway.LambdaIntegration(aiAgentsLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Override AI response
    businessAiResource.addResource('override').addMethod('POST', new apigateway.LambdaIntegration(aiAgentsLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Business AI agent configuration
    const businessAiConfigureResource = businessAiResource.addResource('configure');
    businessAiConfigureResource.addMethod('GET', new apigateway.LambdaIntegration(aiAgentsLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    businessAiConfigureResource.addMethod('PUT', new apigateway.LambdaIntegration(aiAgentsLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // ============================================================================
    // BUSINESS BOOKING ROUTES
    // ============================================================================

    // Business booking management routes (protected - business auth required)
    const businessBookingResource = businessResource.addResource('booking');
    
    // Booking configuration routes
    const configureResource = businessBookingResource.addResource('configure');
    configureResource.addMethod('GET', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    configureResource.addMethod('POST', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    configureResource.addMethod('PUT', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Availability management routes
    const businessAvailabilityResource = businessBookingResource.addResource('availability');
    businessAvailabilityResource.addMethod('GET', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    businessAvailabilityResource.addMethod('POST', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Business booking management
    const businessBookingsResource = businessBookingResource.addResource('bookings');
    businessBookingsResource.addMethod('GET', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // Business booking status updates (confirm, cancel, complete)
    const businessBookingStatusResource = businessBookingResource.addResource('status');
    businessBookingStatusResource.addMethod('PUT', new apigateway.LambdaIntegration(bookingLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // ============================================================================
    // ANALYTICS ROUTES
    // ============================================================================

    // Analytics routes (protected - business auth required)
    const analyticsResource = this.api.root.addResource('analytics');
    
    // Health check for analytics service
    analyticsResource.addResource('health').addMethod('GET', new apigateway.LambdaIntegration(analyticsLambda));
    
    // Get comprehensive business analytics
    const businessAnalyticsResource = analyticsResource.addResource('business');
    businessAnalyticsResource.addResource('{businessId}').addMethod('GET', new apigateway.LambdaIntegration(analyticsLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });
    
    // Get quick stats for dashboard
    const quickStatsResource = analyticsResource.addResource('quick-stats');
    quickStatsResource.addResource('{businessId}').addMethod('GET', new apigateway.LambdaIntegration(analyticsLambda), {
      authorizer: businessAuthorizer,
      authorizationType: apigateway.AuthorizationType.COGNITO,
    });

    // ============================================================================
    // STACK OUTPUTS
    // ============================================================================

    new cdk.CfnOutput(this, 'CustomerUserPoolId', {
      value: this.userPool.userPoolId,
      description: 'Cognito Customer User Pool ID',
      exportName: 'agora-dev-customer-user-pool-id',
    });

    new cdk.CfnOutput(this, 'BusinessUserPoolId', {
      value: businessUserPool.userPoolId,
      description: 'Cognito Business User Pool ID',
      exportName: 'agora-dev-business-user-pool-id',
    });

    new cdk.CfnOutput(this, 'CustomerMobileUserPoolClientId', {
      value: this.userPoolClient.userPoolClientId,
      description: 'Cognito User Pool Client ID for Customer Mobile App',
      exportName: 'agora-dev-customer-mobile-user-pool-client-id',
    });

    new cdk.CfnOutput(this, 'BusinessUserPoolClientId', {
      value: businessUserPoolClient.userPoolClientId,
      description: 'Cognito User Pool Client ID for Business (Mobile App + Web Dashboard)',
      exportName: 'agora-dev-business-user-pool-client-id',
    });

    new cdk.CfnOutput(this, 'ApiEndpoint', {
      value: this.api.url,
      description: 'API Gateway endpoint URL',
      exportName: 'agora-dev-api-endpoint',
    });

    new cdk.CfnOutput(this, 'FileStorageBucketName', {
      value: fileStorageBucket.bucketName,
      description: 'S3 bucket for file storage',
      exportName: 'agora-dev-file-storage-bucket',
    });

    new cdk.CfnOutput(this, 'Region', {
      value: this.region,
      description: 'AWS Region',
      exportName: 'agora-dev-region',
    });

    // Table name outputs for Lambda environment variables
    new cdk.CfnOutput(this, 'UsersTableName', {
      value: usersTable.tableName,
      description: 'DynamoDB Users Table Name',
      exportName: 'agora-dev-users-table',
    });

    new cdk.CfnOutput(this, 'BusinessesTableName', {
      value: businessesTable.tableName,
      description: 'DynamoDB Businesses Table Name',
      exportName: 'agora-dev-businesses-table',
    });

    new cdk.CfnOutput(this, 'DealsTableName', {
      value: dealsTable.tableName,
      description: 'DynamoDB Deals Table Name',
      exportName: 'agora-dev-deals-table',
    });

    new cdk.CfnOutput(this, 'BookingsTableName', {
      value: bookingsTable.tableName,
      description: 'DynamoDB Bookings Table Name',
      exportName: 'agora-dev-bookings-table',
    });

    new cdk.CfnOutput(this, 'FavoritesTableName', {
      value: favoritesTable.tableName,
      description: 'Name of the Favorites DynamoDB table',
    });

    new cdk.CfnOutput(this, 'RedemptionsTableName', {
      value: redemptionsTable.tableName,
      description: 'Name of the Redemptions DynamoDB table',
    });

    new cdk.CfnOutput(this, 'ConversationsTableName', {
      value: conversationsTable.tableName,
      description: 'Name of the Conversations DynamoDB table',
      exportName: 'agora-dev-conversations-table',
    });

    new cdk.CfnOutput(this, 'NegotiationSessionsTableName', {
      value: negotiationSessionsTable.tableName,
      description: 'Name of the Negotiation Sessions DynamoDB table',
      exportName: 'agora-dev-negotiation-sessions-table',
    });

    new cdk.CfnOutput(this, 'AIAgentProfilesTableName', {
      value: aiAgentProfilesTable.tableName,
      description: 'Name of the AI Agent Profiles DynamoDB table',
      exportName: 'agora-dev-ai-agent-profiles-table',
    });

    new cdk.CfnOutput(this, 'BookingIntelligenceTableName', {
      value: bookingIntelligenceTable.tableName,
      description: 'Name of the Booking Intelligence DynamoDB table',
      exportName: 'agora-dev-booking-intelligence-table',
    });

    new cdk.CfnOutput(this, 'BundlesTableName', {
      value: bundlesTable.tableName,
      description: 'Name of the Bundles DynamoDB table',
      exportName: 'agora-dev-bundles-table',
    });

    new cdk.CfnOutput(this, 'PartnershipsTableName', {
      value: partnershipsTable.tableName,
      description: 'Name of the Partnerships DynamoDB table',
      exportName: 'agora-dev-partnerships-table',
    });

    new cdk.CfnOutput(this, 'PartnershipInvitationsTableName', {
      value: partnershipInvitationsTable.tableName,
      description: 'Name of the Partnership Invitations DynamoDB table',
      exportName: 'agora-dev-partnership-invitations-table',
    });

    new cdk.CfnOutput(this, 'CrossBusinessBundlesTableName', {
      value: crossBusinessBundlesTable.tableName,
      description: 'Name of the Cross-Business Bundles DynamoDB table',
      exportName: 'agora-dev-cross-business-bundles-table',
    });

    new cdk.CfnOutput(this, 'PartnershipCompatibilityTableName', {
      value: partnershipCompatibilityTable.tableName,
      description: 'Name of the Partnership Compatibility DynamoDB table',
      exportName: 'agora-dev-partnership-compatibility-table',
    });

    new cdk.CfnOutput(this, 'RevenueShareTransactionsTableName', {
      value: revenueShareTransactionsTable.tableName,
      description: 'Name of the Revenue Share Transactions DynamoDB table',
      exportName: 'agora-dev-revenue-share-transactions-table',
    });

    new cdk.CfnOutput(this, 'InventoryItemsTableName', {
      value: inventoryItemsTable.tableName,
      description: 'Name of the Inventory Items DynamoDB table',
      exportName: 'agora-dev-inventory-items-table',
    });

    new cdk.CfnOutput(this, 'InventoryTransactionsTableName', {
      value: inventoryTransactionsTable.tableName,
      description: 'Name of the Inventory Transactions DynamoDB table',
      exportName: 'agora-dev-inventory-transactions-table',
    });

    new cdk.CfnOutput(this, 'DynamicBundlesTableName', {
      value: dynamicBundlesTable.tableName,
      description: 'Name of the Dynamic Bundles DynamoDB table',
      exportName: 'agora-dev-dynamic-bundles-table',
    });

    new cdk.CfnOutput(this, 'StoreProfilesTableName', {
      value: storeProfilesTable.tableName,
      description: 'Name of the Store Profiles DynamoDB table',
      exportName: 'agora-dev-store-profiles-table',
    });

    new cdk.CfnOutput(this, 'InventoryCategoriesTableName', {
      value: inventoryCategoriesTable.tableName,
      description: 'Name of the Inventory Categories DynamoDB table',
      exportName: 'agora-dev-inventory-categories-table',
    });

    new cdk.CfnOutput(this, 'WebSocketApiEndpoint', {
      value: webSocketApi.apiEndpoint,
      description: 'WebSocket API endpoint URL',
      exportName: 'agora-dev-websocket-endpoint',
    });
  }
} 