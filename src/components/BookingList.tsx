import { Booking } from '../types';
import { updateBooking } from '../firebase';
import { 
  Calendar, Clock, User, DollarSign, CheckCircle2, 
  XCircle, Receipt, Download, RefreshCw, AlertCircle, Sparkles 
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';

interface BookingListProps {
  bookings: Booking[];
}

export default function BookingList({ bookings }: BookingListProps) {
  const [activeReceiptId, setActiveReceiptId] = useState<string | null>(null);

  const handleCancelBooking = async (bookingId: string) => {
    try {
      await updateBooking(bookingId, {
        status: 'cancelled',
        attendanceStatus: 'cancelled'
      });
    } catch (error) {
      console.error('Error cancelling booking:', error);
    }
  };

  return (
    <div className="space-y-8 py-4">
      {/* List Header */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <span className="font-sans text-[10px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">Reservations Log</span>
        <h3 className="font-serif text-2xl text-[#1C1A17]">Your Scheduled Salon Services</h3>
        <p className="font-sans text-xs text-[#1C1A17]/60">Track your upcoming appointments, real-time status updates, and secured receipts.</p>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-16 bg-white border border-[#EADFC9]/45 rounded-2xl max-w-xl mx-auto space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#FAF6F0] text-[#1C1A17]/40">
            <Calendar className="h-5 w-5" />
          </div>
          <div>
            <p className="font-serif text-base text-[#1C1A17]">No Upcoming Appointments</p>
            <p className="font-sans text-xs text-[#1C1A17]/60 max-w-xs mx-auto mt-1">
              Select your favorite stylist and services on the previous tabs to book your first reservation.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-6 max-w-2xl mx-auto">
          {bookings.map((booking) => {
            const isCancelled = booking.status === 'cancelled';
            const isConfirmed = booking.status === 'confirmed';
            const isPaid = booking.paymentStatus === 'paid_full' || booking.paymentStatus === 'Paid';
            const isReceiptOpen = activeReceiptId === booking.id;

            return (
              <motion.div
                key={booking.id}
                layout
                className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-all ${
                  isCancelled 
                    ? 'border-[#EADFC9]/30 opacity-70 bg-neutral-50' 
                    : 'border-[#EADFC9]/50 hover:border-[#D4AF37]/35'
                }`}
              >
                {/* Main Card */}
                <div className="p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#EADFC9]/25 pb-3">
                    <div>
                      <span className="font-sans text-[9px] uppercase tracking-widest text-[#D4AF37] font-bold">
                        Lilitha Booking Ticket
                      </span>
                      <h4 className="font-serif text-lg text-[#1C1A17]">{booking.serviceName}</h4>
                    </div>
                    {/* Real-time Confirmation Badge */}
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-sans uppercase tracking-widest font-semibold w-fit ${
                      isCancelled 
                        ? 'bg-red-50 text-red-700 border border-red-200/50' 
                        : booking.attendanceStatus === 'attending'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/50'
                          : 'bg-amber-50 text-amber-800 border border-amber-200/40'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${
                        isCancelled 
                          ? 'bg-red-500' 
                          : booking.attendanceStatus === 'attending' 
                            ? 'bg-emerald-500' 
                            : 'bg-amber-400 animate-pulse'
                      }`} />
                      {isCancelled 
                        ? 'Session Cancelled' 
                        : booking.attendanceStatus === 'attending'
                          ? 'Attending (Confirmed)'
                          : 'Awaiting Confirmation'}
                    </span>
                  </div>

                  {/* Booking Metadata Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans text-[#1C1A17]/75">
                    <div className="flex items-center gap-2.5 bg-[#FAF6F0]/40 p-2.5 rounded-xl border border-[#EADFC9]/20">
                      <User className="h-4 w-4 text-[#D4AF37]" />
                      <div>
                        <p className="text-[9px] uppercase text-[#1C1A17]/40 leading-none">Stylist</p>
                        <p className="font-semibold mt-1">{booking.stylistName}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 bg-[#FAF6F0]/40 p-2.5 rounded-xl border border-[#EADFC9]/20">
                      <Calendar className="h-4 w-4 text-[#D4AF37]" />
                      <div>
                        <p className="text-[9px] uppercase text-[#1C1A17]/40 leading-none">Schedule</p>
                        <p className="font-semibold mt-1">{booking.date}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 bg-[#FAF6F0]/40 p-2.5 rounded-xl border border-[#EADFC9]/20">
                      <Clock className="h-4 w-4 text-[#D4AF37]" />
                      <div>
                        <p className="text-[9px] uppercase text-[#1C1A17]/40 leading-none">Time Slot</p>
                        <p className="font-semibold mt-1">{booking.timeSlot}</p>
                      </div>
                    </div>
                  </div>

                  {/* Payment Metadata Grid */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-[#EADFC9]/15">
                    <div className="flex flex-wrap items-center gap-4 text-xs font-sans text-[#1C1A17]/75">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#1C1A17]/50">Method:</span>
                        <strong className="uppercase">
                          {booking.paymentMethod === 'card' ? '💳 Card' : '💵 Cash'}
                        </strong>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#1C1A17]/50">Timing:</span>
                        <strong className="uppercase text-amber-800">
                          {booking.paymentTiming === 'now' ? 'Paid Online' : 'Pay At Salon'}
                        </strong>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[#1C1A17]/50">Payment:</span>
                        <span className={`inline-flex items-center gap-1 font-semibold rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider ${
                          isPaid 
                            ? 'bg-emerald-50 text-emerald-800' 
                            : 'bg-amber-50 text-amber-800'
                        }`}>
                          {isPaid ? 'Cleared ✓' : 'Due Later'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setActiveReceiptId(isReceiptOpen ? null : booking.id)}
                        className="flex items-center gap-1.5 rounded-full border border-[#EADFC9] hover:border-[#1C1A17] bg-white px-4 py-1.5 font-sans text-[11px] tracking-wider uppercase text-[#1C1A17] transition-all"
                      >
                        <Receipt className="h-3.5 w-3.5 text-[#D4AF37]" />
                        {isReceiptOpen ? 'Close Ticket' : 'Receipt Ticket'}
                      </button>

                      {isConfirmed && (
                        <button
                          onClick={() => handleCancelBooking(booking.id)}
                          className="flex items-center gap-1 rounded-full border border-red-100 hover:bg-red-50 px-4 py-1.5 font-sans text-[11px] tracking-wider uppercase text-red-600 transition-all"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Simulated Invoice/Receipt Toggle Section */}
                {isReceiptOpen && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    className="border-t border-dashed border-[#EADFC9]/50 bg-[#FAF6F0]/40 p-6 space-y-6"
                  >
                    <div className="bg-white border border-[#EADFC9]/30 rounded-xl p-5 max-w-md mx-auto shadow-xs font-mono text-xs space-y-4 relative overflow-hidden text-[#1C1A17]">
                      
                      {/* Stylized receipt edges */}
                      <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#EADFC9]/40 to-transparent" />

                      <div className="text-center space-y-1">
                        <span className="font-serif tracking-[0.2em] uppercase text-[11px] font-bold">Lilitha Sengwelihle Beaute</span>
                        <p className="text-[9px] text-[#1C1A17]/50 tracking-wider">CHAMP-ÉLYSÉES STYLE CLINIC</p>
                        <p className="text-[8px] text-[#1C1A17]/40">INVOICE NO: #{booking.id.slice(0, 8).toUpperCase()}</p>
                      </div>

                      <div className="border-t border-b border-dashed border-[#EADFC9] py-3.5 space-y-2">
                        <div className="flex justify-between">
                          <span>CLIENT NAME:</span>
                          <span className="font-bold">{booking.customerName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>CONTACT REF:</span>
                          <span>{booking.customerPhone}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>RESERVATION DATE:</span>
                          <span>{booking.date} @ {booking.timeSlot}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>REPRESENTATIVE ARTIST:</span>
                          <span>{booking.stylistName.toUpperCase()}</span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between">
                          <span>{booking.serviceName.toUpperCase()}</span>
                          <span>R{booking.totalAmount}.00</span>
                        </div>
                        <div className="flex justify-between text-[10px] text-[#1C1A17]/50">
                          <span>TAX / SERVICE CHARGES (15% INCL)</span>
                          <span>R0.00</span>
                        </div>
                        <div className="flex justify-between text-[10px] text-[#1C1A17]/50">
                          <span>PCI-DSS GATEWAY SECURITY ASSURANCE</span>
                          <span>R0.00</span>
                        </div>
                        
                        <div className="border-t border-dashed border-[#EADFC9] pt-2.5 flex justify-between font-bold text-sm">
                          <span>TOTAL SECURED AMOUNT:</span>
                          <span>R{booking.totalAmount}.00</span>
                        </div>
                      </div>

                      <div className="border-t border-dashed border-[#EADFC9] pt-3 text-center space-y-1">
                        <p className="text-[10px] uppercase font-bold text-[#D4AF37] tracking-widest flex items-center justify-center gap-1">
                          <Sparkles className="h-3 w-3" />
                          {isPaid 
                            ? (booking.paymentMethod === 'cash' ? 'PAID AT SALON ✓' : 'SECURE CARD GATEWAY PAID') 
                            : 'CASH / SALON DUE'}
                        </p>
                        <p className="text-[8px] text-[#1C1A17]/40 leading-normal max-w-[240px] mx-auto">
                          Thank you for choosing Lilitha Sengwelihle Beaute. All bookings are protected by double token TLS protocols.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}

              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
