import { RealTimeReminder } from '../types';
import { respondToReminder } from '../firebase';
import { Bell, Check, X, Calendar, Clock, User, Scissors, BellRing, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function getOneHourEarlyTime(timeSlot: string): string {
  try {
    const match = timeSlot.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (!match) return timeSlot;
    let hours = parseInt(match[1]);
    const minutes = match[2];
    let ampm = match[3].toUpperCase();

    if (ampm === 'PM' && hours !== 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;

    hours = (hours - 1 + 24) % 24;

    ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    if (hours === 0) hours = 12;

    const formattedHours = hours.toString().padStart(2, '0');
    return `${formattedHours}:${minutes} ${ampm}`;
  } catch (e) {
    return timeSlot;
  }
}

interface NotificationCenterProps {
  reminders: RealTimeReminder[];
  isOpen: boolean;
  onClose: () => void;
  onClear: () => void;
}

export default function NotificationCenter({ reminders, isOpen, onClose, onClear }: NotificationCenterProps) {
  
  const handleResponse = async (reminderId: string, response: 'yes' | 'no', bookingId: string) => {
    try {
      await respondToReminder(reminderId, response, bookingId);
    } catch (error) {
      console.error('Error answering reminder:', error);
    }
  };

  const getUnreadCount = () => reminders.filter(r => r.userResponse === 'pending').length;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/25 backdrop-blur-xs" 
          />

          {/* Drawer Container */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-md bg-[#FAF6F0] border-l border-[#EADFC9]/50 shadow-2xl p-6 overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#EADFC9]/30 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1C1A17] text-[#D4AF37]">
                  <Bell className="h-4.5 w-4.5" />
                </div>
                <div>
                  <h3 className="font-serif text-lg text-[#1C1A17]">Interactive Reminders</h3>
                  <p className="font-sans text-[10px] text-[#1C1A17]/60 uppercase tracking-widest">Live push feeds</p>
                </div>
              </div>
              
              <button 
                onClick={onClose}
                className="rounded-full border border-[#EADFC9] hover:border-[#1C1A17] bg-white h-8 w-8 flex items-center justify-center text-xs text-[#1C1A17] transition-all"
              >
                ✕
              </button>
            </div>

            {/* Notification List */}
            <div className="space-y-4">
              {reminders.length === 0 ? (
                <div className="text-center py-16 space-y-4">
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-white border border-[#EADFC9]/30 text-[#1C1A17]/30">
                    <BellRing className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-serif text-base text-[#1C1A17]">No Reminders Yet</p>
                    <p className="font-sans text-xs text-[#1C1A17]/60 max-w-xs mx-auto mt-1">
                      Once you book an appointment, use the <strong>Sandbox Controls Panel</strong> at the bottom of the page to trigger simulated interactive push notifications in real-time.
                    </p>
                  </div>
                </div>
              ) : (
                reminders.map((reminder) => {
                  const isPending = reminder.userResponse === 'pending';
                  const isAttending = reminder.userResponse === 'yes';
                  const isCancelled = reminder.userResponse === 'no';

                  return (
                    <motion.div
                      key={reminder.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`relative overflow-hidden rounded-xl border p-5 space-y-4 shadow-sm transition-all bg-white ${
                        isPending 
                          ? 'border-[#D4AF37] ring-1 ring-[#D4AF37]/20 bg-gradient-to-r from-amber-50/10 via-white to-white' 
                          : isCancelled
                            ? 'border-[#EADFC9]/35 bg-neutral-50/60'
                            : 'border-[#EADFC9]/40 bg-white'
                      }`}
                    >
                      {/* Interactive Bell Pulse */}
                      {isPending && (
                        <div className="absolute top-3 right-3 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                        </div>
                      )}

                      {/* Reminder Info */}
                      <div className="space-y-1">
                        <span className="font-sans text-[8.5px] uppercase tracking-widest text-[#D4AF37] font-bold flex items-center gap-1">
                          <Sparkles className="h-3 w-3" />
                          Upcoming Service Reminder (Sent 1 Hour Early)
                        </span>
                        <h4 className="font-serif text-base text-[#1C1A17]">{reminder.serviceName}</h4>
                        <p className="font-sans text-xs text-[#1C1A17]/65">with stylist <strong>{reminder.stylistName}</strong></p>
                      </div>

                      {/* Scheduled Details Badge */}
                      <div className="grid grid-cols-2 gap-2 bg-[#FAF6F0] p-2.5 rounded-lg text-[11px] text-[#1C1A17]/70 font-sans">
                        <div className="flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5 text-[#D4AF37]" />
                          <span>{reminder.date}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-[#D4AF37]" />
                          <span>{reminder.timeSlot}</span>
                        </div>
                      </div>

                      {/* Reminder Dispatch timing information */}
                      <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-2.5 text-[10px] text-amber-900 font-sans flex items-center justify-between">
                        <span className="font-bold uppercase tracking-wider">Early Alert Dispatch:</span>
                        <span className="font-mono font-bold">{getOneHourEarlyTime(reminder.timeSlot)} (1 Hr Prior)</span>
                      </div>

                      {/* Interactive Buttons */}
                      {isPending ? (
                        <div className="space-y-3 pt-1 border-t border-[#EADFC9]/20">
                          <p className="font-sans text-[11px] text-[#1C1A17] font-semibold">Are you still attending this appointment?</p>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleResponse(reminder.id, 'yes', reminder.bookingId)}
                              className="flex-1 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs py-2 font-medium tracking-wide transition-colors"
                            >
                              <Check className="h-4 w-4" />
                              Yes, Still Coming
                            </button>
                            <button
                              onClick={() => handleResponse(reminder.id, 'no', reminder.bookingId)}
                              className="flex-1 flex items-center justify-center gap-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 font-sans text-xs py-2 font-medium tracking-wide transition-all"
                            >
                              <X className="h-4 w-4" />
                              No, Please Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-2 border-t border-[#EADFC9]/15 flex items-center justify-between text-xs">
                          <span className="font-sans text-[#1C1A17]/50">Your Response:</span>
                          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-sans font-semibold text-[10px] uppercase tracking-wider ${
                            isAttending 
                              ? 'bg-[#EBF7EE] text-[#1E5631]' 
                              : 'bg-[#FFF2F2] text-[#8C2A2A]'
                          }`}>
                            {isAttending ? '✓ Confirmed Coming' : '✕ Cancelled Session'}
                          </span>
                        </div>
                      )}
                    </motion.div>
                  );
                })
              )}
            </div>

            {/* Clear Sandbox History Button */}
            {reminders.length > 0 && (
              <button
                onClick={onClear}
                className="mt-6 w-full py-2 border border-[#EADFC9] text-xs font-sans uppercase tracking-widest text-[#1C1A17]/60 hover:text-red-700 hover:border-red-200 rounded-lg transition-colors bg-white"
              >
                Clear Notifications Feed
              </button>
            )}

          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
