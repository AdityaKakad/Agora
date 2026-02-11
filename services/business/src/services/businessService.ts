import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, UpdateCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import {
  BusinessCategory,
  BusinessProfile,
  BusinessProfileRequest,
  CategorySelectionRequest,
  BusinessSetupStatusResponse,
  ApiResponse,
  DynamoDBBusinessProfile,
  BUSINESS_CATEGORIES
} from '../types/business.types';

// Initialize AWS clients
const dynamoDBClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const docClient = DynamoDBDocumentClient.from(dynamoDBClient);

const BUSINESSES_TABLE = process.env.BUSINESSES_TABLE || 'agora-dev-businesses';
const USERS_TABLE = process.env.USERS_TABLE || 'agora-dev-users';

export class BusinessService {
  /**
   * Get all available business categories
   */
  static async getCategories(): Promise<ApiResponse<BusinessCategory[]>> {
    try {
      return {
        success: true,
        message: 'Categories retrieved successfully',
        data: BUSINESS_CATEGORIES,
      };
    } catch (error: any) {
      console.error('Error getting categories:', error);
      return {
        success: false,
        message: 'Failed to get categories',
        error: error.message,
      };
    }
  }

  /**
   * Get category by ID with field definitions
   */
  static async getCategoryById(categoryId: string): Promise<ApiResponse<BusinessCategory>> {
    try {
      const category = BUSINESS_CATEGORIES.find(cat => cat.id === categoryId);
      
      if (!category) {
        return {
          success: false,
          message: 'Category not found',
          error: 'CATEGORY_NOT_FOUND',
        };
      }

      return {
        success: true,
        message: 'Category retrieved successfully',
        data: category,
      };
    } catch (error: any) {
      console.error('Error getting category:', error);
      return {
        success: false,
        message: 'Failed to get category',
        error: error.message,
      };
    }
  }

  /**
   * Save category selection for a business
   */
  static async saveCategorySelection(request: CategorySelectionRequest, userId: string): Promise<ApiResponse> {
    try {
      const { businessId, categoryId } = request;

      // Validate category exists
      const categoryResponse = await this.getCategoryById(categoryId);
      if (!categoryResponse.success) {
        return categoryResponse;
      }

      const timestamp = new Date().toISOString();

      // Check if business profile exists
      const existingProfile = await this.getBusinessProfile(businessId);
      
      if (existingProfile.success && existingProfile.data) {
        // Update existing profile with category selection
        const updateCommand = new UpdateCommand({
          TableName: BUSINESSES_TABLE,
          Key: {
            businessId: businessId,
            profile: 'main',
          },
          UpdateExpression: 'SET categoryId = :categoryId, setupStepsCategorySelected = :categorySelected, updatedAt = :updatedAt, industry = :industry',
          ExpressionAttributeValues: {
            ':categoryId': categoryId,
            ':categorySelected': true,
            ':updatedAt': timestamp,
            ':industry': categoryResponse.data!.name,
          },
        });

        await docClient.send(updateCommand);
      } else {
        // Create new business profile with category selection
        const category = categoryResponse.data!;
        const location = 'Unknown'; // Will be updated when address is provided

        const businessProfile: DynamoDBBusinessProfile = {
          businessId,
          profile: 'main',
          userId,
          categoryId,
          businessName: '', // Will be filled in profile completion
          addressStreet: '',
          addressCity: '',
          addressState: '',
          addressZipCode: '',
          addressCountry: 'US',
          phone: '',
          categoryData: '{}',
          setupComplete: false,
          setupStepsCategorySelected: true,
          setupStepsProfileCompleted: false,
          createdAt: timestamp,
          updatedAt: timestamp,
          industry: category.name,
          location,
        };

        const putCommand = new PutCommand({
          TableName: BUSINESSES_TABLE,
          Item: businessProfile,
        });

        await docClient.send(putCommand);
      }

      return {
        success: true,
        message: 'Category selection saved successfully',
      };
    } catch (error: any) {
      console.error('Error saving category selection:', error);
      return {
        success: false,
        message: 'Failed to save category selection',
        error: error.message,
      };
    }
  }

  /**
   * Save business profile information
   */
  static async saveBusinessProfile(request: BusinessProfileRequest, userId: string): Promise<ApiResponse> {
    try {
      const timestamp = new Date().toISOString();
      const location = `${request.address.city}-${request.address.state}`;

      // Get existing business profile to get category info
      const existingProfile = await this.getBusinessProfile(request.businessId);
      
      if (!existingProfile.success || !existingProfile.data) {
        return {
          success: false,
          message: 'Business profile not found. Please select a category first.',
          error: 'PROFILE_NOT_FOUND',
        };
      }

      const categoryId = existingProfile.data.categoryId;
      
      // Get category to determine industry name
      const categoryResponse = await this.getCategoryById(categoryId);
      if (!categoryResponse.success) {
        return categoryResponse;
      }

      // Update business profile with complete information
      const updateCommand = new UpdateCommand({
        TableName: BUSINESSES_TABLE,
        Key: {
          businessId: request.businessId,
          profile: 'main',
        },
        UpdateExpression: `
          SET businessName = :businessName,
              description = :description,
              addressStreet = :addressStreet,
              addressCity = :addressCity,
              addressState = :addressState,
              addressZipCode = :addressZipCode,
              addressCountry = :addressCountry,
              phone = :phone,
              email = :email,
              website = :website,
              categoryData = :categoryData,
              setupStepsProfileCompleted = :profileCompleted,
              setupComplete = :setupComplete,
              updatedAt = :updatedAt,
              #location = :location
        `,
        ExpressionAttributeNames: {
          '#location': 'location',
        },
        ExpressionAttributeValues: {
          ':businessName': request.businessName,
          ':description': request.description || '',
          ':addressStreet': request.address.street,
          ':addressCity': request.address.city,
          ':addressState': request.address.state,
          ':addressZipCode': request.address.zipCode,
          ':addressCountry': request.address.country,
          ':phone': request.phone,
          ':email': request.email || '',
          ':website': request.website || '',
          ':categoryData': JSON.stringify(request.categoryData),
          ':profileCompleted': true,
          ':setupComplete': true, // Business setup is complete after profile is filled
          ':updatedAt': timestamp,
          ':location': location,
        },
      });

      await docClient.send(updateCommand);

      // Also update the user's setupComplete status in Cognito custom attributes
      // This could be done via a separate service call if needed

      return {
        success: true,
        message: 'Business profile saved successfully',
      };
    } catch (error: any) {
      console.error('Error saving business profile:', error);
      return {
        success: false,
        message: 'Failed to save business profile',
        error: error.message,
      };
    }
  }

  /**
   * Get business setup status
   */
  static async getSetupStatus(businessId: string): Promise<ApiResponse<BusinessSetupStatusResponse>> {
    try {
      const profileResponse = await this.getBusinessProfile(businessId);
      
      if (!profileResponse.success || !profileResponse.data) {
        // No profile exists, user needs to start from category selection
        return {
          success: true,
          message: 'Setup status retrieved',
          data: {
            businessId,
            setupComplete: false,
            currentStep: 'category',
            setupSteps: {
              categorySelected: false,
              profileCompleted: false,
            },
          },
        };
      }

      const profile = profileResponse.data;
      
      // Determine current step based on completion status
      let currentStep: 'category' | 'profile' | 'complete' = 'category';
      if (profile.setupSteps.categorySelected && !profile.setupSteps.profileCompleted) {
        currentStep = 'profile';
      } else if (profile.setupComplete) {
        currentStep = 'complete';
      }

      return {
        success: true,
        message: 'Setup status retrieved',
        data: {
          businessId,
          setupComplete: profile.setupComplete,
          currentStep,
          setupSteps: profile.setupSteps,
          categoryId: profile.categoryId,
          businessProfile: profile.setupComplete ? profile : undefined,
        },
      };
    } catch (error: any) {
      console.error('Error getting setup status:', error);
      return {
        success: false,
        message: 'Failed to get setup status',
        error: error.message,
      };
    }
  }

  /**
   * Get business profile
   */
  static async getBusinessProfile(businessId: string): Promise<ApiResponse<BusinessProfile>> {
    try {
      const getCommand = new GetCommand({
        TableName: BUSINESSES_TABLE,
        Key: {
          businessId,
          profile: 'main',
        },
      });

      const result = await docClient.send(getCommand);
      
      if (!result.Item) {
        return {
          success: false,
          message: 'Business profile not found',
          error: 'PROFILE_NOT_FOUND',
        };
      }

      const dbProfile = result.Item as DynamoDBBusinessProfile;
      
      // Convert DynamoDB format to API format
      const profile: BusinessProfile = {
        businessId: dbProfile.businessId,
        userId: dbProfile.userId,
        categoryId: dbProfile.categoryId,
        businessName: dbProfile.businessName,
        description: dbProfile.description,
        address: {
          street: dbProfile.addressStreet,
          city: dbProfile.addressCity,
          state: dbProfile.addressState,
          zipCode: dbProfile.addressZipCode,
          country: dbProfile.addressCountry,
        },
        phone: dbProfile.phone,
        email: dbProfile.email,
        website: dbProfile.website,
        categoryData: JSON.parse(dbProfile.categoryData || '{}'),
        setupComplete: dbProfile.setupComplete,
        setupSteps: {
          categorySelected: dbProfile.setupStepsCategorySelected,
          profileCompleted: dbProfile.setupStepsProfileCompleted,
          verificationCompleted: dbProfile.setupStepsVerificationCompleted,
        },
        createdAt: dbProfile.createdAt,
        updatedAt: dbProfile.updatedAt,
      };

      return {
        success: true,
        message: 'Business profile retrieved successfully',
        data: profile,
      };
    } catch (error: any) {
      console.error('Error getting business profile:', error);
      return {
        success: false,
        message: 'Failed to get business profile',
        error: error.message,
      };
    }
  }

  /**
   * Get businesses by user ID (for cases where a user might have multiple businesses)
   */
  static async getBusinessesByUserId(userId: string): Promise<ApiResponse<BusinessProfile[]>> {
    try {
      const queryCommand = new QueryCommand({
        TableName: BUSINESSES_TABLE,
        IndexName: 'UserIdIndex', // Assuming we have this GSI
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: {
          ':userId': userId,
        },
      });

      const result = await docClient.send(queryCommand);
      
      const businesses: BusinessProfile[] = (result.Items || []).map(item => {
        const dbProfile = item as DynamoDBBusinessProfile;
        return {
          businessId: dbProfile.businessId,
          userId: dbProfile.userId,
          categoryId: dbProfile.categoryId,
          businessName: dbProfile.businessName,
          description: dbProfile.description,
          address: {
            street: dbProfile.addressStreet,
            city: dbProfile.addressCity,
            state: dbProfile.addressState,
            zipCode: dbProfile.addressZipCode,
            country: dbProfile.addressCountry,
          },
          phone: dbProfile.phone,
          email: dbProfile.email,
          website: dbProfile.website,
          categoryData: JSON.parse(dbProfile.categoryData || '{}'),
          setupComplete: dbProfile.setupComplete,
          setupSteps: {
            categorySelected: dbProfile.setupStepsCategorySelected,
            profileCompleted: dbProfile.setupStepsProfileCompleted,
            verificationCompleted: dbProfile.setupStepsVerificationCompleted,
          },
          createdAt: dbProfile.createdAt,
          updatedAt: dbProfile.updatedAt,
        };
      });

      return {
        success: true,
        message: 'Businesses retrieved successfully',
        data: businesses,
      };
    } catch (error: any) {
      console.error('Error getting businesses by user ID:', error);
      return {
        success: false,
        message: 'Failed to get businesses',
        error: error.message,
      };
    }
  }
} 