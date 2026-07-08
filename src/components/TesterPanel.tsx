import { useState } from 'react';
import { Stylist, Booking } from '../types';
import { updateStylistStatus, sendInteractiveReminder } from '../firebase';
import { Play, Sparkles, UserCheck, RefreshCw, AlertCircle, ToggleLeft, ToggleRight, Laptop } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TesterPanelProps {
  stylists: Stylist[];
  bookings: Booking[];
  onSimulateReminder: (booking: Booking) => void;
}

export default function TesterPanel({ stylists, bookings, onSimulateReminder }: TesterPanelProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Trigger a simulated notification for the latest booking
  const handleTriggerLatestReminder = async () => {
    if (bookings.length === 0) return;
    setIsSending(true);
    const latestBooking = bookings[0]; // most recent
    try {
      await sendInteractiveReminder(latestBooking);
      onSimulateReminder(latestBooking);
    } catch (err) {
      console.error('Error triggering simulated reminder:', err);
    } finally {
      setIsSending(false);
    }
  };

  // Trigger a generic mock reminder if no bookings exist
  const handleTriggerMockReminder = async () => {
    setIsSending(true);
    const mockBooking: Booking = {
      id: 'mock_b1',
      customerName: 'Guest Sim',
      customerEmail: 'guest@sim.com',
      customerPhone: '+27 82 555 1234',
      serviceId: 's1',
      serviceName: 'Balayage & Couture Color',
      stylistId: 'st1',
      stylistName: 'Lerato Dlamini',
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      timeSlot: '01:00 PM',
      status: 'confirmed',
      attendanceStatus: 'unconfirmed',
      paymentMethod: 'card',
      paymentTiming: 'now',
      paymentStatus: 'paid_full',
      totalAmount: 180,
      createdAt: Date.now()
    };
    try {
      await sendInteractiveReminder(mockBooking);
      onSimulateReminder(mockBooking);
    } catch (err) {
      console.error('Error sending mock reminder:', err);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-40">
      <AnimatePresence>
        {!isOpen ? (
          <motion.button
            layoutId="sandboxPanel"
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2 rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] px-4 py-2.5 text-[11px] font-sans font-bold uppercase tracking-widest text-white shadow-xl transition-colors border border-[#D4AF37]/40"
          >
            <Laptop className="h-4 w-4 text-[#D4AF37]" />
            Sandbox Simulator Controls
          </motion.button>
        ) : (
          <motion.div
            layoutId="sandboxPanel"
            className="w-80 sm:w-96 rounded-2xl bg-[#1C1A17] border border-[#D4AF37]/40 text-[#FAF6F0] p-5 shadow-2xl space-y-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-[#D4AF37]" />
                <h4 className="font-serif text-sm tracking-wider uppercase">Real-Time Sandbox Board</h4>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-xs text-white/50 hover:text-white uppercase tracking-widest"
              >
                Hide
              </button>
            </div>

            {/* Feature 1: Real-Time availability toggles */}
            <div className="space-y-2">
              <p className="font-sans text-[10px] uppercase tracking-widest text-[#D4AF37] font-semibold">1. Toggle Live Availability (Real-Time)</p>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {stylists.map((stylist) => (
                  <div key={stylist.id} className="flex items-center justify-between text-xs bg-white/5 p-2 rounded-lg border border-white/5">
                    <div className="flex items-center gap-2">
                      <img 
                        src={stylist.image} 
                        alt="" 
                        referrerPolicy="no-referrer"
                        className="h-6 w-6 rounded-full object-cover" 
                      />
                      <span className="font-sans font-medium">{stylist.name.split(' ')[0]}</span>
                    </div>

                    <button
                      onClick={() => updateStylistStatus(stylist.id, !stylist.isAvailable)}
                      className="flex items-center gap-1.5 focus:outline-none"
                    >
                      <span className={`text-[9px] font-mono tracking-widest uppercase ${stylist.isAvailable ? 'text-emerald-400' : 'text-red-400'}`}>
                        {stylist.isAvailable ? 'Available' : 'Busy'}
                      </span>
                      {stylist.isAvailable ? (
                        <ToggleRight className="h-6 w-6 text-emerald-400" />
                      ) : (
                        <ToggleLeft className="h-6 w-6 text-red-400" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Feature 2: Push Reminders trigger */}
            <div className="space-y-2 pt-1 border-t border-white/5">
              <p className="font-sans text-[10px] uppercase tracking-widest text-[#D4AF37] font-semibold">2. Dispatch Interactive Push Reminder</p>
              
              {bookings.length > 0 ? (
                <div className="space-y-2">
                  <p className="font-sans text-[10px] text-white/60 leading-normal">
                    Trigger a push notification for your active appointment (<strong>{bookings[0].serviceName}</strong>).
                  </p>
                  <button
                    disabled={isSending}
                    onClick={handleTriggerLatestReminder}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-[#FAF6F0] hover:bg-[#D4AF37] text-[#1C1A17] hover:text-white font-sans text-xs py-2 font-bold uppercase tracking-widest transition-all disabled:opacity-50"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isSending ? 'animate-spin' : ''}`} />
                    Push Active Booking Reminder
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-start gap-1.5 text-[10px] text-amber-300 bg-amber-500/10 p-2 rounded-lg border border-amber-500/20 leading-normal">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>No customer bookings created yet in this session. Trigger a simulated mock booking reminder below to test notifications.</span>
                  </div>
                  <button
                    disabled={isSending}
                    onClick={handleTriggerMockReminder}
                    className="w-full flex items-center justify-center gap-1.5 rounded-lg bg-white/10 hover:bg-[#D4AF37] text-white font-sans text-xs py-2 font-bold uppercase tracking-widest transition-all disabled:opacity-50 border border-white/10"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Push Simulated Guest Reminder
                  </button>
                </div>
              )}
            </div>

            {/* Explanation footer */}
            <p className="font-sans text-[9px] text-white/40 text-center leading-normal">
              Changes instantly synchronize to Firebase Firestore, showing live responsive updates across the interface in real-time.
            </p>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
