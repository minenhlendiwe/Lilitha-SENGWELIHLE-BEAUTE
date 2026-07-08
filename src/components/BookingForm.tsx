import { useState, useEffect } from 'react';
import { services as staticServices, createBooking } from '../firebase';
import { Service, Stylist, Booking } from '../types';
import PaymentCheckout from './PaymentCheckout';
import { 
  Scissors, Calendar, Clock, User, Phone, Mail, 
  ChevronRight, CheckCircle2, Sparkles, AlertTriangle,
  Star, ChevronDown, ChevronUp, Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BookingFormProps {
  stylists: Stylist[];
  initialSelectedStylistId: string | null;
  onBookingSuccess: (bookingId: string) => void;
  currentUser?: { name: string; email: string; phone: string } | null;
  services?: Service[];
}

const portfoliosByStylist: Record<string, { image: string; title: string; category: string }[]> = {
  st1: [
    {
      image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=500&auto=format&fit=crop&q=80',
      title: 'Seamless Caramel Color Melt',
      category: 'Balayage'
    },
    {
      image: 'https://images.unsplash.com/photo-1492106087820-71f1a00d2b11?w=500&auto=format&fit=crop&q=80',
      title: 'Sun-Kissed Platinum Dimensional Blonde',
      category: 'Highlights'
    },
    {
      image: 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?w=500&auto=format&fit=crop&q=80',
      title: 'Couture Copper Transformation',
      category: 'Full Tint'
    }
  ],
  st2: [
    {
      image: 'https://images.unsplash.com/photo-1605497746444-ac9da58d440f?w=500&auto=format&fit=crop&q=80',
      title: 'Parisian Bob & Soft Curtain Fringe',
      category: 'Precision Cut'
    },
    {
      image: 'https://images.unsplash.com/photo-1595959183075-c1d102717ded?w=500&auto=format&fit=crop&q=80',
      title: 'Signature 90s Volume Layer Blowout',
      category: 'Blow Dry'
    },
    {
      image: 'https://images.unsplash.com/photo-1620331311520-246422fd82f9?w=500&auto=format&fit=crop&q=80',
      title: 'Asymmetric Modern Pixie Cut',
      category: 'Sculptural Cut'
    }
  ],
  st3: [
    {
      image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&auto=format&fit=crop&q=80',
      title: 'Romantic Crown Braid & Loose Tendrils',
      category: 'Bridal Updo'
    },
    {
      image: 'https://images.unsplash.com/photo-1595959183075-c1d102717ded?w=500&auto=format&fit=crop&q=80',
      title: 'Polished Editorial Glam Waves',
      category: 'Red Carpet'
    },
    {
      image: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=500&auto=format&fit=crop&q=80',
      title: 'Minimalist Sleek High Ponytail',
      category: 'Occasion'
    }
  ],
  st4: [
    {
      image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&auto=format&fit=crop&q=80',
      title: 'Razor-Edge Drop Fade with Contour lines',
      category: 'Skin Fade'
    },
    {
      image: 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=500&auto=format&fit=crop&q=80',
      title: 'Organic Tea-Tree Hot Towel Beard Sculpt',
      category: 'Beard Trim'
    },
    {
      image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=500&auto=format&fit=crop&q=80',
      title: 'High-Top Curly Textured Fade',
      category: 'Texture Design'
    }
  ]
};

export default function BookingForm({ stylists, initialSelectedStylistId, onBookingSuccess, currentUser, services }: BookingFormProps) {
  const displayedServices = services || staticServices;
  // Step navigation: 'service' | 'stylist' | 'datetime' | 'contact' | 'checkout' | 'success'
  const [step, setStep] = useState<'service' | 'stylist' | 'datetime' | 'contact' | 'checkout'>('service');

  // Selected Booking Details
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedStylist, setSelectedStylist] = useState<Stylist | null>(
    initialSelectedStylistId ? stylists.find(s => s.id === initialSelectedStylistId) || null : null
  );

  // Stylist drawer expansion state
  const [expandedStylistId, setExpandedStylistId] = useState<string | null>(null);

  // Sync preselected stylist if props change
  useEffect(() => {
    if (initialSelectedStylistId) {
      const found = stylists.find(s => s.id === initialSelectedStylistId);
      if (found) {
        setSelectedStylist(found);
        if (found.availableSlots.length > 0) {
          setSelectedTime(found.availableSlots[0]);
        }
      }
    }
  }, [initialSelectedStylistId, stylists]);

  // Helper matching reason
  const getMatchReason = (stylist: Stylist, serviceCategory?: string): string | null => {
    if (!serviceCategory) return null;
    const cat = serviceCategory.toLowerCase();
    if (cat === 'color' && stylist.id === 'st1') {
      return '✨ Recommended Color Master';
    }
    if (cat === 'styling' && (stylist.id === 'st2' || stylist.id === 'st3')) {
      return '✨ Recommended Style Specialist';
    }
    if (cat === 'therapy' && stylist.id === 'st1') {
      return '✨ Recommended Care Artisan';
    }
    if (cat === 'barbering' && stylist.id === 'st4') {
      return '✨ Recommended Barber Match';
    }
    return null;
  };
  
  // Date selection (Simulated calendar - next 5 days)
  const getNextDays = () => {
    const days = [];
    const options: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };
    for (let i = 0; i < 5; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      days.push({
        rawDate: d.toISOString().split('T')[0],
        formatted: d.toLocaleDateString('en-US', options)
      });
    }
    return days;
  };
  const daysList = getNextDays();
  const [selectedDate, setSelectedDate] = useState<string>(daysList[0].rawDate);
  const [selectedTime, setSelectedTime] = useState<string>('');

  // User details
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  useEffect(() => {
    if (currentUser) {
      setCustomerName(currentUser.name || '');
      setCustomerEmail(currentUser.email || '');
      setCustomerPhone(currentUser.phone || '');
    }
  }, [currentUser]);

  // Settle booking creation
  const handleCheckoutComplete = async (paymentDetails: {
    paymentMethod: 'cash' | 'card';
    paymentTiming: 'now' | 'later';
    paymentStatus: 'unpaid' | 'paid_full';
  }) => {
    if (!selectedService || !selectedStylist) return;

    try {
      const rawBooking: Omit<Booking, 'id' | 'createdAt'> = {
        customerName,
        customerEmail,
        customerPhone,
        serviceId: selectedService.id,
        serviceName: selectedService.name,
        stylistId: selectedStylist.id,
        stylistName: selectedStylist.name,
        date: selectedDate,
        timeSlot: selectedTime,
        status: 'confirmed',
        attendanceStatus: 'unconfirmed',
        paymentMethod: paymentDetails.paymentMethod,
        paymentTiming: paymentDetails.paymentTiming,
        paymentStatus: paymentDetails.paymentStatus,
        totalAmount: selectedService.price
      };

      const bookingId = await createBooking(rawBooking);
      onBookingSuccess(bookingId);
    } catch (err) {
      console.error('Error creating booking:', err);
    }
  };

  return (
    <div className="py-6 max-w-4xl mx-auto">
      
      {/* Steps Visual Tracker */}
      {step !== 'checkout' && (
        <div className="flex items-center justify-between max-w-lg mx-auto mb-10 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: 'service', label: 'Service' },
            { id: 'stylist', label: 'Stylist' },
            { id: 'datetime', label: 'Time' },
            { id: 'contact', label: 'Details' }
          ].map((item, index, arr) => {
            const steps = ['service', 'stylist', 'datetime', 'contact', 'checkout'];
            const currentIndex = steps.indexOf(step);
            const itemIndex = steps.indexOf(item.id);
            const isCompleted = itemIndex < currentIndex;
            const isCurrent = itemIndex === currentIndex;

            return (
              <div key={item.id} className="flex items-center gap-2">
                <button
                  disabled={itemIndex > currentIndex}
                  onClick={() => setStep(item.id as any)}
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-sans font-bold transition-all ${
                    isCompleted 
                      ? 'bg-[#1C1A17] text-white' 
                      : isCurrent 
                        ? 'bg-[#D4AF37] text-white ring-4 ring-[#D4AF37]/15' 
                        : 'bg-white border border-[#EADFC9] text-[#1C1A17]/40'
                  }`}
                >
                  {isCompleted ? '✓' : index + 1}
                </button>
                <span className={`text-[10px] uppercase tracking-wider font-sans font-bold whitespace-nowrap ${
                  isCurrent ? 'text-[#D4AF37]' : isCompleted ? 'text-[#1C1A17]' : 'text-[#1C1A17]/40'
                }`}>
                  {item.label}
                </span>
                {index < arr.length - 1 && (
                  <ChevronRight className="h-3 w-3 text-[#1C1A17]/20 mx-1 shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait">
        
        {/* STEP 1: SERVICE CHOICE */}
        {step === 'service' && (
          <motion.div
            key="service-step"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="text-center space-y-1">
              <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">Step One</span>
              <h3 className="font-serif text-2xl text-[#1C1A17]">Select a Luxury Ritual</h3>
              <p className="font-sans text-xs text-[#1C1A17]/60">Select from our signature hair treatments & bespoke aesthetics.</p>
            </div>

            <div className="grid grid-cols-1 gap-4 max-w-2xl mx-auto">
              {displayedServices.map((service) => {
                const isSelected = selectedService?.id === service.id;
                return (
                  <button
                    key={service.id}
                    onClick={() => {
                      setSelectedService(service);
                      setStep('stylist');
                    }}
                    className={`flex items-start text-left p-5 rounded-xl border bg-white transition-all duration-300 group ${
                      isSelected 
                        ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/50' 
                        : 'border-[#EADFC9]/50 hover:border-[#D4AF37]/50'
                    }`}
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between items-start gap-4">
                        <span className="font-sans text-[9px] uppercase tracking-widest font-semibold px-2 py-0.5 bg-[#FAF6F0] text-[#D4AF37] rounded border border-[#EADFC9]/20">
                          {service.category}
                        </span>
                        <span className="font-serif text-base font-semibold text-[#1C1A17]">R{service.price}</span>
                      </div>
                      <div>
                        <h4 className="font-serif text-lg text-[#1C1A17] group-hover:text-[#D4AF37] transition-colors">{service.name}</h4>
                        <p className="font-sans text-xs text-[#1C1A17]/65 mt-1 leading-relaxed">{service.description}</p>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] font-sans text-[#1C1A17]/50 pt-1">
                        <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                        <span>Duration: {service.duration} Minutes</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* STEP 2: STYLIST CHOICE */}
        {step === 'stylist' && (
          <motion.div
            key="stylist-step"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="text-center space-y-1">
              <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">Step Two</span>
              <h3 className="font-serif text-2xl text-[#1C1A17]">Choose Your Stylist</h3>
              <p className="font-sans text-xs text-[#1C1A17]/60">Select an artist matching your requirements. Real-time availability indicator displayed below.</p>
            </div>

            {/* Selected Service Detail Summary */}
            {selectedService && (
              <div className="max-w-2xl mx-auto rounded-xl border border-[#EADFC9]/30 bg-[#FAF6F0] p-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-[#1C1A17] text-[#D4AF37] flex items-center justify-center">
                    <Scissors className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="font-sans text-[9px] uppercase tracking-widest text-[#D4AF37] font-semibold">{selectedService.category}</span>
                    <h4 className="font-serif text-sm font-semibold text-[#1C1A17]">{selectedService.name}</h4>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-serif text-sm font-bold text-[#1C1A17]">R{selectedService.price}</p>
                  <button 
                    type="button"
                    onClick={() => setStep('service')}
                    className="text-[10px] uppercase tracking-wider font-sans font-bold text-[#D4AF37] hover:underline cursor-pointer"
                  >
                    Change Service
                  </button>
                </div>
              </div>
            )}

            {/* Stylists Selection Grid */}
            <div className="flex flex-col gap-4 max-w-2xl mx-auto">
              {stylists.map((stylist) => {
                const isSelected = selectedStylist?.id === stylist.id;
                const isExpanded = expandedStylistId === stylist.id;
                const matchReason = getMatchReason(stylist, selectedService?.category);
                const portfolioItems = portfoliosByStylist[stylist.id] || [];

                return (
                  <div
                    key={stylist.id}
                    className={`rounded-2xl border transition-all duration-300 bg-white overflow-hidden shadow-sm ${
                      isSelected 
                        ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]' 
                        : 'border-[#EADFC9]/50 hover:border-[#D4AF37]/35'
                    }`}
                  >
                    <div className="p-5 flex flex-col sm:flex-row gap-5 items-start">
                      
                      {/* Stylist Avatar with availability pill */}
                      <div className="relative h-20 w-20 shrink-0 mx-auto sm:mx-0">
                        <img
                          src={stylist.image}
                          alt={stylist.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover rounded-xl border border-[#EADFC9]/20"
                        />
                        <span className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-white ${
                          stylist.isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'
                        }`} />
                      </div>

                      {/* Stylist Details */}
                      <div className="flex-1 min-w-0 space-y-1.5 text-center sm:text-left w-full">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                          <div>
                            <div className="flex items-center justify-center sm:justify-start gap-2">
                              <h4 className="font-serif text-lg text-[#1C1A17] font-semibold">{stylist.name}</h4>
                              <div className="flex items-center gap-0.5 text-[#D4AF37]">
                                <Star className="h-3.5 w-3.5 fill-current" />
                                <span className="font-sans text-xs font-bold">{stylist.rating.toFixed(1)}</span>
                              </div>
                            </div>
                            <p className="font-sans text-[10px] uppercase tracking-widest text-[#D4AF37] font-semibold">{stylist.role}</p>
                          </div>

                          {/* Matching specialty tag */}
                          {matchReason && (
                            <span className="self-center sm:self-auto inline-flex items-center gap-1 rounded-full bg-[#FAF6F0] px-2.5 py-0.5 text-[9px] font-sans text-[#D4AF37] border border-[#D4AF37]/25 font-bold tracking-wider uppercase animate-pulse">
                              {matchReason}
                            </span>
                          )}
                        </div>

                        <p className="font-sans text-xs text-[#1C1A17]/70 leading-relaxed">{stylist.bio}</p>

                        <div className="flex flex-wrap gap-1 justify-center sm:justify-start pt-1">
                          {stylist.specialties.map((spec) => (
                            <span key={spec} className="rounded bg-[#FAF6F0] border border-[#EADFC9]/30 px-2 py-0.5 font-sans text-[9px] text-[#1C1A17]/75">
                              {spec}
                            </span>
                          ))}
                        </div>

                        {/* Selection & Portfolio Toggles */}
                        <div className="flex items-center justify-between gap-4 pt-3 border-t border-dashed border-[#EADFC9]/20">
                          <button
                            type="button"
                            onClick={() => setExpandedStylistId(isExpanded ? null : stylist.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-sans text-[#1C1A17]/60 hover:text-[#1C1A17] font-bold uppercase tracking-widest cursor-pointer"
                          >
                            {isExpanded ? (
                              <>
                                Hide Works <ChevronUp className="h-3.5 w-3.5" />
                              </>
                            ) : (
                              <>
                                View Works <ChevronDown className="h-3.5 w-3.5" />
                              </>
                            )}
                          </button>

                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-sans uppercase tracking-widest font-bold ${
                              stylist.isAvailable ? 'text-emerald-700' : 'text-red-700'
                            }`}>
                              {stylist.isAvailable ? 'Live Available Today' : 'Busy / Away'}
                            </span>
                            
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedStylist(stylist);
                                if (stylist.availableSlots.length > 0) {
                                  setSelectedTime(stylist.availableSlots[0]);
                                }
                              }}
                              className={`rounded-full px-4 py-1.5 font-sans text-[11px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 shadow-sm cursor-pointer ${
                                isSelected
                                  ? 'bg-[#1C1A17] text-white border border-[#1C1A17]'
                                  : 'bg-white border border-[#EADFC9] text-[#1C1A17]/80 hover:border-[#D4AF37]'
                              }`}
                            >
                              {isSelected ? (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5 text-[#D4AF37]" />
                                  Selected
                                </>
                              ) : (
                                'Select Artist'
                              )}
                            </button>
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Expandable portfolio works */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="border-t border-[#EADFC9]/30 bg-[#FAF6F0]/40 p-4 sm:p-5"
                        >
                          <p className="font-serif italic text-xs text-[#1C1A17]/70 mb-3 flex items-center gap-1.5">
                            <Award className="h-4 w-4 text-[#D4AF37]" />
                            Signature Creations Portfolio ({stylist.name})
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {portfolioItems.map((item, index) => (
                              <div
                                key={index}
                                className="group/work relative overflow-hidden rounded-xl border border-[#EADFC9]/20 bg-white shadow-sm"
                              >
                                <div className="h-32 w-full overflow-hidden">
                                  <img
                                    src={item.image}
                                    alt={item.title}
                                    referrerPolicy="no-referrer"
                                    className="h-full w-full object-cover transition-transform duration-300 group-hover/work:scale-105"
                                  />
                                </div>
                                <div className="p-2 space-y-0.5">
                                  <span className="font-sans text-[8px] uppercase tracking-widest text-[#D4AF37] font-semibold">
                                    {item.category}
                                  </span>
                                  <h5 className="font-sans text-[10px] text-[#1C1A17] font-medium line-clamp-1">
                                    {item.title}
                                  </h5>
                                </div>
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                  </div>
                );
              })}
            </div>

            {/* Navigation Buttons for Step Two */}
            <div className="flex justify-between items-center max-w-2xl mx-auto pt-4 border-t border-[#EADFC9]/30">
              <button
                type="button"
                onClick={() => setStep('service')}
                className="text-xs text-[#1C1A17]/60 hover:text-[#1C1A17] font-sans uppercase tracking-widest hover:underline cursor-pointer"
              >
                Go back to services
              </button>

              <button
                type="button"
                disabled={!selectedStylist}
                onClick={() => setStep('datetime')}
                className="rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] px-6 py-2.5 text-white font-sans text-xs uppercase tracking-widest disabled:opacity-30 disabled:hover:bg-[#1C1A17] transition-all flex items-center gap-1 shadow-md cursor-pointer"
              >
                Continue to Time
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 3: DATE & TIME SLOT SELECT */}
        {step === 'datetime' && (
          <motion.div
            key="datetime-step"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="text-center space-y-1">
              <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">Step Three</span>
              <h3 className="font-serif text-2xl text-[#1C1A17]">Reserve Date & Time</h3>
              <p className="font-sans text-xs text-[#1C1A17]/60">Select an upcoming slot with <strong>{selectedStylist?.name}</strong>.</p>
            </div>

            <div className="bg-white border border-[#EADFC9]/50 rounded-2xl p-6 max-w-2xl mx-auto space-y-6">
              
              {/* REAL-TIME NOT AVAILABLE NOTICE */}
              {selectedStylist && !selectedStylist.isAvailable && (
                <div className="rounded-xl bg-[#FFF2F2] border border-[#8C2A2A]/20 p-4 flex gap-3 text-[#8C2A2A]">
                  <AlertTriangle className="h-5 w-5 shrink-0" />
                  <div className="space-y-1">
                    <h5 className="font-sans text-xs font-bold uppercase tracking-wider">Stylist Currently Busy / Away</h5>
                    <p className="font-sans text-xs leading-relaxed opacity-90">
                      {selectedStylist.name} is currently flagged as Busy in our database. You can still schedule an appointment, or use the Sandbox Controls at the bottom of the screen to toggle {(selectedStylist.id === 'st2' || selectedStylist.id === 'st4') ? 'his' : 'her'} status back to "Available" for instant live simulation.
                    </p>
                  </div>
                </div>
              )}

              {/* Day Picker */}
              <div className="space-y-2">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">1. Select Appointment Date</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {daysList.map((day) => {
                    const isSelected = selectedDate === day.rawDate;
                    return (
                      <button
                        key={day.rawDate}
                        onClick={() => setSelectedDate(day.rawDate)}
                        className={`flex flex-col items-center justify-center p-3 rounded-xl border font-sans text-xs transition-all ${
                          isSelected 
                            ? 'bg-[#1C1A17] text-white border-[#1C1A17]' 
                            : 'bg-[#FAF6F0] border-[#EADFC9]/50 text-[#1C1A17] hover:border-[#D4AF37]/50'
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5 mb-1 opacity-70" />
                        <span className="font-bold">{day.formatted.split(',')[1]}</span>
                        <span className="text-[10px] opacity-60 uppercase">{day.formatted.split(',')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Time Slots */}
              <div className="space-y-2">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">
                  2. Available Slots for {selectedStylist?.name}
                </label>
                
                {selectedStylist && selectedStylist.availableSlots.length > 0 ? (
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {selectedStylist.availableSlots.map((slot) => {
                      const isSelected = selectedTime === slot;
                      return (
                        <button
                          key={slot}
                          onClick={() => setSelectedTime(slot)}
                          className={`flex items-center justify-center p-2.5 rounded-lg border font-mono text-xs transition-all ${
                            isSelected 
                              ? 'bg-[#D4AF37] text-white border-[#D4AF37] font-medium' 
                              : 'bg-white border-[#EADFC9]/50 text-[#1C1A17]/80 hover:border-[#D4AF37]/40'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-[#1C1A17]/50 italic text-center py-4">No slots available for this date.</p>
                )}
              </div>

            </div>

            <div className="flex justify-between max-w-2xl mx-auto pt-2">
              <button
                onClick={() => setStep('stylist')}
                className="text-xs text-[#1C1A17]/65 hover:text-[#1C1A17] font-sans uppercase tracking-widest hover:underline"
              >
                Back to Stylists
              </button>
              <button
                disabled={!selectedTime}
                onClick={() => setStep('contact')}
                className="rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] px-6 py-2 text-white font-sans text-xs uppercase tracking-widest disabled:opacity-40 transition-all flex items-center gap-1"
              >
                Continue
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* STEP 4: CUSTOMER CONTACT DETAILS */}
        {step === 'contact' && (
          <motion.div
            key="contact-step"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-6"
          >
            <div className="text-center space-y-1">
              <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">Step Four</span>
              <h3 className="font-serif text-2xl text-[#1C1A17]">Your Information</h3>
              <p className="font-sans text-xs text-[#1C1A17]/60">We need these details to confirm your real-time notification reminders.</p>
            </div>

            <form 
              onSubmit={(e) => {
                e.preventDefault();
                setStep('checkout');
              }}
              className="bg-white border border-[#EADFC9]/50 rounded-2xl p-6 sm:p-8 max-w-xl mx-auto space-y-4 shadow-sm"
            >
              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Minenhle Ndiwe"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-[#1C1A17]/40" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    placeholder="minenhle.ndiwe@gmail.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <Mail className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-[#1C1A17]/40" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Phone Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="+27 71 234 5678"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <Phone className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-[#1C1A17]/40" />
                </div>
              </div>

              <div className="pt-4 flex gap-4">
                <button
                  type="button"
                  onClick={() => setStep('datetime')}
                  className="flex-1 rounded-full border border-[#EADFC9] px-6 py-2.5 text-xs font-sans uppercase tracking-widest text-[#1C1A17]/70 hover:bg-neutral-50"
                >
                  Back to Time
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-1 rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] px-6 py-2.5 text-white font-sans text-xs uppercase tracking-widest transition-all"
                >
                  Proceed to Checkout
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* STEP 5: INTEGRATED SECURE PAYMENT GATEWAY */}
        {step === 'checkout' && selectedService && selectedStylist && (
          <motion.div
            key="checkout-step"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="space-y-4"
          >
            <PaymentCheckout
              amount={selectedService.price}
              customerName={customerName}
              customerPhone={customerPhone}
              serviceName={selectedService.name}
              stylistName={selectedStylist.name}
              date={selectedDate}
              timeSlot={selectedTime}
              onPaymentComplete={handleCheckoutComplete}
              onCancel={() => setStep('contact')}
            />
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}
