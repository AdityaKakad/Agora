import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { 
  DynamoDBDocumentClient, 
  GetCommand, 
  PutCommand, 
  UpdateCommand, 
  QueryCommand, 
  ScanCommand
} from '@aws-sdk/lib-dynamodb';
import {
  BusinessProfile,
  PartnershipCompatibility,
  PartnershipInvitation,
  Partnership,
  PartnershipDiscoveryFilters,
  PartnershipStats,
  PartnershipAIInsights
} from '../types/partnership.types';

export class PartnershipService {
  private dynamodb: DynamoDBDocumentClient;
  private partnershipsTable = 'agora-dev-partnerships';
  private invitationsTable = 'agora-dev-partnership-invitations';
  private compatibilityTable = 'agora-dev-partnership-compatibility';
  private businessesTable = 'agora-dev-businesses';

  constructor() {
    const client = new DynamoDBClient({
      region: process.env.AWS_REGION || 'us-east-1',
    });
    this.dynamodb = DynamoDBDocumentClient.from(client);
  }

  // BUSINESS DISCOVERY & COMPATIBILITY

  /**
   * Discover potential business partners based on filters and AI compatibility analysis
   */
  async discoverPartners(
    businessId: string,
    filters: PartnershipDiscoveryFilters = {}
  ): Promise<{
    partners: (BusinessProfile & { compatibility: PartnershipCompatibility })[];
    totalCount: number;
  }> {
    try {
      // Get business profile for the requesting business
      const businessProfile = await this.getBusinessProfile(businessId);
      if (!businessProfile) {
        throw new Error('Business profile not found');
      }

      // Get potential partners based on filters
      const potentialPartners = await this.findPotentialPartners(businessProfile, filters);
      
      // Calculate compatibility for each potential partner
      const partnersWithCompatibility = await Promise.all(
        potentialPartners.map(async (partner) => {
          const compatibility = await this.calculateCompatibility(businessProfile, partner);
          return {
            ...partner,
            compatibility
          };
        })
      );

      // Filter by compatibility threshold
      const filteredPartners = partnersWithCompatibility.filter(
        partner => partner.compatibility.compatibilityScore >= (filters.compatibilityThreshold || 60)
      );

      // Sort results
      const sortedPartners = this.sortPartners(filteredPartners, filters.sortBy || 'compatibility');

      // Apply limit
      const limit = filters.limit || 20;
      const limitedPartners = sortedPartners.slice(0, limit);

      return {
        partners: limitedPartners,
        totalCount: filteredPartners.length
      };
    } catch (error) {
      console.error('Error discovering partners:', error);
      throw error;
    }
  }

  /**
   * Calculate AI-powered compatibility score between two businesses
   */
  async calculateCompatibility(
    business1: BusinessProfile,
    business2: BusinessProfile,
    forceRecalculate: boolean = false
  ): Promise<PartnershipCompatibility> {
    try {
      // Check if compatibility already exists and is recent
      if (!forceRecalculate) {
        const existingCompatibility = await this.getExistingCompatibility(
          business1.businessId,
          business2.businessId
        );
        if (existingCompatibility) {
          return existingCompatibility;
        }
      }

      // Calculate geographic compatibility
      const geographic = this.calculateGeographicCompatibility(business1, business2);
      
      // Calculate demographic compatibility
      const demographic = this.calculateDemographicCompatibility(business1, business2);
      
      // Calculate complementary service compatibility
      const complementary = this.calculateComplementaryCompatibility(business1, business2);
      
      // Calculate business compatibility (ratings, experience, etc.)
      const business = this.calculateBusinessCompatibility(business1, business2);

      // Calculate overall compatibility score (weighted average)
      const compatibilityScore = Math.round(
        (geographic.score * 0.25) +
        (demographic.score * 0.25) +
        (complementary.score * 0.35) +
        (business.score * 0.15)
      );

      const compatibility: PartnershipCompatibility = {
        businessId1: business1.businessId,
        businessId2: business2.businessId,
        compatibilityScore,
        analysis: {
          geographic,
          demographic,
          complementary,
          business
        },
        suggestedBundleTypes: this.suggestBundleTypes(business1, business2, compatibilityScore),
        projectedRevenue: this.projectRevenue(business1, business2, compatibilityScore),
        lastUpdated: new Date().toISOString()
      };

      // Cache the compatibility analysis
      await this.cacheCompatibility(compatibility);

      return compatibility;
    } catch (error) {
      console.error('Error calculating compatibility:', error);
      throw error;
    }
  }

  // PARTNERSHIP INVITATIONS

  /**
   * Send a partnership invitation
   */
  async sendPartnershipInvitation(
    fromBusinessId: string,
    toBusinessId: string,
    message: string,
    proposedTerms: PartnershipInvitation['proposedTerms']
  ): Promise<PartnershipInvitation> {
    try {
      // Get business profiles
      const [fromBusiness, toBusiness] = await Promise.all([
        this.getBusinessProfile(fromBusinessId),
        this.getBusinessProfile(toBusinessId)
      ]);

      if (!fromBusiness || !toBusiness) {
        throw new Error('Business profile(s) not found');
      }

      // Calculate compatibility for AI recommendation
      const compatibility = await this.calculateCompatibility(fromBusiness, toBusiness);

      const invitation: PartnershipInvitation = {
        invitationId: this.generateId(),
        fromBusinessId,
        toBusinessId,
        fromBusinessName: fromBusiness.businessName,
        toBusinessName: toBusiness.businessName,
        status: 'pending',
        message,
        proposedTerms,
        aiRecommendation: {
          compatibilityScore: compatibility.compatibilityScore,
          reasoning: this.generateAIRecommendationReasoning(compatibility),
          projectedBenefits: this.generateProjectedBenefits(compatibility)
        },
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
      };

      await this.dynamodb.send(new PutCommand({
        TableName: this.invitationsTable,
        Item: invitation
      }));

      return invitation;
    } catch (error) {
      console.error('Error sending partnership invitation:', error);
      throw error;
    }
  }

  /**
   * Respond to a partnership invitation
   */
  async respondToInvitation(
    invitationId: string,
    toBusinessId: string,
    response: 'accepted' | 'declined',
    counterTerms?: Partial<PartnershipInvitation['proposedTerms']>
  ): Promise<Partnership | null> {
    try {
      // Get the invitation
      const invitation = await this.dynamodb.send(new GetCommand({
        TableName: this.invitationsTable,
        Key: { toBusinessId, invitationId }
      }));

      if (!invitation.Item) {
        throw new Error('Invitation not found');
      }

      const invitationData = invitation.Item as PartnershipInvitation;

      // Update invitation status
      await this.dynamodb.send(new UpdateCommand({
        TableName: this.invitationsTable,
        Key: { toBusinessId, invitationId },
        UpdateExpression: 'SET #status = :status, respondedAt = :respondedAt',
        ExpressionAttributeNames: {
          '#status': 'status'
        },
        ExpressionAttributeValues: {
          ':status': response,
          ':respondedAt': new Date().toISOString()
        }
      }));

      // If accepted, create partnership
      if (response === 'accepted') {
        const partnership = await this.createPartnership(invitationData, counterTerms);
        return partnership;
      }

      return null;
    } catch (error) {
      console.error('Error responding to invitation:', error);
      throw error;
    }
  }

  // PARTNERSHIP MANAGEMENT

  /**
   * Get partnerships for a business
   */
  async getPartnerships(businessId: string, status?: Partnership['status']): Promise<Partnership[]> {
    try {
      const params: any = {
        TableName: this.partnershipsTable,
        KeyConditionExpression: 'businessId1 = :businessId',
        ExpressionAttributeValues: {
          ':businessId': businessId
        }
      };

      if (status) {
        params.IndexName = 'PartnershipStatusIndex';
        params.KeyConditionExpression += ' AND #status = :status';
        params.ExpressionAttributeNames = { '#status': 'status' };
        params.ExpressionAttributeValues![':status'] = status;
      }

      const result1 = await this.dynamodb.send(new QueryCommand(params));

      // Also query where this business is business2
      const params2: any = {
        TableName: this.partnershipsTable,
        IndexName: 'Business2PartnershipsIndex',
        KeyConditionExpression: 'businessId2 = :businessId',
        ExpressionAttributeValues: {
          ':businessId': businessId
        }
      };

      const result2 = await this.dynamodb.send(new QueryCommand(params2));

      const partnerships = [
        ...(result1.Items as Partnership[]),
        ...(result2.Items as Partnership[])
      ];

      return partnerships;
    } catch (error) {
      console.error('Error getting partnerships:', error);
      throw error;
    }
  }

  /**
   * Generate AI insights for partnerships
   */
  async generatePartnershipInsights(businessId: string): Promise<PartnershipAIInsights> {
    try {
      const businessProfile = await this.getBusinessProfile(businessId);
      if (!businessProfile) {
        throw new Error('Business profile not found');
      }

      // Get current partnerships
      const currentPartnerships = await this.getPartnerships(businessId, 'active');

      // Discover potential partners
      const discoveryResult = await this.discoverPartners(businessId, { limit: 10 });

      // Generate insights
      const insights: PartnershipAIInsights = {
        businessId,
        insights: {
          suggestedPartners: discoveryResult.partners.slice(0, 5).map(partner => ({
            businessId: partner.businessId,
            businessName: partner.businessName,
            compatibilityScore: partner.compatibility.compatibilityScore,
            reasoning: this.generateAIRecommendationReasoning(partner.compatibility),
            projectedRevenue: partner.compatibility.projectedRevenue.monthly
          })),
          bundleOpportunities: await this.generateBundleOpportunities(businessId, currentPartnerships),
          performanceOptimizations: this.generatePerformanceOptimizations(currentPartnerships)
        },
        generatedAt: new Date().toISOString(),
        confidence: this.calculateInsightConfidence(businessProfile, currentPartnerships)
      };

      return insights;
    } catch (error) {
      console.error('Error generating partnership insights:', error);
      throw error;
    }
  }

  // PRIVATE HELPER METHODS

  private async getBusinessProfile(businessId: string): Promise<BusinessProfile | null> {
    try {
      const result = await this.dynamodb.send(new GetCommand({
        TableName: this.businessesTable,
        Key: { businessId }
      }));

      return result.Item as BusinessProfile || null;
    } catch (error) {
      console.error('Error getting business profile:', error);
      return null;
    }
  }

  private async findPotentialPartners(
    business: BusinessProfile,
    filters: PartnershipDiscoveryFilters
  ): Promise<BusinessProfile[]> {
    // Implementation would scan businesses table with filters
    // For now, return mock data
    return [];
  }

  private calculateGeographicCompatibility(business1: BusinessProfile, business2: BusinessProfile) {
    const distance = this.calculateDistance(
      business1.location.latitude,
      business1.location.longitude,
      business2.location.latitude,
      business2.location.longitude
    );

    const walkingTime = distance * 12; // Rough estimate: 12 minutes per mile
    const sameArea = business1.location.city === business2.location.city;
    
    let score = 100;
    if (distance > 2) score -= (distance - 2) * 20; // Penalty for distance > 2 miles
    if (!sameArea) score -= 20;
    
    return {
      distance,
      walkingTime: Math.round(walkingTime),
      sameArea,
      score: Math.max(0, Math.min(100, score))
    };
  }

  private calculateDemographicCompatibility(business1: BusinessProfile, business2: BusinessProfile) {
    const ageOverlap = this.calculateArrayOverlap(
      business1.customerDemographics.ageGroups,
      business2.customerDemographics.ageGroups
    );

    const interestOverlap = business1.customerDemographics.interests.filter(
      interest => business2.customerDemographics.interests.includes(interest)
    );

    const spendingAlignment = this.calculateSpendingAlignment(
      business1.customerDemographics.spendingRange,
      business2.customerDemographics.spendingRange
    );

    const score = (ageOverlap * 30) + (interestOverlap.length * 10) + (spendingAlignment * 40);

    return {
      ageOverlap,
      interestOverlap,
      spendingAlignment,
      score: Math.min(100, score)
    };
  }

  private calculateComplementaryCompatibility(business1: BusinessProfile, business2: BusinessProfile) {
    // Calculate how well services complement each other
    const serviceAlignment = this.getServiceAlignment(business1.category, business2.category);
    const crossSellPotential = this.getCrossSellPotential(business1, business2);
    const timeAlignment = this.getTimeAlignment(business1.businessHours, business2.businessHours);

    const score = (serviceAlignment * 40) + (crossSellPotential * 35) + (timeAlignment * 25);

    return {
      serviceAlignment,
      crossSellPotential,
      timeAlignment,
      score: Math.min(100, score)
    };
  }

  private calculateBusinessCompatibility(business1: BusinessProfile, business2: BusinessProfile) {
    const ratingDiff = Math.abs(business1.rating - business2.rating);
    const ratingAlignment = Math.max(0, 100 - (ratingDiff * 25));
    
    const experienceLevel = Math.min(business1.totalReviews, business2.totalReviews) / 10;
    const operationalAlignment = this.getOperationalAlignment(business1, business2);

    const score = (ratingAlignment * 40) + (experienceLevel * 30) + (operationalAlignment * 30);

    return {
      ratingAlignment,
      experienceLevel,
      operationalAlignment,
      score: Math.min(100, score)
    };
  }

  private async getExistingCompatibility(
    businessId1: string,
    businessId2: string
  ): Promise<PartnershipCompatibility | null> {
    try {
      const result = await this.dynamodb.get({
        TableName: this.compatibilityTable,
        Key: { businessId1, businessId2 }
      }).promise();

      if (result.Item) {
        const compatibility = result.Item as PartnershipCompatibility;
        // Check if analysis is less than 7 days old
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        if (new Date(compatibility.lastUpdated) > weekAgo) {
          return compatibility;
        }
      }

      return null;
    } catch (error) {
      console.error('Error getting existing compatibility:', error);
      return null;
    }
  }

  private async cacheCompatibility(compatibility: PartnershipCompatibility): Promise<void> {
    try {
      await this.dynamodb.put({
        TableName: this.compatibilityTable,
        Item: compatibility
      }).promise();
    } catch (error) {
      console.error('Error caching compatibility:', error);
    }
  }

  private async createPartnership(
    invitation: PartnershipInvitation,
    counterTerms?: Partial<PartnershipInvitation['proposedTerms']>
  ): Promise<Partnership> {
    const partnershipId = this.generateId();
    const finalTerms = counterTerms ? { ...invitation.proposedTerms, ...counterTerms } : invitation.proposedTerms;

    const partnership: Partnership = {
      partnershipId,
      businessId1: invitation.fromBusinessId,
      businessId2: invitation.toBusinessId,
      businessName1: invitation.fromBusinessName,
      businessName2: invitation.toBusinessName,
      status: 'active',
      establishedAt: new Date().toISOString(),
      terms: {
        revenueShare: finalTerms.revenueShare,
        allowedBundleTypes: finalTerms.bundleTypes,
        restrictions: finalTerms.restrictions,
        reviewPeriod: 90, // Default 90 days
        terminationNotice: 30 // Default 30 days
      },
      performance: {
        totalRevenue: 0,
        bundlesSold: 0,
        averageRating: 0,
        lastMonthRevenue: 0,
        trend: 'stable'
      },
      settings: {
        autoApproveSmallBundles: false,
        maxAutoApprovalAmount: 100,
        notificationPreferences: {
          newBundles: true,
          performanceReports: true,
          customerFeedback: true
        }
      },
      lastUpdated: new Date().toISOString()
    };

    await this.dynamodb.put({
      TableName: this.partnershipsTable,
      Item: partnership
    }).promise();

    return partnership;
  }

  private sortPartners(
    partners: (BusinessProfile & { compatibility: PartnershipCompatibility })[],
    sortBy: string
  ) {
    switch (sortBy) {
      case 'compatibility':
        return partners.sort((a, b) => b.compatibility.compatibilityScore - a.compatibility.compatibilityScore);
      case 'distance':
        return partners.sort((a, b) => a.compatibility.analysis.geographic.distance - b.compatibility.analysis.geographic.distance);
      case 'rating':
        return partners.sort((a, b) => b.rating - a.rating);
      case 'revenue_potential':
        return partners.sort((a, b) => b.compatibility.projectedRevenue.monthly - a.compatibility.projectedRevenue.monthly);
      default:
        return partners;
    }
  }

  private suggestBundleTypes(business1: BusinessProfile, business2: BusinessProfile, compatibilityScore: number): string[] {
    const suggestions = [];
    
    if (compatibilityScore > 80) {
      suggestions.push('premium-experience', 'seasonal-special');
    }
    if (compatibilityScore > 60) {
      suggestions.push('value-bundle', 'convenience-package');
    }
    
    // Category-specific suggestions
    if (this.isComplementaryCategory(business1.category, business2.category)) {
      suggestions.push('lifestyle-bundle', 'complete-experience');
    }

    return suggestions;
  }

  private projectRevenue(business1: BusinessProfile, business2: BusinessProfile, compatibilityScore: number) {
    const baseRevenue = (business1.averageServicePrice + business2.averageServicePrice) * 0.6;
    const confidenceMultiplier = compatibilityScore / 100;
    const monthlyEstimate = baseRevenue * 10 * confidenceMultiplier; // Estimate 10 bundles per month

    return {
      monthly: Math.round(monthlyEstimate),
      confidence: Math.round(confidenceMultiplier * 100)
    };
  }

  // Utility methods
  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 3959; // Earth's radius in miles
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI/180);
  }

  private calculateArrayOverlap(arr1: string[], arr2: string[]): number {
    const overlap = arr1.filter(item => arr2.includes(item));
    return overlap.length / Math.max(arr1.length, arr2.length);
  }

  private calculateSpendingAlignment(range1: { min: number; max: number }, range2: { min: number; max: number }): number {
    const overlap = Math.max(0, Math.min(range1.max, range2.max) - Math.max(range1.min, range2.min));
    const totalRange = Math.max(range1.max, range2.max) - Math.min(range1.min, range2.min);
    return totalRange > 0 ? overlap / totalRange : 0;
  }

  private getServiceAlignment(category1: string, category2: string): number {
    // Define complementary categories
    const complementaryPairs = [
      ['beauty', 'wellness'],
      ['food', 'entertainment'],
      ['fitness', 'nutrition'],
      ['education', 'technology'],
      ['retail', 'services']
    ];

    for (const pair of complementaryPairs) {
      if ((pair.includes(category1) && pair.includes(category2)) && category1 !== category2) {
        return 90;
      }
    }

    return category1 === category2 ? 30 : 50; // Same category has lower alignment for bundling
  }

  private getCrossSellPotential(business1: BusinessProfile, business2: BusinessProfile): number {
    // Calculate based on customer overlap and service complementarity
    return 75; // Placeholder
  }

  private getTimeAlignment(hours1: BusinessProfile['businessHours'], hours2: BusinessProfile['businessHours']): number {
    // Calculate how well business hours align
    return 80; // Placeholder
  }

  private getOperationalAlignment(business1: BusinessProfile, business2: BusinessProfile): number {
    // Calculate operational compatibility
    return 70; // Placeholder
  }

  private isComplementaryCategory(category1: string, category2: string): boolean {
    return this.getServiceAlignment(category1, category2) > 70;
  }

  private generateAIRecommendationReasoning(compatibility: PartnershipCompatibility): string[] {
    const reasons = [];
    
    if (compatibility.analysis.geographic.score > 80) {
      reasons.push('Excellent location proximity for customer convenience');
    }
    if (compatibility.analysis.demographic.score > 70) {
      reasons.push('Strong customer demographic overlap');
    }
    if (compatibility.analysis.complementary.score > 75) {
      reasons.push('Highly complementary services with strong cross-sell potential');
    }
    
    return reasons;
  }

  private generateProjectedBenefits(compatibility: PartnershipCompatibility): string[] {
    const benefits = [];
    
    benefits.push(`Projected monthly revenue: $${compatibility.projectedRevenue.monthly}`);
    benefits.push(`Compatibility score: ${compatibility.compatibilityScore}%`);
    
    if (compatibility.analysis.geographic.distance < 1) {
      benefits.push('Customers can easily visit both locations');
    }
    
    return benefits;
  }

  private async generateBundleOpportunities(businessId: string, partnerships: Partnership[]) {
    // Generate bundle opportunities based on current partnerships
    return []; // Placeholder
  }

  private generatePerformanceOptimizations(partnerships: Partnership[]) {
    // Generate optimization suggestions for existing partnerships
    return []; // Placeholder
  }

  private calculateInsightConfidence(business: BusinessProfile, partnerships: Partnership[]): number {
    let confidence = 50; // Base confidence
    
    if (business.totalReviews > 50) confidence += 20;
    if (business.rating > 4.0) confidence += 15;
    if (partnerships.length > 2) confidence += 15;
    
    return Math.min(100, confidence);
  }
} 