import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { 
  DynamoDBDocumentClient, 
  GetCommand, 
  PutCommand, 
  UpdateCommand, 
  DeleteCommand, 
  QueryCommand, 
  ScanCommand 
} from '@aws-sdk/lib-dynamodb';
import { v4 as uuidv4 } from 'uuid';
import {
  BookingConfiguration,
  Booking,
  Availability,
  CreateBookingConfigRequest,
  UpdateBookingConfigRequest,
  SetAvailabilityRequest,
  CreateBookingRequest,
  UpdateBookingStatusRequest,
  GetAvailabilityRequest,
  GetBookingsRequest,
  ApiResponse,
  BookingConfigResponse,
  BookingResponse,
  BookingsResponse,
  AvailabilityResponse,
  DynamoDBBookingConfiguration,
  DynamoDBBooking,
  DynamoDBAvailability,
  BookingType,
  BookingStatus,
  BOOKING_CATEGORY_MAPPING
} from '../types/booking.types';

// Initialize AWS clients
const dynamoDBClient = new DynamoDBClient({ region: process.env.AWS_REGION || 'us-east-1' });
const docClient = DynamoDBDocumentClient.from(dynamoDBClient);

// Table names
const BOOKING_CONFIG_TABLE = process.env.BOOKING_CONFIG_TABLE || 'agora-dev-booking-config';
const AVAILABILITY_TABLE = process.env.AVAILABILITY_TABLE || 'agora-dev-availability-v2';
const BOOKINGS_TABLE = process.env.BOOKINGS_TABLE || 'agora-dev-bookings';
const BUSINESSES_TABLE = process.env.BUSINESSES_TABLE || 'agora-dev-businesses';

export class BookingService {
  
  // ============================================================================
  // BOOKING CONFIGURATION METHODS
  // ============================================================================
  
  /**
   * Create or update booking configuration for a business
   */
  static async createBookingConfiguration(request: CreateBookingConfigRequest, userId: string): Promise<BookingConfigResponse> {
    try {
      const timestamp = new Date().toISOString();
      const configId = uuidv4();

      // Prepare DynamoDB item
      const dbConfig: DynamoDBBookingConfiguration = {
        businessId: request.businessId,
        configType: 'main',
        bookingEnabled: request.bookingEnabled,
        bookingType: request.bookingType,
        configuration: JSON.stringify(request.configuration),
        advanceBookingDays: request.advanceBookingDays,
        cancellationHours: request.cancellationHours,
        workingHours: JSON.stringify(request.workingHours),
        timeSlotDuration: request.timeSlotDuration,
        bufferTime: request.bufferTime,
        autoConfirm: request.autoConfirm || false,
        requireDeposit: request.requireDeposit || false,
        depositPercentage: request.depositPercentage,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      const putCommand = new PutCommand({
        TableName: BOOKING_CONFIG_TABLE,
        Item: dbConfig,
      });

      await docClient.send(putCommand);

      // Convert back to API format
      const apiConfig: BookingConfiguration = {
        businessId: dbConfig.businessId,
        configType: dbConfig.configType,
        bookingEnabled: dbConfig.bookingEnabled,
        bookingType: dbConfig.bookingType,
        configuration: JSON.parse(dbConfig.configuration),
        advanceBookingDays: dbConfig.advanceBookingDays,
        cancellationHours: dbConfig.cancellationHours,
        workingHours: JSON.parse(dbConfig.workingHours),
        timeSlotDuration: dbConfig.timeSlotDuration,
        bufferTime: dbConfig.bufferTime,
        autoConfirm: dbConfig.autoConfirm,
        requireDeposit: dbConfig.requireDeposit,
        depositPercentage: dbConfig.depositPercentage,
        createdAt: dbConfig.createdAt,
        updatedAt: dbConfig.updatedAt,
      };

      return {
        success: true,
        message: 'Booking configuration created successfully',
        data: apiConfig,
      };
    } catch (error: any) {
      console.error('Error creating booking configuration:', error);
      return {
        success: false,
        message: 'Failed to create booking configuration',
        error: error.message,
      };
    }
  }

  /**
   * Get booking configuration for a business
   */
  static async getBookingConfiguration(businessId: string): Promise<BookingConfigResponse> {
    try {
      const getCommand = new GetCommand({
        TableName: BOOKING_CONFIG_TABLE,
        Key: {
          businessId,
          configType: 'main',
        },
      });

      const result = await docClient.send(getCommand);
      
      if (!result.Item) {
        return {
          success: false,
          message: 'Booking configuration not found',
          error: 'CONFIG_NOT_FOUND',
        };
      }

      const dbConfig = result.Item as DynamoDBBookingConfiguration;
      
      // Convert to API format
      const apiConfig: BookingConfiguration = {
        businessId: dbConfig.businessId,
        configType: dbConfig.configType,
        bookingEnabled: dbConfig.bookingEnabled,
        bookingType: dbConfig.bookingType,
        configuration: JSON.parse(dbConfig.configuration),
        advanceBookingDays: dbConfig.advanceBookingDays,
        cancellationHours: dbConfig.cancellationHours,
        workingHours: JSON.parse(dbConfig.workingHours),
        timeSlotDuration: dbConfig.timeSlotDuration,
        bufferTime: dbConfig.bufferTime,
        autoConfirm: dbConfig.autoConfirm,
        requireDeposit: dbConfig.requireDeposit,
        depositPercentage: dbConfig.depositPercentage,
        createdAt: dbConfig.createdAt,
        updatedAt: dbConfig.updatedAt,
      };

      return {
        success: true,
        message: 'Booking configuration retrieved successfully',
        data: apiConfig,
      };
    } catch (error: any) {
      console.error('Error getting booking configuration:', error);
      return {
        success: false,
        message: 'Failed to get booking configuration',
        error: error.message,
      };
    }
  }

  /**
   * Update booking configuration for a business
   */
  static async updateBookingConfiguration(request: UpdateBookingConfigRequest, userId: string): Promise<BookingConfigResponse> {
    try {
      const timestamp = new Date().toISOString();

      // Build update expression dynamically
      const updateExpression: string[] = [];
      const expressionAttributeValues: Record<string, any> = {};
      const expressionAttributeNames: Record<string, string> = {};

      if (request.bookingEnabled !== undefined) {
        updateExpression.push('bookingEnabled = :bookingEnabled');
        expressionAttributeValues[':bookingEnabled'] = request.bookingEnabled;
      }

      if (request.bookingType) {
        updateExpression.push('bookingType = :bookingType');
        expressionAttributeValues[':bookingType'] = request.bookingType;
      }

      if (request.configuration) {
        updateExpression.push('#config = :configuration');
        expressionAttributeNames['#config'] = 'configuration';
        expressionAttributeValues[':configuration'] = JSON.stringify(request.configuration);
      }

      if (request.advanceBookingDays !== undefined) {
        updateExpression.push('advanceBookingDays = :advanceBookingDays');
        expressionAttributeValues[':advanceBookingDays'] = request.advanceBookingDays;
      }

      if (request.cancellationHours !== undefined) {
        updateExpression.push('cancellationHours = :cancellationHours');
        expressionAttributeValues[':cancellationHours'] = request.cancellationHours;
      }

      if (request.workingHours) {
        updateExpression.push('workingHours = :workingHours');
        expressionAttributeValues[':workingHours'] = JSON.stringify(request.workingHours);
      }

      if (request.timeSlotDuration !== undefined) {
        updateExpression.push('timeSlotDuration = :timeSlotDuration');
        expressionAttributeValues[':timeSlotDuration'] = request.timeSlotDuration;
      }

      if (request.bufferTime !== undefined) {
        updateExpression.push('bufferTime = :bufferTime');
        expressionAttributeValues[':bufferTime'] = request.bufferTime;
      }

      if (request.autoConfirm !== undefined) {
        updateExpression.push('autoConfirm = :autoConfirm');
        expressionAttributeValues[':autoConfirm'] = request.autoConfirm;
      }

      if (request.requireDeposit !== undefined) {
        updateExpression.push('requireDeposit = :requireDeposit');
        expressionAttributeValues[':requireDeposit'] = request.requireDeposit;
      }

      if (request.depositPercentage !== undefined) {
        updateExpression.push('depositPercentage = :depositPercentage');
        expressionAttributeValues[':depositPercentage'] = request.depositPercentage;
      }

      // Always update timestamp
      updateExpression.push('updatedAt = :updatedAt');
      expressionAttributeValues[':updatedAt'] = timestamp;

      const updateCommand = new UpdateCommand({
        TableName: BOOKING_CONFIG_TABLE,
        Key: {
          businessId: request.businessId,
          configType: 'main',
        },
        UpdateExpression: `SET ${updateExpression.join(', ')}`,
        ExpressionAttributeValues: expressionAttributeValues,
        ...(Object.keys(expressionAttributeNames).length > 0 && { ExpressionAttributeNames: expressionAttributeNames }),
        ReturnValues: 'ALL_NEW',
      });

      const result = await docClient.send(updateCommand);
      const dbConfig = result.Attributes as DynamoDBBookingConfiguration;

      // Convert to API format
      const apiConfig: BookingConfiguration = {
        businessId: dbConfig.businessId,
        configType: dbConfig.configType,
        bookingEnabled: dbConfig.bookingEnabled,
        bookingType: dbConfig.bookingType,
        configuration: JSON.parse(dbConfig.configuration),
        advanceBookingDays: dbConfig.advanceBookingDays,
        cancellationHours: dbConfig.cancellationHours,
        workingHours: JSON.parse(dbConfig.workingHours),
        timeSlotDuration: dbConfig.timeSlotDuration,
        bufferTime: dbConfig.bufferTime,
        autoConfirm: dbConfig.autoConfirm,
        requireDeposit: dbConfig.requireDeposit,
        depositPercentage: dbConfig.depositPercentage,
        createdAt: dbConfig.createdAt,
        updatedAt: dbConfig.updatedAt,
      };

      return {
        success: true,
        message: 'Booking configuration updated successfully',
        data: apiConfig,
      };
    } catch (error: any) {
      console.error('Error updating booking configuration:', error);
      return {
        success: false,
        message: 'Failed to update booking configuration',
        error: error.message,
      };
    }
  }

  // ============================================================================
  // AVAILABILITY METHODS
  // ============================================================================

  /**
   * Set availability for a business
   */
  static async setAvailability(request: SetAvailabilityRequest, userId: string): Promise<AvailabilityResponse> {
    try {
      const timestamp = new Date().toISOString();
      const availability: Availability[] = [];

      // Generate availability slots for the date range
      const startDate = new Date(request.startDate);
      const endDate = new Date(request.endDate);
      
      for (let date = startDate; date <= endDate; date.setDate(date.getDate() + 1)) {
        const dateStr = date.toISOString().split('T')[0];
        
        for (const timeSlot of request.timeSlots) {
          const availabilityItem: Availability = {
            businessId: request.businessId,
            dateSlot: `${dateStr}#${timeSlot.startTime}`,
            available: true,
            resourceId: request.resourceId,
            resourceType: request.resourceType,
            date: dateStr,
            startTime: timeSlot.startTime,
            endTime: timeSlot.endTime,
            duration: timeSlot.duration,
            price: request.price,
            createdAt: timestamp,
            updatedAt: timestamp,
            // Set TTL for 30 days after the date
            ttl: Math.floor((new Date(dateStr).getTime() + 30 * 24 * 60 * 60 * 1000) / 1000),
          };

          // Prepare DynamoDB item
          const dbAvailability: DynamoDBAvailability = {
            ...availabilityItem,
          };

          const putCommand = new PutCommand({
            TableName: AVAILABILITY_TABLE,
            Item: dbAvailability,
          });

          await docClient.send(putCommand);
          availability.push(availabilityItem);
        }
      }

      return {
        success: true,
        message: `Created ${availability.length} availability slots`,
        data: availability,
      };
    } catch (error: any) {
      console.error('Error setting availability:', error);
      return {
        success: false,
        message: 'Failed to set availability',
        error: error.message,
      };
    }
  }

  /**
   * Get availability for a business
   */
  static async getAvailability(request: GetAvailabilityRequest): Promise<AvailabilityResponse> {
    try {
      const queryCommand = new QueryCommand({
        TableName: AVAILABILITY_TABLE,
        KeyConditionExpression: 'businessId = :businessId AND begins_with(dateSlot, :startDate)',
        FilterExpression: request.resourceId ? 'resourceId = :resourceId' : undefined,
        ExpressionAttributeValues: {
          ':businessId': request.businessId,
          ':startDate': request.startDate,
          ...(request.resourceId && { ':resourceId': request.resourceId }),
        },
      });

      const result = await docClient.send(queryCommand);
      const items = result.Items as DynamoDBAvailability[];

      // Filter by date range if endDate is provided
      const filteredItems = request.endDate 
        ? items.filter(item => item.date >= request.startDate && item.date <= request.endDate)
        : items;

      // Convert to API format
      const availability: Availability[] = filteredItems.map(item => ({
        businessId: item.businessId,
        dateSlot: item.dateSlot,
        available: item.available,
        resourceId: item.resourceId,
        resourceType: item.resourceType,
        date: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
        duration: item.duration,
        bookingId: item.bookingId,
        customerId: item.customerId,
        price: item.price,
        capacity: item.capacity,
        bookedCapacity: item.bookedCapacity,
        specialPricing: item.specialPricing,
        notes: item.notes,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        ttl: item.ttl,
      }));

      return {
        success: true,
        message: `Retrieved ${availability.length} availability slots`,
        data: availability,
      };
    } catch (error: any) {
      console.error('Error getting availability:', error);
      return {
        success: false,
        message: 'Failed to get availability',
        error: error.message,
      };
    }
  }

  // ============================================================================
  // BOOKING METHODS
  // ============================================================================

  /**
   * Create a new booking
   */
  static async createBooking(request: CreateBookingRequest): Promise<BookingResponse> {
    try {
      const timestamp = new Date().toISOString();
      const bookingId = uuidv4();
      const confirmationCode = this.generateConfirmationCode();

      // Calculate end time
      const startTime = request.startTime;
      const endTime = this.calculateEndTime(startTime, request.duration);

      // Check if slot is available
      const availabilityCheck = await this.checkSlotAvailability(
        request.businessId,
        request.date,
        startTime,
        request.resourceId
      );

      if (!availabilityCheck.available) {
        return {
          success: false,
          message: 'Time slot is not available',
          error: 'SLOT_NOT_AVAILABLE',
        };
      }

      // Get booking configuration to determine pricing and auto-confirm
      const configResponse = await this.getBookingConfiguration(request.businessId);
      if (!configResponse.success || !configResponse.data) {
        return {
          success: false,
          message: 'Business booking configuration not found',
          error: 'CONFIG_NOT_FOUND',
        };
      }

      const config = configResponse.data;
      const totalPrice = availabilityCheck.price || 0;

      // Create booking
      const booking: Booking = {
        businessId: request.businessId,
        bookingId,
        customerId: request.customerId,
        customerName: request.customerName,
        customerEmail: request.customerEmail,
        customerPhone: request.customerPhone,
        bookingType: config.bookingType,
        status: config.autoConfirm ? 'confirmed' : 'pending',
        date: request.date,
        startTime,
        endTime,
        duration: request.duration,
        resourceId: request.resourceId,
        resourceType: availabilityCheck.resourceType,
        bookingData: request.bookingData,
        totalPrice,
        paymentStatus: 'pending',
        confirmationCode,
        createdAt: timestamp,
        updatedAt: timestamp,
        bookedAt: timestamp,
        confirmedAt: config.autoConfirm ? timestamp : undefined,
      };

      // Prepare DynamoDB item
      const dbBooking: DynamoDBBooking = {
        ...booking,
        bookingData: JSON.stringify(booking.bookingData),
      };

      // Store booking
      const putCommand = new PutCommand({
        TableName: BOOKINGS_TABLE,
        Item: dbBooking,
      });

      await docClient.send(putCommand);

      // Mark availability slot as booked
      await this.markSlotAsBooked(
        request.businessId,
        request.date,
        startTime,
        bookingId,
        request.customerId,
        request.resourceId
      );

      return {
        success: true,
        message: 'Booking created successfully',
        data: booking,
      };
    } catch (error: any) {
      console.error('Error creating booking:', error);
      return {
        success: false,
        message: 'Failed to create booking',
        error: error.message,
      };
    }
  }

  /**
   * Get bookings with optional filters
   */
  static async getBookings(request: GetBookingsRequest): Promise<BookingsResponse> {
    try {
      let queryCommand: QueryCommand;

      if (request.businessId) {
        // Query by business
        queryCommand = new QueryCommand({
          TableName: BOOKINGS_TABLE,
          KeyConditionExpression: 'businessId = :businessId',
          ExpressionAttributeValues: {
            ':businessId': request.businessId,
          },
        });
      } else if (request.customerId) {
        // Query by customer using GSI
        queryCommand = new QueryCommand({
          TableName: BOOKINGS_TABLE,
          IndexName: 'CustomerBookingsIndex',
          KeyConditionExpression: 'customerId = :customerId',
          ExpressionAttributeValues: {
            ':customerId': request.customerId,
          },
        });
      } else {
        return {
          success: false,
          message: 'Either businessId or customerId is required',
          error: 'MISSING_REQUIRED_PARAMETER',
        };
      }

      const result = await docClient.send(queryCommand);
      const items = result.Items as DynamoDBBooking[];

      // Apply additional filters
      let filteredItems = items;

      if (request.date) {
        filteredItems = filteredItems.filter(item => item.date === request.date);
      }

      if (request.status) {
        filteredItems = filteredItems.filter(item => item.status === request.status);
      }

      if (request.resourceId) {
        filteredItems = filteredItems.filter(item => item.resourceId === request.resourceId);
      }

      if (request.startDate && request.endDate) {
        filteredItems = filteredItems.filter(item => 
          item.date >= request.startDate! && item.date <= request.endDate!
        );
      }

      // Convert to API format
      const bookings: Booking[] = filteredItems.map(item => ({
        businessId: item.businessId,
        bookingId: item.bookingId,
        customerId: item.customerId,
        customerName: item.customerName,
        customerEmail: item.customerEmail,
        customerPhone: item.customerPhone,
        bookingType: item.bookingType,
        status: item.status,
        date: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
        duration: item.duration,
        resourceId: item.resourceId,
        resourceType: item.resourceType,
        bookingData: JSON.parse(item.bookingData),
        totalPrice: item.totalPrice,
        depositPaid: item.depositPaid,
        paymentStatus: item.paymentStatus,
        confirmationCode: item.confirmationCode,
        notes: item.notes,
        cancellationReason: item.cancellationReason,
        noShowReason: item.noShowReason,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        bookedAt: item.bookedAt,
        confirmedAt: item.confirmedAt,
        completedAt: item.completedAt,
        cancelledAt: item.cancelledAt,
      }));

      return {
        success: true,
        message: `Retrieved ${bookings.length} bookings`,
        data: bookings,
      };
    } catch (error: any) {
      console.error('Error getting bookings:', error);
      return {
        success: false,
        message: 'Failed to get bookings',
        error: error.message,
      };
    }
  }

  /**
   * Update booking status
   */
  static async updateBookingStatus(request: UpdateBookingStatusRequest, userId: string): Promise<BookingResponse> {
    try {
      const timestamp = new Date().toISOString();

      // Build update expression based on status
      const updateExpression: string[] = ['#status = :status', 'updatedAt = :updatedAt'];
      const expressionAttributeNames: Record<string, string> = { '#status': 'status' };
      const expressionAttributeValues: Record<string, any> = {
        ':status': request.status,
        ':updatedAt': timestamp,
      };

      // Add status-specific fields
      switch (request.status) {
        case 'confirmed':
          updateExpression.push('confirmedAt = :confirmedAt');
          expressionAttributeValues[':confirmedAt'] = timestamp;
          break;
        case 'cancelled':
          updateExpression.push('cancelledAt = :cancelledAt');
          expressionAttributeValues[':cancelledAt'] = timestamp;
          if (request.reason) {
            updateExpression.push('cancellationReason = :cancellationReason');
            expressionAttributeValues[':cancellationReason'] = request.reason;
          }
          break;
        case 'completed':
          updateExpression.push('completedAt = :completedAt');
          expressionAttributeValues[':completedAt'] = timestamp;
          break;
        case 'no-show':
          if (request.reason) {
            updateExpression.push('noShowReason = :noShowReason');
            expressionAttributeValues[':noShowReason'] = request.reason;
          }
          break;
      }

      const updateCommand = new UpdateCommand({
        TableName: BOOKINGS_TABLE,
        Key: {
          businessId: request.businessId,
          bookingId: request.bookingId,
        },
        UpdateExpression: `SET ${updateExpression.join(', ')}`,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW',
      });

      const result = await docClient.send(updateCommand);
      const dbBooking = result.Attributes as DynamoDBBooking;

      // Convert to API format
      const booking: Booking = {
        businessId: dbBooking.businessId,
        bookingId: dbBooking.bookingId,
        customerId: dbBooking.customerId,
        customerName: dbBooking.customerName,
        customerEmail: dbBooking.customerEmail,
        customerPhone: dbBooking.customerPhone,
        bookingType: dbBooking.bookingType,
        status: dbBooking.status,
        date: dbBooking.date,
        startTime: dbBooking.startTime,
        endTime: dbBooking.endTime,
        duration: dbBooking.duration,
        resourceId: dbBooking.resourceId,
        resourceType: dbBooking.resourceType,
        bookingData: JSON.parse(dbBooking.bookingData),
        totalPrice: dbBooking.totalPrice,
        depositPaid: dbBooking.depositPaid,
        paymentStatus: dbBooking.paymentStatus,
        confirmationCode: dbBooking.confirmationCode,
        notes: dbBooking.notes,
        cancellationReason: dbBooking.cancellationReason,
        noShowReason: dbBooking.noShowReason,
        createdAt: dbBooking.createdAt,
        updatedAt: dbBooking.updatedAt,
        bookedAt: dbBooking.bookedAt,
        confirmedAt: dbBooking.confirmedAt,
        completedAt: dbBooking.completedAt,
        cancelledAt: dbBooking.cancelledAt,
      };

      // If booking is cancelled, free up the availability slot
      if (request.status === 'cancelled') {
        await this.freeUpSlot(request.businessId, booking.date, booking.startTime, booking.resourceId);
      }

      return {
        success: true,
        message: 'Booking status updated successfully',
        data: booking,
      };
    } catch (error: any) {
      console.error('Error updating booking status:', error);
      return {
        success: false,
        message: 'Failed to update booking status',
        error: error.message,
      };
    }
  }

  // ============================================================================
  // HELPER METHODS
  // ============================================================================

  /**
   * Generate a unique confirmation code
   */
  private static generateConfirmationCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  /**
   * Calculate end time based on start time and duration
   */
  private static calculateEndTime(startTime: string, duration: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const startMinutes = hours * 60 + minutes;
    const endMinutes = startMinutes + duration;
    const endHours = Math.floor(endMinutes / 60);
    const endMins = endMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMins.toString().padStart(2, '0')}`;
  }

  /**
   * Check if a time slot is available
   */
  private static async checkSlotAvailability(
    businessId: string,
    date: string,
    startTime: string,
    resourceId?: string
  ): Promise<{ available: boolean; price?: number; resourceType?: any }> {
    try {
      const getCommand = new GetCommand({
        TableName: AVAILABILITY_TABLE,
        Key: {
          businessId,
          dateSlot: `${date}#${startTime}`,
        },
      });

      const result = await docClient.send(getCommand);
      
      if (!result.Item) {
        return { available: false };
      }

      const item = result.Item as DynamoDBAvailability;
      
      // Check if slot is available and matches resource if specified
      const isAvailable = item.available && 
        (!resourceId || item.resourceId === resourceId) &&
        !item.bookingId; // Not already booked

      return {
        available: isAvailable,
        price: item.price,
        resourceType: item.resourceType,
      };
    } catch (error) {
      console.error('Error checking slot availability:', error);
      return { available: false };
    }
  }

  /**
   * Mark an availability slot as booked
   */
  private static async markSlotAsBooked(
    businessId: string,
    date: string,
    startTime: string,
    bookingId: string,
    customerId: string,
    resourceId?: string
  ): Promise<void> {
    try {
      const updateCommand = new UpdateCommand({
        TableName: AVAILABILITY_TABLE,
        Key: {
          businessId,
          dateSlot: `${date}#${startTime}`,
        },
        UpdateExpression: 'SET available = :available, bookingId = :bookingId, customerId = :customerId, updatedAt = :updatedAt',
        ExpressionAttributeValues: {
          ':available': false,
          ':bookingId': bookingId,
          ':customerId': customerId,
          ':updatedAt': new Date().toISOString(),
        },
      });

      await docClient.send(updateCommand);
    } catch (error) {
      console.error('Error marking slot as booked:', error);
      throw error;
    }
  }

  /**
   * Free up an availability slot
   */
  private static async freeUpSlot(
    businessId: string,
    date: string,
    startTime: string,
    resourceId?: string
  ): Promise<void> {
    try {
      const updateCommand = new UpdateCommand({
        TableName: AVAILABILITY_TABLE,
        Key: {
          businessId,
          dateSlot: `${date}#${startTime}`,
        },
        UpdateExpression: 'SET available = :available, updatedAt = :updatedAt REMOVE bookingId, customerId',
        ExpressionAttributeValues: {
          ':available': true,
          ':updatedAt': new Date().toISOString(),
        },
      });

      await docClient.send(updateCommand);
    } catch (error) {
      console.error('Error freeing up slot:', error);
      throw error;
    }
  }

  /**
   * Get booking type based on business category
   */
  static getBookingTypeFromCategory(categoryId: string): BookingType | null {
    return BOOKING_CATEGORY_MAPPING[categoryId] || null;
  }
} 