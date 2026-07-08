export interface Service {
  id: string;
  name: string;
  price: number;
  duration: number; // in minutes
  category: string;
  description: string;
}

export interface Stylist {
  id: string;
  name: string;
  role: string;
  rating: number;
  bio: string;
  specialties: string[];
  image: string; // Stock visual representation
  availableSlots: string[]; // e.g., ["09:00 AM", "11:00 AM", "01:00 PM", "03:00 PM", "05:00 PM"]
  isAvailable: boolean; // Real-time service availability toggle
  experienceYears?: number; // Years of experience
  portfolio?: { image: string; title: string; category: string }[];
  reviews?: { author: string; rating: number; text: string; date: string }[];
}

export interface Booking {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceId: string;
  serviceName: string;
  stylistId: string;
  stylistName: string;
  date: string;
  timeSlot: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'no-show';
  attendanceStatus: 'unconfirmed' | 'attending' | 'cancelled';
  paymentMethod: 'cash' | 'card' | null;
  paymentTiming: 'now' | 'later' | null;
  paymentStatus: 'unpaid' | 'pending_gateway' | 'paid_deposit' | 'paid_full' | 'Paid' | 'Unpaid' | string;
  settlementStatus?: 'Paid Settle' | 'Due at Salon' | string;
  totalAmount: number;
  createdAt: number;
}

export interface RealTimeReminder {
  id: string;
  bookingId: string;
  customerName: string;
  serviceName: string;
  stylistName: string;
  date: string;
  timeSlot: string;
  sentAt: number;
  isRead: boolean;
  userResponse: 'pending' | 'yes' | 'no';
}
