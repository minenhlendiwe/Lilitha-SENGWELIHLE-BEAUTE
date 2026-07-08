import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  onSnapshot,
  query,
  orderBy,
  limit,
  getDocFromServer
} from 'firebase/firestore';
import { Stylist, Service, Booking, RealTimeReminder } from './types';

// Load credentials
import firebaseConfigJson from '../firebase-applet-config.json';

const app = initializeApp({
  apiKey: firebaseConfigJson.apiKey,
  authDomain: firebaseConfigJson.authDomain,
  projectId: firebaseConfigJson.projectId,
  storageBucket: firebaseConfigJson.storageBucket,
  messagingSenderId: firebaseConfigJson.messagingSenderId,
  appId: firebaseConfigJson.appId
});

// Pass the correct custom database ID from config if defined
export const db = getFirestore(app, firebaseConfigJson.firestoreDatabaseId || undefined);

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration.");
    }
  }
}
testConnection();

// Custom Firestore error handling required by Firebase integration skill
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: null,
      email: null,
      emailVerified: null,
      isAnonymous: null,
      tenantId: null,
      providerInfo: []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Core Data Sets
export const services: Service[] = [
  {
    id: 's1',
    name: 'Balayage & Couture Color',
    price: 180,
    duration: 120,
    category: 'Color',
    description: 'Custom hand-painted master balayage or custom highlights followed by an organic gloss and bonding treatment.'
  },
  {
    id: 's2',
    name: 'Precision Cut & Blowout',
    price: 85,
    duration: 60,
    category: 'Styling',
    description: 'Bespoke sculptural hair transformation matching your face shape, styled with high-performance heat sealers.'
  },
  {
    id: 's3',
    name: 'Luxury Hair & Scalp Ritual',
    price: 65,
    duration: 45,
    category: 'Therapy',
    description: 'Deep microscopic scalp exfoliation followed by a steam therapy masque, botanical oils, and neck massage.'
  },
  {
    id: 's4',
    name: 'Bridal & Editorial Styling',
    price: 150,
    duration: 90,
    category: 'Styling',
    description: 'Exquisite red-carpet updo, modern waves, or curated editorial styling for your monumental milestones.'
  },
  {
    id: 's5',
    name: 'Signature Fade & Beard Sculpt',
    price: 55,
    duration: 45,
    category: 'Barbering',
    description: 'Sharp razor-defined fade, hot towel compress, and premium beard oil contour sculpture.'
  }
];

export const initialStylists: Stylist[] = [
  {
    id: 'st1',
    name: 'Lerato Dlamini',
    role: 'Master Colorist',
    rating: 5.0,
    bio: 'Lerato trained in Johannesburg and Paris. Known for crafting ultra-seamless color melts and dimensional balayage that elegantly transitions over months.',
    specialties: ['Balayage', 'Couture Color', 'Color Correction'],
    image: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
    availableSlots: ['09:00 AM', '11:00 AM', '01:00 PM', '03:00 PM', '05:00 PM'],
    isAvailable: true
  },
  {
    id: 'st2',
    name: 'Sipho Ndlovu',
    role: 'Precision Cut Specialist',
    rating: 4.9,
    bio: 'With over 12 years of experience in leading luxury salons across South Africa, Sipho handles hair texture and volume like an architect, creating custom cuts that fall perfectly naturally.',
    specialties: ['Sculptural Cuts', 'French Bob', 'Signature Blowouts'],
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
    availableSlots: ['10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM'],
    isAvailable: true
  },
  {
    id: 'st3',
    name: 'Zola Khumalo',
    role: 'Bridal & Occasion Stylist',
    rating: 4.9,
    bio: 'Zola is dedicated to bridal and grand occasions. Her breathtaking styles have been featured in premier fashion editorials, specializing in classic romantic updos and modern waves.',
    specialties: ['Bridal Updos', 'Editorial Waves', 'Volume Blowouts'],
    image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=500&auto=format&fit=crop&q=80',
    availableSlots: ['09:00 AM', '11:30 AM', '02:00 PM', '04:30 PM'],
    isAvailable: true
  },
  {
    id: 'st4',
    name: 'Thabo Mokoena',
    role: 'Barber & Texture Architect',
    rating: 4.8,
    bio: 'Thabo blends rich classic barbering heritage with cutting-edge styling. Celebrated for sharp skin fades, razor contouring, and advanced texture management.',
    specialties: ['Skin Fades', 'Beard Sculpture', 'Curly Hair Design'],
    image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&auto=format&fit=crop&q=80',
    availableSlots: ['08:30 AM', '10:30 AM', '12:30 PM', '02:30 PM', '04:30 PM', '06:30 PM'],
    isAvailable: true
  }
];

// Initialize database data if empty
export async function seedInitialDataIfNeeded() {
  try {
    // 1. Seed or update stylists
    const querySnapshot = await getDocs(collection(db, 'stylists'));
    let shouldUpdateStylists = querySnapshot.empty;
    if (!querySnapshot.empty) {
      // Force update if old names are detected in the database
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (
          data.name === 'Alexandra Vance' || 
          data.name === 'Dimitri Santos' || 
          data.name === 'Elena Rostova' || 
          data.name === 'Marcus Sterling'
        ) {
          shouldUpdateStylists = true;
        }
      });
    }

    if (shouldUpdateStylists) {
      console.log('Seeding/updating stylists in Firestore...');
      for (const stylist of initialStylists) {
        // Enforce preset portfolios & experience years on seed
        const seedStylist: Stylist = {
          ...stylist,
          experienceYears: stylist.id === 'st1' ? 8 : stylist.id === 'st2' ? 12 : stylist.id === 'st3' ? 10 : 7,
          portfolio: [
            {
              image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=500&auto=format&fit=crop&q=80',
              title: 'Seamless Caramel Color Melt',
              category: 'Balayage'
            },
            {
              image: 'https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=500&auto=format&fit=crop&q=80',
              title: 'Sun-Kissed Platinum Dimensional Blonde',
              category: 'Highlights'
            }
          ],
          reviews: [
            { author: 'Clara Oswald', rating: 5, text: 'The absolute best treatment of my life! Stunning colors.', date: 'Today' },
            { author: 'Amelia Pond', rating: 5, text: 'Unbelievably precise and extremely warm ambiance.', date: 'Yesterday' }
          ]
        };
        await setDoc(doc(db, 'stylists', stylist.id), seedStylist);
      }
    }

    // 2. Seed services
    const servicesSnapshot = await getDocs(collection(db, 'services'));
    if (servicesSnapshot.empty) {
      console.log('Seeding initial services to Firestore...');
      for (const svc of services) {
        await setDoc(doc(db, 'services', svc.id), svc);
      }
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, 'initial_seeding');
  }
}

// Fetch services (real-time helper)
export function subscribeToServices(callback: (services: Service[]) => void) {
  return onSnapshot(collection(db, 'services'), (snapshot) => {
    const list: Service[] = [];
    snapshot.forEach((doc) => {
      list.push({ ...doc.data() } as Service);
    });
    // Sort to keep consistent
    list.sort((a, b) => a.id.localeCompare(b.id));
    callback(list);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'services');
  });
}

// Fetch stylists (real-time helper)
export function subscribeToStylists(callback: (stylists: Stylist[]) => void) {
  return onSnapshot(collection(db, 'stylists'), (snapshot) => {
    const list: Stylist[] = [];
    snapshot.forEach((doc) => {
      list.push({ ...doc.data() } as Stylist);
    });
    // Sort to keep consistent
    list.sort((a, b) => a.id.localeCompare(b.id));
    callback(list);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'stylists');
  });
}

// Update stylist real-time availability status
export async function updateStylistStatus(stylistId: string, isAvailable: boolean) {
  try {
    await updateDoc(doc(db, 'stylists', stylistId), { isAvailable });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `stylists/${stylistId}`);
  }
}

// Create a booking
export async function createBooking(booking: Omit<Booking, 'id' | 'createdAt'>) {
  try {
    const docRef = await addDoc(collection(db, 'bookings'), {
      ...booking,
      createdAt: Date.now()
    });
    // Update with ID
    await updateDoc(docRef, { id: docRef.id });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'bookings');
  }
}

// Update Booking Status or Payment Details
export async function updateBooking(bookingId: string, updates: Partial<Booking>) {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), updates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
  }
}

// Subscribe to active booking notifications/reminders for a client phone/email or just general
export function subscribeToReminders(callback: (reminders: RealTimeReminder[]) => void) {
  const q = query(collection(db, 'reminders'), orderBy('sentAt', 'desc'), limit(10));
  return onSnapshot(q, (snapshot) => {
    const list: RealTimeReminder[] = [];
    snapshot.forEach((doc) => {
      list.push({ ...doc.data() } as RealTimeReminder);
    });
    callback(list);
  }, (error) => {
    handleFirestoreError(error, OperationType.GET, 'reminders');
  });
}

// Send interactive reminder (simulate a push notification trigger)
export async function sendInteractiveReminder(booking: Booking) {
  const reminderId = `rem_${Date.now()}`;
  const reminder: RealTimeReminder = {
    id: reminderId,
    bookingId: booking.id,
    customerName: booking.customerName,
    serviceName: booking.serviceName,
    stylistName: booking.stylistName,
    date: booking.date,
    timeSlot: booking.timeSlot,
    sentAt: Date.now(),
    isRead: false,
    userResponse: 'pending'
  };
  try {
    await setDoc(doc(db, 'reminders', reminderId), reminder);
    return reminderId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reminders/${reminderId}`);
  }
}

// Respond to interactive reminder
export async function respondToReminder(reminderId: string, response: 'yes' | 'no', bookingId: string) {
  try {
    await updateDoc(doc(db, 'reminders', reminderId), { 
      userResponse: response,
      isRead: true
    });
    
    // Sync back to booking status
    await updateDoc(doc(db, 'bookings', bookingId), {
      attendanceStatus: response === 'yes' ? 'attending' : 'cancelled',
      status: response === 'yes' ? 'confirmed' : 'cancelled'
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `reminders/${reminderId}`);
  }
}
