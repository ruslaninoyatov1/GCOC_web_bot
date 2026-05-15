export type ClubSummary = {
  id: string;
  name: string;
  description?: string | null;
  address: string;
  openTime: string;
  closeTime: string;
  isActive: boolean;
  isVip: boolean;
  priorityScore: number;
  ratingAvg: number;
  slotCount: number;
  phone?: string | null;
  telegramUsername?: string | null;
  telegramChannel?: string | null;
};

export type SlotLiveView = {
  id: string;
  name: string;
  type: 'ps4' | 'ps5' | 'pc' | 'vip';
  pricingType: 'hourly' | 'daily';
  pricePerHour: number;
  pricePerPersonPerHour: number;
  maxPlayers: number;
  joystickCount: number;
  status: 'available' | 'reserved' | 'active' | 'maintenance' | 'closed';
  description?: string | null;
};

export type SnackVariant = {
  id: string;
  snackId: string;
  name: string;
  price: number;
  stockQuantity: number;
};

export type Snack = {
  id: string;
  clubId: string;
  name: string;
  description?: string;
  price: number;
  stockQuantity: number;
  isActive: boolean;
  variants: SnackVariant[];
};

export type ClubDetail = ClubSummary & {
  description?: string;
  slots: SlotLiveView[];
  snacks: Snack[];
};

export type Rating = {
  id: string;
  bookingId: string;
  stars: number;
  comment?: string | null;
  cleanlinessRating: number;
  serviceRating: number;
  deviceRating: number;
  createdAt: string;
  user?: {
    id: string;
    firstName: string;
    lastName?: string | null;
    username?: string | null;
  };
};

export type RatingSummary = {
  count: number;
  avgStars: number;
  avgCleanliness: number;
  avgService: number;
  avgDevice: number;
};

export type ClubRatingsResponse = {
  summary: RatingSummary;
  items: Rating[];
};

export type UserProfile = {
  id: string;
  telegramId: string;
  firstName: string;
  lastName?: string | null;
  username?: string | null;
  avatarUrl?: string | null;
  phone?: string | null;
  age?: number | null;
  role: 'user' | 'admin' | 'super_admin';
  loyaltyPoints: number;
  registrationCompleted: boolean;
  balance: number;
};

export type AuthResponse = {
  accessToken: string;
  user: UserProfile;
};

export type BookingSelection = {
  clubId: string;
  clubName: string;
  date: string;
  time: string;
  durationMinutes: number;
  joystickCount: number;
  slot: SlotLiveView | null;
};

export type BookingDraft = BookingSelection & {
  snacks: Record<string, number>;
};

export type BookingPayload = {
  clubId: string;
  slotId: string;
  startTime: string;
  durationMinutes: number;
  joystickCount: number;
  snacks: Array<{
    snackId: string;
    variantId?: string;
    quantity: number;
  }>;
};

export type Booking = {
  id: string;
  bookingNumber?: number | null;
  bookingCode: string;
  userId: string;
  clubId: string;
  slotId: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  joystickCount: number;
  status: 'confirmed' | 'checked_in' | 'active' | 'completed' | 'cancelled' | 'no_show';
  totalPrice: number;
  qrToken: string;
  club: {
    id: string;
    name: string;
  };
  user?: {
    id: string;
    telegramId?: string;
    firstName: string;
    lastName?: string | null;
    username?: string | null;
  };
  slot: {
    id: string;
    name: string;
    type: string;
  };
  snacks: Array<{
    id: string;
    quantity: number;
    snack: {
      id: string;
      name: string;
      price: number;
    };
  }>;
  rating?: Rating | null;
  hasRating?: boolean;
};

export type BookingQr = {
  bookingId: string;
  bookingCode: string;
  qrToken: string;
  qrData: string;
};

export type AdminSession = {
  id: string;
  bookingId: string;
  clubId: string;
  slotId: string;
  userId: string;
  startTime: string;
  endTime: string;
  actualEndTime?: string | null;
  extraMinutes: number;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  totalPrice: number;
  remainingTimeMinutes: number;
  isOvertime: boolean;
  booking: {
    id: string;
    startTime: string;
    endTime: string;
    durationMinutes: number;
    totalPrice: number;
    status: string;
  };
  slot: {
    id: string;
    name: string;
    type: string;
    pricePerHour: number;
  };
  user: {
    id: string;
    telegramId?: string;
    firstName: string;
    lastName?: string | null;
    username?: string | null;
  };
  club: {
    id: string;
    name: string;
  };
};

export type Announcement = {
  id: string;
  title: string;
  message: string;
  buttonText?: string | null;
  buttonUrl?: string | null;
  hasImage: boolean;
  imageFileName?: string | null;
  imageUrl?: string | null;
  recipientCount: number;
  sentCount: number;
  failedCount?: number;
  createdAt: string;
  createdBy: {
    id: string;
    firstName: string;
    lastName?: string | null;
    username?: string | null;
  };
};

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  message: string;
  actionUrl?: string | null;
  readAt?: string | null;
  createdAt: string;
  isRead: boolean;
};

export type Tournament = {
  id: string;
  clubId: string;
  name: string;
  description?: string | null;
  game: string;
  prizePool: number;
  entryFee: number;
  startDate: string;
  endDate?: string | null;
  maxParticipants: number;
  status: 'upcoming' | 'active' | 'completed' | 'cancelled';
  participantCount: number;
  createdAt: string;
  _count?: {
    participants: number;
  };
};

export type TournamentParticipant = {
  id: string;
  tournamentId: string;
  userId: string;
  status: 'registered' | 'checked_in' | 'disqualified' | 'winner';
  rank?: number | null;
  user: UserProfile;
  createdAt: string;
};

export type TournamentDetail = Tournament & {
  participants: TournamentParticipant[];
};
