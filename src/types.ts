export type UserRole = 
  | 'agency_admin'       // Conciergerie / Propriétaire du compte SaaS
  | 'property_owner'     // Hôte / Propriétaire du logement
  | 'co_host'            // Co-hôte délégué
  | 'field_agent'        // Agent de terrain / Ménage / Check-in
  | 'platform_admin';    // Admin SaaS HostFlow (Support L1/L2/L3)

export type SupportTier = 'L1_SUPPORT' | 'L2_TECHNICAL' | 'L3_CORE_ENGINEER';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  organizationId: string;
  organizationName: string;
  assignedPropertyIds?: string[]; // For owners, co-hosts, and agents
  supportTier?: SupportTier;      // For platform admins
  isImpersonating?: boolean;
}

export type OTAName = 'airbnb' | 'booking' | 'vrbo' | 'expedia' | 'agoda' | 'direct';

export type ConnectionStatusType = 'demo' | 'sandbox' | 'not_connected' | 'connected';

export interface OTAConnection {
  id: string;
  ota: OTAName;
  name: string;
  status: 'connected' | 'syncing' | 'error' | 'disconnected' | 'pending_certification';
  connectionType: ConnectionStatusType;
  accountId: string;
  accountEmail: string;
  tokenExpiresAt: string;
  lastSyncAt: string;
  syncSuccessRate: number; // 0 - 100%
  listingsMapped: number;
  totalListings: number;
  rateLimitUsage: { used: number; max: number };
  autoSyncEnabled: boolean;
  webhookSecretSet: boolean;
  apiKey?: string;
  clientId?: string;
  clientSecret?: string;
  notes?: string;
}

export interface Property {
  id: string;
  name: string;
  code: string;
  type: 'apartment' | 'villa' | 'chalet' | 'studio' | 'penthouse';
  address: {
    street: string;
    city: string;
    zipCode: string;
    country: string;
  };
  ownerId: string;
  ownerName: string;
  coHostIds: string[];
  bedrooms: number;
  bathrooms: number;
  maxGuests: number;
  squareMeters: number;
  defaultBaseRate: number;
  weekendRate: number;
  cleaningFee: number;
  securityDeposit: number;
  cityTaxPercent: number;
  commissionRatePercent: number; // Concierge agency fee %
  currency: string;
  photos: string[];
  amenities: string[];
  keyBoxCode: string;
  wifiName: string;
  wifiPassword: string;
  checkInTime: string;
  checkOutTime: string;
  isActive: boolean;
  otaMappings: {
    [key in OTAName]?: {
      externalListingId: string;
      externalRoomId?: string;
      ratePlanId?: string;
      syncRates: boolean;
      syncAvailability: boolean;
      syncReservations: boolean;
      syncContent: boolean;
      status: 'active' | 'paused' | 'error';
      lastSyncTime: string;
    };
  };
}

export type ReservationStatus = 
  | 'confirmed'
  | 'inquiry'
  | 'checked_in'
  | 'checked_out'
  | 'cancelled'
  | 'maintenance';

export interface ReservationGuest {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  country: string;
  avatar?: string;
  totalPastStays: number;
  isVIP?: boolean;
  passportIdVerified?: boolean;
  notes?: string;
}

export interface Reservation {
  id: string;
  confirmationCode: string;
  propertyId: string;
  propertyName: string;
  source: OTAName;
  externalId?: string; // Airbnb reservation code e.g. HM89283
  guest: ReservationGuest;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  nights: number;
  numberOfGuests: {
    adults: number;
    children: number;
    infants: number;
    pets: number;
  };
  financials: {
    nightlySubtotal: number;
    cleaningFee: number;
    cityTax: number;
    serviceFee: number;
    otaCommission: number;
    grossTotal: number;
    agencyCommission: number;
    ownerNetPayout: number;
    currency: string;
    paymentStatus: 'paid' | 'partial' | 'pending' | 'refunded';
    securityDepositHeld: boolean;
  };
  status: ReservationStatus;
  specialRequests?: string;
  checkInMethod: 'keybox' | 'in_person' | 'smart_lock';
  accessCode?: string;
  assignedAgentId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BlockedDate {
  id: string;
  propertyId: string;
  startDate: string;
  endDate: string;
  reason: 'owner_use' | 'maintenance' | 'renovation' | 'manual_block';
  notes: string;
  createdById: string;
  createdByName: string;
}

export interface FieldTask {
  id: string;
  propertyId: string;
  propertyName: string;
  reservationId?: string;
  title: string;
  type: 'cleaning' | 'check_in' | 'check_out_inspection' | 'maintenance' | 'linen_restock';
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  assignedToAgentId: string;
  assignedToAgentName: string;
  status: 'pending' | 'in_progress' | 'completed' | 'verified' | 'issue_reported';
  checklist: {
    id: string;
    label: string;
    completed: boolean;
  }[];
  photosUploaded: string[];
  incidentNotes?: string;
  estimatedDurationMinutes: number;
}

export interface WebhookLogEvent {
  id: string;
  ota: OTAName;
  eventType: 'reservation.created' | 'reservation.modified' | 'reservation.cancelled' | 'listing.sync' | 'rate.inquiry';
  externalEventId: string;
  idempotencyKey: string;
  payload: Record<string, any>;
  receivedAt: string;
  processedAt?: string;
  status: 'processed' | 'deduplicated' | 'queued' | 'error' | 'conflict_detected';
  processingTimeMs: number;
  retryCount: number;
  errorMessage?: string;
}

export interface SyncJob {
  id: string;
  propertyId: string;
  propertyName: string;
  targetOta: OTAName;
  type: 'availability_push' | 'rates_push' | 'reservation_pull' | 'content_push';
  status: 'queued' | 'in_progress' | 'success' | 'failed' | 'dead_letter';
  attempt: number;
  maxAttempts: number;
  payloadSummary: string;
  createdAt: string;
  completedAt?: string;
  durationMs?: number;
  errorMessage?: string;
}

export interface SystemAuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  entityType: 'reservation' | 'property' | 'ota_connection' | 'pricing' | 'user' | 'system';
  entityId: string;
  details: string;
  ipAddress: string;
}

export interface OTACertificationRequirement {
  id: string;
  ota: OTAName;
  category: 'authentication' | 'availability' | 'rates' | 'reservations' | 'webhooks' | 'performance';
  title: string;
  description: string;
  status: 'passed' | 'failed' | 'in_progress' | 'pending';
  lastTestedAt?: string;
  testResultDetails?: string;
}

export interface MessageItem {
  id: string;
  threadId: string;
  sender: 'guest' | 'host' | 'system';
  senderName: string;
  senderAvatar?: string;
  content: string;
  timestamp: string;
  source: OTAName;
  isRead: boolean;
}

export interface MessageThread {
  id: string;
  propertyId: string;
  propertyName: string;
  guestId: string;
  guestName: string;
  guestAvatar?: string;
  guestCountry?: string;
  reservationId?: string;
  confirmationCode?: string;
  checkInDate?: string;
  checkOutDate?: string;
  source: OTAName;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  messages: MessageItem[];
}

export interface PricingRule {
  id: string;
  propertyId: string; // or 'all'
  propertyName?: string;
  name: string;
  startDate: string;
  endDate: string;
  adjustmentType: 'percentage' | 'fixed_amount';
  adjustmentValue: number; // e.g. +20% or +50€
  minStayNights?: number;
  channelsApplied: OTAName[];
  isActive: boolean;
  notes?: string;
}

export interface SaaSSettings {
  agencyName: string;
  legalName: string;
  siret: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  defaultCurrency: string;
  defaultCheckInTime: string;
  defaultCheckOutTime: string;
  defaultCityTaxPercent: number;
  defaultVatPercent: number;
  defaultAgencyCommissionPercent: number;
  stripeConnected: boolean;
  stripeAccountId?: string;
  webhookUrl: string;
  webhookSecret: string;
  enableAutoPricingPush: boolean;
  enableAutoGuestMessaging: boolean;
}
