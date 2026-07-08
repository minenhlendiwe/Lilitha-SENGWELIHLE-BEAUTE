import { useState, useEffect } from 'react';
import { 
  seedInitialDataIfNeeded, 
  subscribeToStylists, 
  subscribeToReminders, 
  respondToReminder,
  subscribeToServices,
  services as initialServices,
  initialStylists,
  db,
  handleFirestoreError,
  OperationType
} from './firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { Stylist, Booking, RealTimeReminder, Service } from './types';
import Navbar from './components/Navbar';
import StylistPortfolio from './components/StylistPortfolio';
import BookingForm from './components/BookingForm';
import BookingList from './components/BookingList';
import AuthProfile, { UserProfile } from './components/AuthProfile';
import AdminPortal from './components/AdminPortal';
import NotificationCenter from './components/NotificationCenter';
import TesterPanel from './components/TesterPanel';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, BellRing, Check, X, Calendar, Clock, Scissors, Award } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('portfolio');
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // Real-time Firestore States
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reminders, setReminders] = useState<RealTimeReminder[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  // Current session user profile details
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    const cached = localStorage.getItem('mdb_user_session');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  // Preselected stylist state from Portfolio tab
  const [selectedStylistId, setSelectedStylistId] = useState<string | null>(null);

  // Active top-of-screen simulated push banner
  const [activePushBanner, setActivePushBanner] = useState<RealTimeReminder | null>(null);

  // Set of reminder IDs for which sound has already been played
  const [playedReminderIds, setPlayedReminderIds] = useState<Set<string>>(new Set());

  // Elegant dual-tone client-side notification chime
  const playNotificationSound = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const now = ctx.currentTime;
      
      // Tone 1: Sparkly High frequency chime
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(880, now); // A5 note
      osc1.frequency.exponentialRampToValueAtTime(1320, now + 0.15); // E6 note
      gain1.gain.setValueAtTime(0, now);
      gain1.gain.linearRampToValueAtTime(0.12, now + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start(now);
      osc1.stop(now + 0.8);

      // Tone 2: Deep warm backdrop note
      const osc2 = ctx.createOscillator();
      const gain2 = ctx.createGain();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(440, now); // A4 note
      osc2.frequency.exponentialRampToValueAtTime(554.37, now + 0.2); // C#5 note
      gain2.gain.setValueAtTime(0, now);
      gain2.gain.linearRampToValueAtTime(0.08, now + 0.08);
      gain2.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
      osc2.connect(gain2);
      gain2.connect(ctx.destination);
      osc2.start(now);
      osc2.stop(now + 1.2);
    } catch (e) {
      console.warn('Audio play was interrupted or context blocked:', e);
    }
  };

  // Sound triggering effect for incoming pending reminders
  useEffect(() => {
    const pendingList = reminders.filter(r => r.userResponse === 'pending');
    if (pendingList.length === 0) return;

    let playedAny = false;
    const currentPlayedSet = new Set(playedReminderIds);

    pendingList.forEach(r => {
      if (!currentPlayedSet.has(r.id)) {
        currentPlayedSet.add(r.id);
        playedAny = true;
      }
    });

    if (playedAny) {
      setPlayedReminderIds(currentPlayedSet);
      playNotificationSound();
    }
  }, [reminders, playedReminderIds]);

  // Initialize and Seed Data
  useEffect(() => {
    seedInitialDataIfNeeded();

    // 0. Subscribe to services real-time updates
    const unsubscribeServices = subscribeToServices((data) => {
      setServices(data.length > 0 ? data : initialServices);
    });

    // 1. Subscribe to stylists real-time availability updates
    const unsubscribeStylists = subscribeToStylists((data) => {
      setStylists(data);
    });

    // 2. Subscribe to bookings real-time updates
    const qBookings = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    const unsubscribeBookings = onSnapshot(qBookings, (snapshot) => {
      const list: Booking[] = [];
      snapshot.forEach((doc) => {
        list.push({ ...doc.data() } as Booking);
      });
      setBookings(list);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'bookings');
    });

    // 3. Subscribe to interactive reminders real-time updates
    const unsubscribeReminders = subscribeToReminders((data) => {
      setReminders(data);

      // Check if there's any brand new pending reminder we haven't answered yet to show as a push banner
      const pending = data.find(r => r.userResponse === 'pending');
      if (pending) {
        setActivePushBanner(pending);
      } else {
        setActivePushBanner(null);
      }
    });

    return () => {
      unsubscribeServices();
      unsubscribeStylists();
      unsubscribeBookings();
      unsubscribeReminders();
    };
  }, []);

  // Handle click on specific stylist from the portfolio tab
  const handleLaunchBookingForStylist = (stylistId: string) => {
    setSelectedStylistId(stylistId);
    setActiveTab('book');
  };

  // Callback when a booking is successfully submitted
  const handleBookingSuccess = (bookingId: string) => {
    setActiveTab('appointments');
  };

  // Respond to the push notification banner
  const handleBannerResponse = async (response: 'yes' | 'no') => {
    if (!activePushBanner) return;
    try {
      await respondToReminder(activePushBanner.id, response, activePushBanner.bookingId);
      setActivePushBanner(null);
    } catch (error) {
      console.error('Error responding to push banner:', error);
    }
  };

  // Filter unread reminders count
  const unreadCount = reminders.filter(r => r.userResponse === 'pending').length;

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#1C1A17] font-sans antialiased pb-24 relative selection:bg-[#D4AF37]/20">
      
      {/* REAL-TIME TOP VIEWPORT PUSH NOTIFICATION BANNER */}
      <AnimatePresence>
        {activePushBanner && (
          <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed top-4 left-4 right-4 z-50 max-w-lg mx-auto bg-[#1C1A17] border border-[#D4AF37] text-white rounded-2xl shadow-2xl p-5 flex flex-col gap-4"
          >
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#D4AF37] border border-[#D4AF37]/30">
                <BellRing className="h-5.5 w-5.5 animate-bounce" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[9px] uppercase tracking-[0.2em] text-[#D4AF37] font-bold">
                    Salon Push Notification
                  </span>
                  <span className="font-mono text-[8px] text-white/50">LIVE REMINDER</span>
                </div>
                <h4 className="font-serif text-base text-white mt-1 leading-snug">
                  Upcoming Appointment Confirmation
                </h4>
                <p className="font-sans text-xs text-white/75 mt-1 leading-relaxed">
                  Hi <strong>{activePushBanner.customerName}</strong>, are you still attending your <strong>{activePushBanner.serviceName}</strong> with <strong>{activePushBanner.stylistName}</strong> scheduled on <strong>{activePushBanner.date}</strong> at <strong>{activePushBanner.timeSlot}</strong>?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-3">
              <button
                onClick={() => handleBannerResponse('no')}
                className="rounded-lg border border-white/20 hover:border-red-400 hover:text-red-300 px-4 py-1.5 font-sans text-xs font-bold uppercase tracking-wider text-white/80 transition-all flex items-center gap-1"
              >
                <X className="h-3.5 w-3.5" />
                No, Cancel
              </button>
              <button
                onClick={() => handleBannerResponse('yes')}
                className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-1.5 font-sans text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1 shadow-md"
              >
                <Check className="h-3.5 w-3.5" />
                Yes, Attending
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LUXURY HERO BRANDED BANNER */}
      <div className="bg-[#1C1A17] text-[#FAF6F0] py-6 px-4 text-center border-b border-[#D4AF37]/10 flex flex-col sm:flex-row justify-center items-center gap-3">
        <span className="font-sans text-[10px] uppercase tracking-[0.25em] font-semibold text-[#D4AF37] border border-[#D4AF37]/30 rounded px-2.5 py-0.5">
          Elite Artisan Collective
        </span>
        <span className="text-white/40 hidden sm:inline">•</span>
        <span className="font-serif italic text-xs text-white/80">
          Book and pay with ease. Real-time availability updates & double-secured transactions active.
        </span>
      </div>

      {/* STICKY LUXURY NAVIGATION */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        unreadCount={unreadCount} 
        openNotifications={() => setIsNotificationOpen(true)}
      />

      {/* CORE APPLICATION CONTAINER */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 min-h-[50vh]">
        <AnimatePresence mode="wait">
          
          {/* TAB 1: PORTFOLIO */}
          {activeTab === 'portfolio' && (
            <motion.div
              key="portfolio-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <StylistPortfolio 
                stylists={stylists} 
                onSelectBook={handleLaunchBookingForStylist} 
              />
            </motion.div>
          )}

          {/* TAB 2: BOOKING WORKFLOW */}
          {activeTab === 'book' && (
            <motion.div
              key="book-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <BookingForm 
                stylists={stylists.length > 0 ? stylists : initialStylists} 
                initialSelectedStylistId={selectedStylistId} 
                onBookingSuccess={(bookingId) => {
                  setSelectedStylistId(null);
                  handleBookingSuccess(bookingId);
                }} 
                currentUser={currentUser}
                services={services}
              />
            </motion.div>
          )}

          {/* TAB 3: RESERVATIONS LOG */}
          {activeTab === 'appointments' && (
            <motion.div
              key="appointments-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <BookingList bookings={
                currentUser?.isAdmin 
                  ? bookings 
                  : bookings.filter(b => !currentUser || b.customerEmail.toLowerCase() === currentUser.email.toLowerCase())
              } />
            </motion.div>
          )}

          {/* TAB 4: MY PROFILE */}
          {activeTab === 'profile' && (
            <motion.div
              key="profile-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <AuthProfile 
                currentUser={currentUser} 
                onUserChange={(user) => {
                  setCurrentUser(user);
                  if (user) {
                    localStorage.setItem('mdb_user_session', JSON.stringify(user));
                  } else {
                    localStorage.removeItem('mdb_user_session');
                    setActiveTab('portfolio');
                  }
                }} 
              />
            </motion.div>
          )}

          {/* TAB 5: STAFF ADMIN PANEL */}
          {activeTab === 'admin' && (
            <motion.div
              key="admin-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              <AdminPortal 
                stylists={stylists}
                bookings={bookings}
                services={services}
                reminders={reminders}
                onAddService={(svc) => setServices(prev => [...prev, svc])}
                onUpdateService={(svc) => setServices(prev => prev.map(s => s.id === svc.id ? svc : s))}
                onDeleteService={(svcId) => setServices(prev => prev.filter(s => s.id !== svcId))}
                onUpdateStylist={(st) => setStylists(prev => prev.map(s => s.id === st.id ? st : s))}
              />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* INTERACTIVE NOTIFICATIONS BAR DRAWERS */}
      <NotificationCenter
        reminders={reminders}
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        onClear={() => {}}
      />

      {/* SANDBOX CONTROLS PANEL */}
      <TesterPanel 
        stylists={stylists} 
        bookings={bookings} 
        onSimulateReminder={(booking) => {
          setIsNotificationOpen(true);
        }}
      />

    </div>
  );
}
