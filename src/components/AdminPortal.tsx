import React, { useState } from 'react';
import { 
  TrendingUp, DollarSign, Users, Scissors, Check, X, 
  Edit3, Trash2, Plus, Calendar, Clock, Image, Star, 
  Send, BarChart2, ShieldAlert, RefreshCw, Award, Filter, Search, BookOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Service, Stylist, Booking, RealTimeReminder } from '../types';
import { 
  updateBooking, sendInteractiveReminder, db 
} from '../firebase';
import { doc, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';

interface AdminPortalProps {
  stylists: Stylist[];
  bookings: Booking[];
  services: Service[];
  reminders: RealTimeReminder[];
  onAddService: (service: Service) => void;
  onUpdateService: (service: Service) => void;
  onDeleteService: (serviceId: string) => void;
  onUpdateStylist: (stylist: Stylist) => void;
}

export default function AdminPortal({
  stylists,
  bookings,
  services,
  reminders,
  onAddService,
  onUpdateService,
  onDeleteService,
  onUpdateStylist
}: AdminPortalProps) {
  // Sub-tabs: 'dashboard' | 'bookings' | 'services' | 'stylists' | 'payments' | 'broadcast'
  const [adminTab, setAdminTab] = useState<'dashboard' | 'bookings' | 'services' | 'stylists' | 'payments' | 'broadcast'>('dashboard');

  // Search & Filters
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState<string>('all');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');

  // Services Management Forms
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [serviceEditing, setServiceEditing] = useState<Service | null>(null);
  const [serviceName, setServiceName] = useState('');
  const [servicePrice, setServicePrice] = useState(50);
  const [serviceDuration, setServiceDuration] = useState(30);
  const [serviceCategory, setServiceCategory] = useState('Color');
  const [serviceDesc, setServiceDesc] = useState('');

  // Stylists Management Forms
  const [stylistEditing, setStylistEditing] = useState<Stylist | null>(null);
  const [stylistRole, setStylistRole] = useState('');
  const [stylistBio, setStylistBio] = useState('');
  const [stylistSpecialties, setStylistSpecialties] = useState('');
  const [stylistExperience, setStylistExperience] = useState(5);
  const [newSlot, setNewSlot] = useState('');

  // Portfolio addition forms
  const [newPortTitle, setNewPortTitle] = useState('');
  const [newPortImage, setNewPortImage] = useState('');
  const [newPortCategory, setNewPortCategory] = useState('');

  // Custom Review creation
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewText, setNewReviewText] = useState('');

  // Broadcast Notification Form
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [isBroadcasting, setIsBroadcasting] = useState(false);

  // Manual Reschedule states
  const [reschedulingBooking, setReschedulingBooking] = useState<Booking | null>(null);
  const [newReschedDate, setNewReschedDate] = useState('');
  const [newReschedTime, setNewReschedTime] = useState('');

  // --- KPI CALCULATIONS ---
  const activeBookings = bookings.filter(b => b.status === 'confirmed');
  const uniqueCustomersCount = new Set(bookings.map(b => b.customerEmail)).size;
  
  const totalRevenue = bookings
    .filter(b => (b.paymentStatus === 'paid_full' || b.paymentStatus === 'Paid') && b.status !== 'cancelled')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  const pendingRevenue = bookings
    .filter(b => (b.paymentStatus === 'unpaid' || b.paymentStatus === 'Unpaid') && b.status !== 'cancelled')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  // --- SERVICE MUTATION HANDLERS ---
  const handleOpenServiceModal = (svc: Service | null) => {
    if (svc) {
      setServiceEditing(svc);
      setServiceName(svc.name);
      setServicePrice(svc.price);
      setServiceDuration(svc.duration);
      setServiceCategory(svc.category);
      setServiceDesc(svc.description);
    } else {
      setServiceEditing(null);
      setServiceName('');
      setServicePrice(65);
      setServiceDuration(45);
      setServiceCategory('Styling');
      setServiceDesc('');
    }
    setIsServiceModalOpen(true);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (serviceEditing) {
      const updated: Service = {
        ...serviceEditing,
        name: serviceName,
        price: Number(servicePrice),
        duration: Number(serviceDuration),
        category: serviceCategory,
        description: serviceDesc
      };
      await setDoc(doc(db, 'services', serviceEditing.id), updated);
      onUpdateService(updated);
    } else {
      const newSvc: Service = {
        id: `s_${Date.now()}`,
        name: serviceName,
        price: Number(servicePrice),
        duration: Number(serviceDuration),
        category: serviceCategory,
        description: serviceDesc
      };
      await setDoc(doc(db, 'services', newSvc.id), newSvc);
      onAddService(newSvc);
    }
    setIsServiceModalOpen(false);
  };

  const handleDeleteServiceClick = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this service? This is irreversible.')) {
      await deleteDoc(doc(db, 'services', id));
      onDeleteService(id);
    }
  };

  // --- STYLIST MUTATION HANDLERS ---
  const handleSaveStylistDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stylistEditing) return;

    const updated: Stylist = {
      ...stylistEditing,
      role: stylistRole,
      bio: stylistBio,
      experienceYears: stylistExperience,
      specialties: stylistSpecialties.split(',').map(s => s.trim()).filter(Boolean)
    };

    await setDoc(doc(db, 'stylists', stylistEditing.id), updated);
    onUpdateStylist(updated);
    setStylistEditing(null);
  };

  const handleToggleStylistStatus = async (stylistId: string, current: boolean) => {
    await updateDoc(doc(db, 'stylists', stylistId), { isAvailable: !current });
  };

  const handleAddSlot = async (stylist: Stylist) => {
    if (!newSlot) return;
    const slots = [...(stylist.availableSlots || []), newSlot].sort();
    await updateDoc(doc(db, 'stylists', stylist.id), { availableSlots: slots });
    setNewSlot('');
  };

  const handleRemoveSlot = async (stylist: Stylist, slotToRemove: string) => {
    const slots = (stylist.availableSlots || []).filter(s => s !== slotToRemove);
    await updateDoc(doc(db, 'stylists', stylist.id), { availableSlots: slots });
  };

  const handleAddPortfolioWork = async (stylist: Stylist) => {
    if (!newPortTitle || !newPortImage || !newPortCategory) {
      alert('Please enter portfolio Title, Category, and Image URL.');
      return;
    }
    const portfolio = stylist.portfolio || [];
    const updatedPort = [...portfolio, { title: newPortTitle, image: newPortImage, category: newPortCategory }];
    await updateDoc(doc(db, 'stylists', stylist.id), { portfolio: updatedPort });
    
    // Reset inputs
    setNewPortTitle('');
    setNewPortImage('');
    setNewPortCategory('');
  };

  const handleRemovePortfolioWork = async (stylist: Stylist, index: number) => {
    const portfolio = stylist.portfolio || [];
    const updatedPort = portfolio.filter((_, idx) => idx !== index);
    await updateDoc(doc(db, 'stylists', stylist.id), { portfolio: updatedPort });
  };

  const handleAddReview = async (stylist: Stylist) => {
    if (!newReviewAuthor || !newReviewText) {
      alert('Please fill out Reviewer name and text.');
      return;
    }
    const reviews = stylist.reviews || [];
    const newRev = {
      author: newReviewAuthor,
      rating: Number(newReviewRating),
      text: newReviewText,
      date: new Date().toLocaleDateString()
    };
    const updatedReviews = [...reviews, newRev];
    
    // Compute new dynamic stylist rating
    const totalStars = updatedReviews.reduce((sum, r) => sum + r.rating, 0);
    const newRating = Number((totalStars / updatedReviews.length).toFixed(1));

    await updateDoc(doc(db, 'stylists', stylist.id), { 
      reviews: updatedReviews,
      rating: newRating
    });

    setNewReviewAuthor('');
    setNewReviewText('');
    setNewReviewRating(5);
  };

  // --- MANUAL RESCHEDULER ---
  const handleOpenReschedule = (booking: Booking) => {
    setReschedulingBooking(booking);
    setNewReschedDate(booking.date);
    setNewReschedTime(booking.timeSlot);
  };

  const handleSaveReschedule = async () => {
    if (!reschedulingBooking) return;
    try {
      await updateBooking(reschedulingBooking.id, {
        date: newReschedDate,
        timeSlot: newReschedTime,
        status: 'confirmed',
        attendanceStatus: 'unconfirmed' // reset response
      });

      // Send simulated push to notify user of update
      const updatedBooking: Booking = {
        ...reschedulingBooking,
        date: newReschedDate,
        timeSlot: newReschedTime
      };
      await sendInteractiveReminder(updatedBooking);

      setReschedulingBooking(null);
      alert(`Successfully rescheduled booking and dispatched user confirmation to ${updatedBooking.customerName}!`);
    } catch (e) {
      console.error(e);
    }
  };

  // --- BOOKING STATUS SHORTCUTS ---
  const handleModifyStatus = async (bookingId: string, status: 'confirmed' | 'cancelled' | 'no-show', attendance: 'unconfirmed' | 'attending' | 'cancelled') => {
    await updateBooking(bookingId, { status, attendanceStatus: attendance });
  };

  // --- BROADCAST ALERTS DISPATCH ---
  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMsg) return;

    setIsBroadcasting(true);
    try {
      // Create a broadcast reminder in reminders list that alerts anyone
      const reminderId = `rem_broadcast_${Date.now()}`;
      const reminder: RealTimeReminder = {
        id: reminderId,
        bookingId: 'broadcast',
        customerName: 'Everyone',
        serviceName: broadcastTitle,
        stylistName: 'Lilitha Team',
        date: 'Today',
        timeSlot: 'Special Broadcast',
        sentAt: Date.now(),
        isRead: false,
        userResponse: 'pending' // prompts action on clients
      };
      await setDoc(doc(db, 'reminders', reminderId), reminder);

      setBroadcastTitle('');
      setBroadcastMsg('');
      alert('Broadcasting promotional notification to all live customer sessions!');
    } catch (err) {
      console.error(err);
    } finally {
      setIsBroadcasting(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Admin Quick stats / Title banner */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-gradient-to-tr from-[#1C1A17] via-[#2D2824] to-[#1C1A17] text-[#FAF6F0] p-6 sm:p-8 rounded-2xl border border-[#D4AF37]/20 shadow-lg">
        <div className="space-y-1">
          <span className="font-sans text-[9px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold flex items-center gap-1">
            <ShieldAlert className="h-4 w-4 text-[#D4AF37]" />
            Administrative Workstation
          </span>
          <h2 className="font-serif text-3xl">Lilitha Sengwelihle Beaute Salon Controller</h2>
          <p className="font-sans text-xs text-white/60">Live schedule management, secure price adjustment, inventory services & real-time dispatchers.</p>
        </div>

        {/* Dashboard sub-navigation links */}
        <div className="flex flex-wrap gap-2 pt-2 lg:pt-0">
          {(['dashboard', 'bookings', 'services', 'stylists', 'payments', 'broadcast'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setAdminTab(tab)}
              className={`rounded-lg px-3.5 py-1.5 font-sans text-xs uppercase tracking-widest font-bold transition-all cursor-pointer ${
                adminTab === tab 
                  ? 'bg-[#D4AF37] text-white' 
                  : 'bg-white/10 text-white/80 border border-white/10 hover:bg-white/20'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* RENDER DYNAMIC PORTAL VIEWS */}
      <AnimatePresence mode="wait">
        
        {/* VIEW 1: KPI STATS DASHBOARD */}
        {adminTab === 'dashboard' && (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            {/* KPI DECK */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-[#EADFC9]/50 rounded-xl p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[10px] uppercase tracking-wider text-[#1C1A17]/50">Cleared Revenue</span>
                  <div className="h-8 w-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                </div>
                <h4 className="font-serif text-2xl text-emerald-800">R{totalRevenue}.00</h4>
                <p className="font-sans text-[10px] text-[#1C1A17]/40">From secured card settlements</p>
              </div>

              <div className="bg-white border border-[#EADFC9]/50 rounded-xl p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[10px] uppercase tracking-wider text-[#1C1A17]/50">Unsettled / Cash Due</span>
                  <div className="h-8 w-8 rounded-full bg-amber-50 text-[#D4AF37] flex items-center justify-center">
                    <span className="font-serif font-bold text-sm">R</span>
                  </div>
                </div>
                <h4 className="font-serif text-2xl text-amber-800">R{pendingRevenue}.00</h4>
                <p className="font-sans text-[10px] text-[#1C1A17]/40">Due later in-person at checkout</p>
              </div>

              <div className="bg-white border border-[#EADFC9]/50 rounded-xl p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[10px] uppercase tracking-wider text-[#1C1A17]/50">Active Bookings</span>
                  <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Calendar className="h-4 w-4" />
                  </div>
                </div>
                <h4 className="font-serif text-2xl text-blue-800">{activeBookings.length}</h4>
                <p className="font-sans text-[10px] text-[#1C1A17]/40">Sessions scheduled upcoming</p>
              </div>

              <div className="bg-white border border-[#EADFC9]/50 rounded-xl p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-sans text-[10px] uppercase tracking-wider text-[#1C1A17]/50">Registered Clients</span>
                  <div className="h-8 w-8 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center">
                    <Users className="h-4 w-4" />
                  </div>
                </div>
                <h4 className="font-serif text-2xl text-purple-800">{uniqueCustomersCount}</h4>
                <p className="font-sans text-[10px] text-[#1C1A17]/40">Unique client accounts</p>
              </div>
            </div>

            {/* TWO COLUMN GRID: TODAY'S LOGS & RAPID ACTIONS */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* TODAY'S APPOINTMENTS DECK */}
              <div className="lg:col-span-2 bg-white border border-[#EADFC9]/50 rounded-xl p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-[#EADFC9]/20 pb-3">
                  <h3 className="font-serif text-lg text-[#1C1A17] flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#D4AF37]" />
                    Upcoming Queue Today
                  </h3>
                  <span className="rounded bg-[#FAF6F0] border border-[#EADFC9]/30 px-2 py-0.5 font-sans text-[9px] text-[#D4AF37] font-bold">
                    REAL-TIME SYNC
                  </span>
                </div>

                <div className="divide-y divide-neutral-100 max-h-[360px] overflow-y-auto pr-1">
                  {bookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <h5 className="font-sans font-bold text-[#1C1A17]">{booking.serviceName}</h5>
                        <p className="font-sans text-[#1C1A17]/60 mt-0.5">
                          Client: <strong>{booking.customerName}</strong> • Artist: <strong>{booking.stylistName}</strong>
                        </p>
                        <p className="font-sans text-[10px] text-[#D4AF37] font-medium mt-1">
                          {booking.date} @ {booking.timeSlot}
                        </p>
                      </div>

                      <div className="text-right space-y-1">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-sans font-bold uppercase tracking-wider ${
                          booking.status === 'cancelled' 
                            ? 'bg-red-50 text-red-700' 
                            : booking.paymentStatus === 'paid_full' 
                              ? 'bg-emerald-50 text-emerald-800' 
                              : 'bg-amber-50 text-amber-800'
                        }`}>
                          {booking.status === 'cancelled' ? 'Cancelled' : booking.paymentStatus === 'paid_full' ? 'Paid Online ✓' : 'Pay At Salon'}
                        </span>
                        <div className="flex items-center gap-1.5 justify-end">
                          <button
                            onClick={() => handleOpenReschedule(booking)}
                            className="text-[10px] text-[#1C1A17]/50 underline hover:text-[#1C1A17]"
                          >
                            Reschedule
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {bookings.length === 0 && (
                    <p className="text-xs text-center py-10 text-[#1C1A17]/50 italic">No bookings registered yet in this salon session.</p>
                  )}
                </div>
              </div>

              {/* STYLIST STATUS CONTROL CARD */}
              <div className="bg-white border border-[#EADFC9]/50 rounded-xl p-5 space-y-4 shadow-xs">
                <h3 className="font-serif text-lg text-[#1C1A17] border-b border-[#EADFC9]/20 pb-3 flex items-center gap-2">
                  <Scissors className="h-4 w-4 text-[#D4AF37]" />
                  Artist Availabilities
                </h3>

                <div className="space-y-4">
                  {stylists.map((st) => (
                    <div key={st.id} className="flex items-center justify-between text-xs pb-3 border-b border-dashed border-neutral-100 last:border-0 last:pb-0">
                      <div className="flex items-center gap-2.5">
                        <img src={st.image} alt="" className="h-9 w-9 rounded-full object-cover border" />
                        <div>
                          <h4 className="font-sans font-bold text-[#1C1A17]">{st.name}</h4>
                          <p className="font-sans text-[10px] text-[#1C1A17]/50">{st.role}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleStylistStatus(st.id, st.isAvailable)}
                        className={`rounded-full px-3 py-1 font-sans text-[10px] font-bold uppercase tracking-wider cursor-pointer transition-colors ${
                          st.isAvailable 
                            ? 'bg-emerald-50 border border-emerald-300 text-emerald-800 hover:bg-emerald-100' 
                            : 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-100'
                        }`}
                      >
                        {st.isAvailable ? 'Available ●' : 'Busy / Away ○'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* VIEW 2: FULL BOOKINGS LEDGER */}
        {adminTab === 'bookings' && (
          <motion.div
            key="bookings"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white border border-[#EADFC9]/50 rounded-2xl p-6 shadow-sm space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EADFC9]/20 pb-4">
              <h3 className="font-serif text-xl text-[#1C1A17] flex items-center gap-2">
                <Calendar className="h-5 w-5 text-[#D4AF37]" />
                Reservations Ledger
              </h3>

              {/* SEARCH AND FILTERS */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#1C1A17]/40" />
                  <input
                    type="text"
                    placeholder="Search name, phone, service..."
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    className="pl-9 pr-4 py-1.5 w-full sm:w-60 rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 font-sans text-xs focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <select
                  value={bookingFilter}
                  onChange={(e) => setBookingFilter(e.target.value)}
                  className="rounded-xl border border-[#EADFC9] bg-white px-3 py-1.5 font-sans text-xs text-[#1C1A17]/80 focus:outline-none"
                >
                  <option value="all">All Bookings</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="paid">Paid Full</option>
                  <option value="unpaid">Unpaid / Cash</option>
                </select>
              </div>
            </div>

            {/* DATA TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAF6F0]/70 border-b border-[#EADFC9]/25 text-[#1C1A17]/60 font-sans uppercase tracking-widest text-[9px] font-bold">
                    <th className="p-3.5">Client Details</th>
                    <th className="p-3.5">Service Requested</th>
                    <th className="p-3.5">Stylist Artist</th>
                    <th className="p-3.5">Schedule Slot</th>
                    <th className="p-3.5">Settlement Status</th>
                    <th className="p-3.5">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-sans">
                  {bookings
                    .filter((b) => {
                      // search filter
                      const matchStr = `${b.customerName} ${b.customerPhone} ${b.serviceName}`.toLowerCase();
                      if (bookingSearch && !matchStr.includes(bookingSearch.toLowerCase())) return false;
                      
                      // status filter
                      if (bookingFilter === 'confirmed') return b.status === 'confirmed';
                      if (bookingFilter === 'cancelled') return b.status === 'cancelled';
                      if (bookingFilter === 'paid') return b.paymentStatus === 'paid_full' || b.paymentStatus === 'Paid';
                      if (bookingFilter === 'unpaid') return b.paymentStatus === 'unpaid' || b.paymentStatus === 'Unpaid';
                      return true;
                    })
                    .map((booking) => (
                      <tr key={booking.id} className="hover:bg-neutral-50/50">
                        <td className="p-3.5 space-y-0.5">
                          <p className="font-bold text-[#1C1A17]">{booking.customerName}</p>
                          <p className="text-[10px] text-neutral-500">{booking.customerPhone} • {booking.customerEmail}</p>
                        </td>
                        <td className="p-3.5">
                          <span className="font-medium text-[#1C1A17]">{booking.serviceName}</span>
                        </td>
                        <td className="p-3.5 text-neutral-600">{booking.stylistName}</td>
                        <td className="p-3.5">
                          <p className="font-bold">{booking.date}</p>
                          <p className="text-[10px] text-neutral-500 font-mono">{booking.timeSlot}</p>
                        </td>
                        <td className="p-3.5">
                          <span className={`inline-block rounded-full px-2 py-0.5 text-[9px] font-bold tracking-wider ${
                            booking.status === 'cancelled' 
                              ? 'bg-red-50 text-red-700 uppercase' 
                              : (booking.settlementStatus === 'Paid Settle' || booking.paymentStatus === 'Paid' || booking.paymentStatus === 'paid_full') 
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}>
                            {booking.status === 'cancelled' 
                              ? 'Cancelled' 
                              : booking.settlementStatus 
                                ? booking.settlementStatus 
                                : (booking.paymentStatus === 'Paid' || booking.paymentStatus === 'paid_full') 
                                  ? (booking.paymentMethod === 'cash' ? 'Paid Settle' : 'Paid online ✓') 
                                  : 'Due at Salon'}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => handleOpenReschedule(booking)}
                              className="px-2 py-1 rounded bg-[#FAF6F0] text-[#1C1A17] border border-[#EADFC9]/40 hover:border-[#D4AF37] font-bold text-[10px] tracking-wider uppercase transition-colors"
                            >
                              Reschedule
                            </button>
                            {booking.status === 'confirmed' ? (
                              <button
                                onClick={() => handleModifyStatus(booking.id, 'cancelled', 'cancelled')}
                                className="px-2 py-1 rounded bg-red-50 text-red-600 hover:bg-red-100 font-bold text-[10px] tracking-wider uppercase transition-colors"
                              >
                                Cancel
                              </button>
                            ) : booking.status === 'cancelled' ? (
                              <button
                                onClick={() => handleModifyStatus(booking.id, 'confirmed', 'unconfirmed')}
                                className="px-2 py-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-bold text-[10px] tracking-wider uppercase transition-colors"
                              >
                                Reactivate
                              </button>
                            ) : null}
                            {booking.status !== 'cancelled' && (
                              <div className="flex items-center gap-1.5">
                                <button
                                  onClick={async () => {
                                    try {
                                      await updateBooking(booking.id, { 
                                        paymentStatus: 'Paid', 
                                        settlementStatus: 'Paid Settle',
                                        paymentMethod: 'cash'
                                      });
                                    } catch (err) {
                                      console.error('Error marking paid at salon:', err);
                                    }
                                  }}
                                  className={`px-2 py-1 rounded border font-bold text-[9px] tracking-wider uppercase transition-all ${
                                    (booking.paymentStatus === 'Paid' || booking.paymentStatus === 'paid_full')
                                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-300'
                                  }`}
                                >
                                  PAID AT SALON
                                </button>
                                <button
                                  onClick={async () => {
                                    try {
                                      await updateBooking(booking.id, { 
                                        paymentStatus: 'Unpaid', 
                                        settlementStatus: 'Due at Salon'
                                      });
                                    } catch (err) {
                                      console.error('Error marking unpaid:', err);
                                    }
                                  }}
                                  className={`px-2 py-1 rounded border font-bold text-[9px] tracking-wider uppercase transition-all ${
                                    (booking.paymentStatus === 'Unpaid' || booking.paymentStatus === 'unpaid')
                                      ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                                      : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100 border-neutral-300'
                                  }`}
                                >
                                  UNPAID SETTLE
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* VIEW 3: SERVICES INVENTORY AND PRICING CONTROL */}
        {adminTab === 'services' && (
          <motion.div
            key="services"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white border border-[#EADFC9]/50 rounded-2xl p-6 shadow-sm space-y-6"
          >
            <div className="flex items-center justify-between border-b border-[#EADFC9]/20 pb-4">
              <div>
                <h3 className="font-serif text-xl text-[#1C1A17] flex items-center gap-2">
                  <Scissors className="h-5 w-5 text-[#D4AF37]" />
                  Service Inventory Control
                </h3>
                <p className="font-sans text-[11px] text-neutral-500 mt-0.5">Maintain, edit prices, session durations, or append new seasonal beauty services.</p>
              </div>

              <button
                onClick={() => handleOpenServiceModal(null)}
                className="flex items-center gap-1.5 rounded-full bg-[#1C1A17] text-white hover:bg-[#D4AF37] px-4 py-2 font-sans text-xs uppercase tracking-widest transition-all cursor-pointer shadow-sm"
              >
                <Plus className="h-3.5 w-3.5" />
                Add New Service
              </button>
            </div>

            {/* SERVICES LIST CARD CONTAINER */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((svc) => (
                <div key={svc.id} className="border border-[#EADFC9]/40 bg-[#FAF6F0]/20 rounded-xl p-4 flex justify-between gap-4">
                  <div className="space-y-1">
                    <span className="font-sans text-[8px] uppercase tracking-widest text-[#D4AF37] font-bold border border-[#D4AF37]/35 rounded px-1.5 py-0.5 bg-white">
                      {svc.category}
                    </span>
                    <h4 className="font-serif text-base text-[#1C1A17] font-bold pt-1">{svc.name}</h4>
                    <p className="font-sans text-xs text-[#1C1A17]/65 line-clamp-2 leading-relaxed">{svc.description}</p>
                    <div className="flex items-center gap-3 pt-2 text-xs text-neutral-500 font-sans">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5 text-[#D4AF37]" /> {svc.duration} mins</span>
                      <span className="flex items-center gap-1 font-bold text-neutral-800"><span className="font-serif text-[#D4AF37] font-bold">R</span> {svc.price}</span>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 justify-center">
                    <button
                      onClick={() => handleOpenServiceModal(svc)}
                      className="p-1.5 rounded-full hover:bg-neutral-100 text-[#1C1A17] border border-neutral-200"
                      title="Edit Service"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteServiceClick(svc.id)}
                      className="p-1.5 rounded-full hover:bg-red-50 text-red-600 border border-red-100"
                      title="Delete Service"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* VIEW 4: STYLISTS, TIME SLOTS, PORTFOLIOS & REVIEWS */}
        {adminTab === 'stylists' && (
          <motion.div
            key="stylists"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {stylists.map((st) => {
              const isEditingThis = stylistEditing?.id === st.id;
              return (
                <div key={st.id} className="bg-white border border-[#EADFC9]/50 rounded-2xl p-6 shadow-sm space-y-6">
                  
                  {/* Top segment */}
                  <div className="flex flex-col lg:flex-row gap-5 justify-between">
                    
                    {/* Bio details */}
                    <div className="flex gap-4 items-start">
                      <img src={st.image} alt="" className="h-16 w-16 rounded-xl object-cover border-2 border-[#D4AF37]/40 shadow-xs shrink-0" />
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="font-serif text-lg text-[#1C1A17] font-semibold">{st.name}</h4>
                          <span className="text-xs text-[#D4AF37] font-bold flex items-center gap-0.5">
                            <Star className="h-3.5 w-3.5 fill-current" /> {st.rating.toFixed(1)}
                          </span>
                          <span className="text-[10px] font-sans uppercase font-bold text-neutral-500">
                            {st.experienceYears || 5} Years Exp
                          </span>
                        </div>
                        <p className="font-sans text-xs text-[#D4AF37] uppercase tracking-widest font-semibold">{st.role}</p>
                        <p className="font-sans text-xs text-[#1C1A17]/70 leading-relaxed max-w-xl">{st.bio}</p>
                        
                        <div className="flex flex-wrap gap-1 pt-1.5">
                          {st.specialties.map(spec => (
                            <span key={spec} className="rounded bg-[#FAF6F0] border border-[#EADFC9]/30 px-2 py-0.5 font-sans text-[9px] text-[#1C1A17]/85">
                              {spec}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Actions and Edit toggles */}
                    <div className="flex flex-row lg:flex-col gap-2 justify-end lg:items-end">
                      <button
                        onClick={() => {
                          if (isEditingThis) {
                            setStylistEditing(null);
                          } else {
                            setStylistEditing(st);
                            setStylistRole(st.role);
                            setStylistBio(st.bio);
                            setStylistSpecialties(st.specialties.join(', '));
                            setStylistExperience(st.experienceYears || 5);
                          }
                        }}
                        className="flex-1 lg:flex-none flex items-center justify-center gap-1 px-4 py-2 border rounded-full font-sans text-xs uppercase tracking-widest font-bold cursor-pointer hover:bg-neutral-50"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-[#D4AF37]" />
                        {isEditingThis ? 'Close Editor' : 'Edit Bio Details'}
                      </button>

                      <button
                        onClick={() => handleToggleStylistStatus(st.id, st.isAvailable)}
                        className={`flex-1 lg:flex-none flex items-center justify-center gap-1.5 rounded-full px-4 py-2 font-sans text-[11px] font-bold uppercase tracking-wider cursor-pointer ${
                          st.isAvailable 
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-300' 
                            : 'bg-red-50 text-red-700 border border-red-200'
                        }`}
                      >
                        {st.isAvailable ? 'Flag Online' : 'Flag Busy'}
                      </button>
                    </div>

                  </div>

                  {/* SUBFORM: Edit Stylist fields */}
                  {isEditingThis && (
                    <motion.form
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      onSubmit={handleSaveStylistDetails}
                      className="border-t border-[#EADFC9]/25 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FAF6F0]/20 p-4 rounded-xl space-y-2"
                    >
                      <div className="space-y-1">
                        <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Professional Role Title</label>
                        <input
                          type="text"
                          required
                          value={stylistRole}
                          onChange={(e) => setStylistRole(e.target.value)}
                          className="w-full rounded-lg border border-[#EADFC9] bg-white px-3 py-2 font-sans text-xs"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Experience (Years)</label>
                        <input
                          type="number"
                          required
                          value={stylistExperience}
                          onChange={(e) => setStylistExperience(Number(e.target.value))}
                          className="w-full rounded-lg border border-[#EADFC9] bg-white px-3 py-2 font-sans text-xs"
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Specialties (comma separated)</label>
                        <input
                          type="text"
                          required
                          value={stylistSpecialties}
                          onChange={(e) => setStylistSpecialties(e.target.value)}
                          className="w-full rounded-lg border border-[#EADFC9] bg-white px-3 py-2 font-sans text-xs"
                        />
                      </div>

                      <div className="space-y-1 md:col-span-2">
                        <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Biography</label>
                        <textarea
                          required
                          rows={3}
                          value={stylistBio}
                          onChange={(e) => setStylistBio(e.target.value)}
                          className="w-full rounded-lg border border-[#EADFC9] bg-white px-3 py-2 font-sans text-xs focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setStylistEditing(null)}
                          className="rounded-full border border-neutral-300 px-5 py-1.5 text-xs font-sans uppercase tracking-widest"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] text-white px-5 py-1.5 text-xs font-sans uppercase tracking-widest font-bold"
                        >
                          Save Changes
                        </button>
                      </div>
                    </motion.form>
                  )}

                  {/* TIME SLOTS MANAGEMENT SUB-PANEL */}
                  <div className="border-t border-dashed border-[#EADFC9]/30 pt-4 space-y-3">
                    <h5 className="font-sans text-[10px] uppercase tracking-wider text-[#1C1A17]/50 font-bold flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                      Real-time Schedule Slots
                    </h5>

                    <div className="flex flex-wrap gap-2 items-center">
                      {(st.availableSlots || []).map(slot => (
                        <span 
                          key={slot} 
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#EADFC9]/60 bg-[#FAF6F0]/30 pl-3 pr-2 py-1 font-mono text-xs text-[#1C1A17]"
                        >
                          {slot}
                          <button 
                            onClick={() => handleRemoveSlot(st, slot)}
                            className="p-0.5 rounded-full hover:bg-red-50 text-red-500 transition-colors cursor-pointer"
                            title="Remove Slot"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ))}

                      {/* Add Slot Quick Form */}
                      <div className="flex gap-1.5 max-w-[180px]">
                        <input
                          type="text"
                          placeholder="e.g. 05:30 PM"
                          value={newSlot}
                          onChange={(e) => setNewSlot(e.target.value)}
                          className="w-full rounded-lg border border-[#EADFC9] bg-white px-2 py-1 font-mono text-xs focus:outline-none"
                        />
                        <button
                          onClick={() => handleAddSlot(st)}
                          className="rounded-lg bg-[#1C1A17] hover:bg-[#D4AF37] text-white px-2.5 py-1 text-xs"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* PORTFOLIO WORKS MANAGEMENT SUB-PANEL */}
                  <div className="border-t border-dashed border-[#EADFC9]/30 pt-4 space-y-3">
                    <h5 className="font-sans text-[10px] uppercase tracking-wider text-[#1C1A17]/50 font-bold flex items-center gap-1">
                      <Award className="h-3.5 w-3.5 text-[#D4AF37]" />
                      Signature Portfolios Gallery
                    </h5>

                    {/* Current Portfolio Works */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 pt-1">
                      {(st.portfolio || []).map((item, idx) => (
                        <div key={idx} className="relative group rounded-xl overflow-hidden border border-[#EADFC9]/30 bg-neutral-50">
                          <img src={item.image} alt="" className="h-24 w-full object-cover" />
                          <div className="p-1 text-[9px] font-sans bg-white space-y-0.5">
                            <p className="font-bold text-[#1C1A17] truncate">{item.title}</p>
                            <p className="text-neutral-500 uppercase tracking-widest text-[8px] truncate">{item.category}</p>
                          </div>
                          
                          <button
                            onClick={() => handleRemovePortfolioWork(st, idx)}
                            className="absolute top-1 right-1 h-5 w-5 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-md"
                            title="Remove Work"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Quick Form to Append Work */}
                    <div className="bg-[#FAF6F0]/20 p-4 rounded-xl border border-[#EADFC9]/25 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        placeholder="Work Title (e.g. Silk Press Updo)"
                        value={newPortTitle}
                        onChange={(e) => setNewPortTitle(e.target.value)}
                        className="rounded-lg border border-[#EADFC9] bg-white px-2.5 py-1.5 text-xs font-sans focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Work Category (e.g. Styling)"
                        value={newPortCategory}
                        onChange={(e) => setNewPortCategory(e.target.value)}
                        className="rounded-lg border border-[#EADFC9] bg-white px-2.5 py-1.5 text-xs font-sans focus:outline-none"
                      />
                      <div className="flex gap-2">
                        <input
                          type="url"
                          placeholder="Image URL..."
                          value={newPortImage}
                          onChange={(e) => setNewPortImage(e.target.value)}
                          className="flex-1 rounded-lg border border-[#EADFC9] bg-white px-2.5 py-1.5 text-xs font-sans focus:outline-none"
                        />
                        <button
                          onClick={() => handleAddPortfolioWork(st)}
                          className="rounded-lg bg-[#1C1A17] hover:bg-[#D4AF37] text-white px-4 font-sans text-xs uppercase tracking-widest font-bold shrink-0"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* REVIEWS LISTING CONTROL CARD */}
                  <div className="border-t border-dashed border-[#EADFC9]/30 pt-4 space-y-3">
                    <h5 className="font-sans text-[10px] uppercase tracking-wider text-[#1C1A17]/50 font-bold flex items-center gap-1">
                      <Star className="h-3.5 w-3.5 text-[#D4AF37]" />
                      Customer Reviews & Feedback ({st.reviews?.length || 0})
                    </h5>

                    {/* Show existing reviews */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {(st.reviews || []).map((rev, idx) => (
                        <div key={idx} className="bg-neutral-50 border border-neutral-100 p-3.5 rounded-xl space-y-1.5">
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-[#1C1A17]">{rev.author}</span>
                            <span className="text-neutral-400">{rev.date}</span>
                          </div>
                          <div className="flex items-center gap-0.5 text-[#D4AF37]">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} className="h-3 w-3 fill-current" />
                            ))}
                          </div>
                          <p className="font-sans text-[11px] text-[#1C1A17]/70 italic leading-relaxed">"{rev.text}"</p>
                        </div>
                      ))}
                    </div>

                    {/* Add Mock Review */}
                    <div className="bg-[#FAF6F0]/20 p-4 rounded-xl border border-[#EADFC9]/25 grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <input
                        type="text"
                        placeholder="Client Name (e.g. Jane Doe)"
                        value={newReviewAuthor}
                        onChange={(e) => setNewReviewAuthor(e.target.value)}
                        className="rounded-lg border border-[#EADFC9] bg-white px-2.5 py-1.5 text-xs font-sans focus:outline-none"
                      />
                      <select
                        value={newReviewRating}
                        onChange={(e) => setNewReviewRating(Number(e.target.value))}
                        className="rounded-lg border border-[#EADFC9] bg-white px-2.5 py-1.5 text-xs font-sans focus:outline-none"
                      >
                        <option value={5}>⭐⭐⭐⭐⭐ (5/5)</option>
                        <option value={4}>⭐⭐⭐⭐ (4/5)</option>
                        <option value={3}>⭐⭐⭐ (3/5)</option>
                      </select>
                      <div className="sm:col-span-2 flex gap-2">
                        <input
                          type="text"
                          placeholder="Compose custom review feedback..."
                          value={newReviewText}
                          onChange={(e) => setNewReviewText(e.target.value)}
                          className="flex-1 rounded-lg border border-[#EADFC9] bg-white px-2.5 py-1.5 text-xs font-sans focus:outline-none"
                        />
                        <button
                          onClick={() => handleAddReview(st)}
                          className="rounded-lg bg-[#1C1A17] hover:bg-[#D4AF37] text-white px-4 font-sans text-xs uppercase tracking-widest font-bold shrink-0"
                        >
                          Post Review
                        </button>
                      </div>
                    </div>
                  </div>

                </div>
              );
            })}
          </motion.div>
        )}

        {/* VIEW 5: PAYMENTS & FINANCIAL AUDIT LOGS */}
        {adminTab === 'payments' && (
          <motion.div
            key="payments"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white border border-[#EADFC9]/50 rounded-2xl p-6 shadow-sm space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EADFC9]/20 pb-4">
              <div>
                <h3 className="font-serif text-xl text-[#1C1A17] flex items-center gap-2">
                  <BarChart2 className="h-5 w-5 text-[#D4AF37]" />
                  Financial Accounting Ledger
                </h3>
                <p className="font-sans text-xs text-neutral-500">Review PCI-compliant double entry logs and cash settlements.</p>
              </div>

              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="rounded-xl border border-[#EADFC9] bg-white px-3 py-1.5 font-sans text-xs focus:outline-none"
              >
                <option value="all">All Methods</option>
                <option value="card">Cards Gateway Only</option>
                <option value="cash">Cash Settle Only</option>
              </select>
            </div>

            {/* PAYMENTS TABLE */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#FAF6F0]/70 border-b border-[#EADFC9]/25 text-[#1C1A17]/60 font-sans uppercase tracking-widest text-[9px] font-bold">
                    <th className="p-3.5">Settlement ID</th>
                    <th className="p-3.5">Customer / Contact</th>
                    <th className="p-3.5">Channel</th>
                    <th className="p-3.5">Time Frame</th>
                    <th className="p-3.5">Receipt State</th>
                    <th className="p-3.5">Sum Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100 font-sans text-neutral-700">
                  {bookings
                    .filter(b => {
                      if (paymentFilter === 'card') return b.paymentMethod === 'card';
                      if (paymentFilter === 'cash') return b.paymentMethod === 'cash';
                      return true;
                    })
                    .map((booking) => (
                      <tr key={booking.id} className="hover:bg-neutral-50/50">
                        <td className="p-3.5 font-mono text-[10px] text-neutral-500">MDB-{booking.id.slice(0, 8).toUpperCase()}</td>
                        <td className="p-3.5">
                          <p className="font-bold text-[#1C1A17]">{booking.customerName}</p>
                          <p className="text-[10px] text-neutral-400">{booking.customerPhone}</p>
                        </td>
                        <td className="p-3.5 capitalize font-bold text-[#1C1A17]">
                          {booking.paymentMethod === 'card' ? '💳 Secure Card' : '💵 Cash Settle'}
                        </td>
                        <td className="p-3.5 text-neutral-500">{booking.date}</td>
                        <td className="p-3.5">
                          <span className={`inline-block rounded px-2 py-0.5 text-[9px] font-bold tracking-wider ${
                            (booking.settlementStatus === 'Paid Settle' || booking.paymentStatus === 'Paid' || booking.paymentStatus === 'paid_full')
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                              : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}>
                            {booking.settlementStatus 
                              ? booking.settlementStatus 
                              : (booking.paymentStatus === 'Paid' || booking.paymentStatus === 'paid_full') 
                                ? (booking.paymentMethod === 'cash' ? 'Paid Settle' : 'Cleared ✓') 
                                : 'Due at Salon'}
                          </span>
                        </td>
                        <td className="p-3.5 font-serif font-bold text-sm text-[#1C1A17]">R{booking.totalAmount}.00</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}

        {/* VIEW 6: SEND BULK ANNOUNCEMENTS / PUSH NOTIFICATIONS */}
        {adminTab === 'broadcast' && (
          <motion.div
            key="broadcast"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="bg-white border border-[#EADFC9]/50 rounded-2xl p-6 sm:p-8 shadow-sm max-w-xl mx-auto space-y-6"
          >
            <div className="text-center space-y-1.5">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF6F0] text-[#D4AF37]">
                <Send className="h-5 w-5 animate-pulse" />
              </div>
              <h3 className="font-serif text-xl text-[#1C1A17]">Salon Broadcast Center</h3>
              <p className="font-sans text-xs text-neutral-500">Dispatch interactive broadcast notifications to all current mobile application clients instantly.</p>
            </div>

            <form onSubmit={handleSendBroadcast} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Announcement Heading</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Highlight Special - 20% Off"
                  value={broadcastTitle}
                  onChange={(e) => setBroadcastTitle(e.target.value)}
                  className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 px-4 py-2.5 font-sans text-xs focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Message Body</label>
                <textarea
                  required
                  rows={4}
                  placeholder="e.g. Settle back and pamper yourself. Meet with Lerato or Sipho today and claim 20% off all styling and color treatments before 5:00 PM!"
                  value={broadcastMsg}
                  onChange={(e) => setBroadcastMsg(e.target.value)}
                  className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 px-4 py-2.5 font-sans text-xs focus:outline-none focus:border-[#D4AF37] leading-relaxed"
                />
              </div>

              <button
                type="submit"
                disabled={isBroadcasting}
                className="w-full rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] text-white py-3 font-sans text-xs uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 shadow-sm disabled:opacity-50 cursor-pointer"
              >
                <Send className="h-4 w-4 text-[#D4AF37]" />
                {isBroadcasting ? 'Broadcasting Ledger Alerts...' : 'Dispatch Broadcast To All Clients'}
              </button>
            </form>
          </motion.div>
        )}

      </AnimatePresence>

      {/* MODAL: RESCHEDULE PROMPT */}
      <AnimatePresence>
        {reschedulingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-[#EADFC9] rounded-2xl max-w-md w-full p-6 space-y-6 shadow-2xl"
            >
              <div className="space-y-1.5">
                <h3 className="font-serif text-xl text-[#1C1A17]">Reschedule Client Session</h3>
                <p className="font-sans text-xs text-neutral-500">
                  Adjusting reservation date & slot for client <strong>{reschedulingBooking.customerName}</strong>.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-neutral-500">New Date</label>
                  <input
                    type="date"
                    required
                    value={newReschedDate}
                    onChange={(e) => setNewReschedDate(e.target.value)}
                    className="w-full rounded-lg border border-[#EADFC9] px-3 py-2 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-neutral-500">New Time Slot</label>
                  <select
                    value={newReschedTime}
                    onChange={(e) => setNewReschedTime(e.target.value)}
                    className="w-full rounded-lg border border-[#EADFC9] px-3 py-2 text-xs font-mono"
                  >
                    <option value="09:00 AM">09:00 AM</option>
                    <option value="10:00 AM">10:00 AM</option>
                    <option value="11:00 AM">11:00 AM</option>
                    <option value="12:00 PM">12:00 PM</option>
                    <option value="01:00 PM">01:00 PM</option>
                    <option value="02:00 PM">02:00 PM</option>
                    <option value="03:00 PM">03:00 PM</option>
                    <option value="04:00 PM">04:00 PM</option>
                    <option value="05:00 PM">05:00 PM</option>
                    <option value="06:00 PM">06:00 PM</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setReschedulingBooking(null)}
                  className="flex-1 rounded-full border border-[#EADFC9] py-2.5 font-sans text-xs uppercase tracking-widest text-[#1C1A17]/70"
                >
                  Discard
                </button>
                <button
                  onClick={handleSaveReschedule}
                  className="flex-1 rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] text-white py-2.5 font-sans text-xs uppercase tracking-widest font-bold transition-all"
                >
                  Commit Reschedule
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL: ADD/EDIT SERVICE */}
      <AnimatePresence>
        {isServiceModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white border border-[#EADFC9] rounded-2xl max-w-md w-full p-6 space-y-5 shadow-2xl"
            >
              <h3 className="font-serif text-xl text-[#1C1A17]">
                {serviceEditing ? 'Modify Service Pricing & Info' : 'Inventory New Beauty Service'}
              </h3>

              <form onSubmit={handleSaveService} className="space-y-4 text-xs font-sans">
                <div className="space-y-1">
                  <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-neutral-500">Service Name</label>
                  <input
                    type="text"
                    required
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    className="w-full rounded-lg border border-[#EADFC9] px-3 py-2 text-xs"
                    placeholder="e.g. Keratin Thermal Smoothing"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-neutral-500">Price (R)</label>
                    <input
                      type="number"
                      required
                      value={servicePrice}
                      onChange={(e) => setServicePrice(Number(e.target.value))}
                      className="w-full rounded-lg border border-[#EADFC9] px-3 py-2 text-xs"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-neutral-500">Duration (Minutes)</label>
                    <input
                      type="number"
                      required
                      value={serviceDuration}
                      onChange={(e) => setServiceDuration(Number(e.target.value))}
                      className="w-full rounded-lg border border-[#EADFC9] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-neutral-500">Category</label>
                  <select
                    value={serviceCategory}
                    onChange={(e) => setServiceCategory(e.target.value)}
                    className="w-full rounded-lg border border-[#EADFC9] bg-white px-3 py-2 text-xs"
                  >
                    <option value="Color">Color & Highlights</option>
                    <option value="Styling">Styling & Blowout</option>
                    <option value="Therapy">Scalp & Therapy Rituals</option>
                    <option value="Barbering">Barbering & Grooming</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-neutral-500">Description</label>
                  <textarea
                    required
                    rows={3}
                    value={serviceDesc}
                    onChange={(e) => setServiceDesc(e.target.value)}
                    className="w-full rounded-lg border border-[#EADFC9] px-3 py-2 text-xs focus:outline-none"
                    placeholder="Provide a detailed, elegant overview of what the client experiences..."
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsServiceModalOpen(false)}
                    className="flex-1 rounded-full border border-[#EADFC9] py-2.5 font-sans text-xs uppercase tracking-widest text-[#1C1A17]/70"
                  >
                    Discard
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] text-white py-2.5 font-sans text-xs uppercase tracking-widest font-bold transition-all"
                  >
                    Save Service
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
