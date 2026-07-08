import React, { useState, useEffect } from 'react';
import { ShieldCheck, CreditCard, Landmark, CheckCircle, RefreshCw, AlertTriangle, ArrowLeft, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PaymentCheckoutProps {
  amount: number;
  customerName: string;
  customerPhone: string;
  serviceName: string;
  stylistName: string;
  date: string;
  timeSlot: string;
  onPaymentComplete: (details: {
    paymentMethod: 'cash' | 'card';
    paymentTiming: 'now' | 'later';
    paymentStatus: 'unpaid' | 'paid_full';
  }) => void;
  onCancel: () => void;
}

export default function PaymentCheckout({
  amount,
  customerName,
  customerPhone,
  serviceName,
  stylistName,
  date,
  timeSlot,
  onPaymentComplete,
  onCancel
}: PaymentCheckoutProps) {
  // Step 1: Ask Cash vs Card
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | null>(null);
  
  // Step 2: Ask Pay Now vs Later
  const [paymentTiming, setPaymentTiming] = useState<'now' | 'later' | null>(null);

  // Credit Card Input States
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isFlipped, setIsFlipped] = useState(false);
  const [cardFocused, setCardFocused] = useState<'number' | 'name' | 'expiry' | 'cvv' | null>(null);

  // Secure Gateway Processing States
  const [gatewayStep, setGatewayStep] = useState<
    'idle' | 'handshake' | 'compliance' | 'issuing_bank' | 'threeds_prompt' | 'finalizing' | 'success'
  >('idle');
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState(false);

  // Format Card Number
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const matches = value.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(' '));
    } else {
      setCardNumber(value);
    }
  };

  // Format Expiry
  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length > 2) {
      setExpiry(`${value.slice(0, 2)}/${value.slice(2)}`);
    } else {
      setExpiry(value);
    }
  };

  // Submit payment form to trigger secure simulation
  const handleStartCardPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardName || !expiry || !cvv) return;
    
    // Start step-by-step PCI-compliant gateway animation
    setGatewayStep('handshake');
  };

  // Multi-state delay simulation
  useEffect(() => {
    if (gatewayStep === 'handshake') {
      const timer = setTimeout(() => setGatewayStep('compliance'), 1200);
      return () => clearTimeout(timer);
    }
    if (gatewayStep === 'compliance') {
      const timer = setTimeout(() => setGatewayStep('issuing_bank'), 1200);
      return () => clearTimeout(timer);
    }
    if (gatewayStep === 'issuing_bank') {
      const timer = setTimeout(() => setGatewayStep('threeds_prompt'), 1400);
      return () => clearTimeout(timer);
    }
    if (gatewayStep === 'finalizing') {
      const timer = setTimeout(() => {
        setGatewayStep('success');
        setTimeout(() => {
          onPaymentComplete({
            paymentMethod: 'card',
            paymentTiming: 'now',
            paymentStatus: 'paid_full'
          });
        }, 1500);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [gatewayStep]);

  // Submit OTP for 3D Secure simulation
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpInput === '1234' || otpInput.length >= 4) {
      setGatewayStep('finalizing');
    } else {
      setOtpError(true);
      setTimeout(() => setOtpError(false), 2000);
    }
  };

  // Direct bypass for Cash or Pay Later
  const handleDirectConfirm = () => {
    if (!paymentMethod || !paymentTiming) return;
    
    onPaymentComplete({
      paymentMethod,
      paymentTiming,
      paymentStatus: paymentMethod === 'card' && paymentTiming === 'now' ? 'paid_full' : 'unpaid'
    });
  };

  return (
    <div className="max-w-xl mx-auto bg-[#FAF6F0] border border-[#EADFC9]/60 rounded-2xl p-6 sm:p-8 space-y-8">
      
      {/* Step Indicators */}
      <div className="flex items-center justify-between border-b border-[#EADFC9]/30 pb-4">
        <button 
          onClick={onCancel}
          className="flex items-center gap-1 text-xs text-[#1C1A17]/60 hover:text-[#1C1A17] transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Details
        </button>
        <span className="font-serif text-sm italic text-[#D4AF37] flex items-center gap-1.5">
          <ShieldCheck className="h-4.5 w-4.5" />
          Secured Checkout
        </span>
      </div>

      {/* Summary Banner */}
      <div className="bg-white border border-[#EADFC9]/30 rounded-xl p-4 space-y-2">
        <p className="font-sans text-[10px] tracking-widest uppercase text-[#D4AF37] font-semibold">Service Reservation</p>
        <h4 className="font-serif text-lg text-[#1C1A17]">{serviceName}</h4>
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#1C1A17]/70 font-sans pt-1 border-t border-[#EADFC9]/10">
          <div>
            <span>with <strong>{stylistName}</strong></span>
            <span className="mx-2">•</span>
            <span>{date} @ {timeSlot}</span>
          </div>
          <span className="font-serif text-base font-semibold text-[#1C1A17]">R{amount}</span>
        </div>
      </div>

      {/* QUESTION 1: Payment Method (Cash vs Card) */}
      <AnimatePresence mode="wait">
        {paymentMethod === null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="text-center space-y-1">
              <h3 className="font-serif text-xl text-[#1C1A17]">How would you like to pay?</h3>
              <p className="font-sans text-xs text-[#1C1A17]/60">Choose your preferred settlement option.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setPaymentMethod('card')}
                className="flex flex-col items-center gap-3 p-6 bg-white border border-[#EADFC9]/50 hover:border-[#D4AF37] rounded-xl text-center group transition-all"
              >
                <div className="h-12 w-12 rounded-full bg-[#FAF6F0] flex items-center justify-center text-[#D4AF37] group-hover:bg-[#1C1A17] group-hover:text-white transition-all">
                  <CreditCard className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-serif text-base text-[#1C1A17]">Debit / Credit Card</h4>
                  <p className="font-sans text-[11px] text-[#1C1A17]/50 mt-1">Visa, Mastercard, Amex secured via PCI-DSS gateway</p>
                </div>
              </button>

              <button
                onClick={() => {
                  setPaymentMethod('cash');
                  setPaymentTiming('later'); // Cash is always paid later (at the salon)
                }}
                className="flex flex-col items-center gap-3 p-6 bg-white border border-[#EADFC9]/50 hover:border-[#D4AF37] rounded-xl text-center group transition-all"
              >
                <div className="h-12 w-12 rounded-full bg-[#FAF6F0] flex items-center justify-center text-[#D4AF37] group-hover:bg-[#1C1A17] group-hover:text-white transition-all">
                  <Landmark className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-serif text-base text-[#1C1A17]">Cash at Salon</h4>
                  <p className="font-sans text-[11px] text-[#1C1A17]/50 mt-1">Pay during your appointment directly to the receptionist</p>
                </div>
              </button>
            </div>
          </motion.div>
        )}

        {/* QUESTION 2: Payment Timing (Pay Now vs Pay Later) for Card */}
        {paymentMethod === 'card' && paymentTiming === null && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="text-center space-y-1">
              <h3 className="font-serif text-xl text-[#1C1A17]">When would you like to pay?</h3>
              <p className="font-sans text-xs text-[#1C1A17]/60">Settle your secure card payment now or during appointment checkout.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setPaymentTiming('now')}
                className="flex flex-col items-center gap-3 p-6 bg-white border border-[#EADFC9]/50 hover:border-[#D4AF37] rounded-xl text-center group transition-all"
              >
                <div className="h-12 w-12 rounded-full bg-[#FAF6F0] flex items-center justify-center text-[#D4AF37] group-hover:bg-[#1C1A17] group-hover:text-white transition-all">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-serif text-base text-[#1C1A17]">Pay Securely Now</h4>
                  <p className="font-sans text-[11px] text-[#1C1A17]/50 mt-1">Pre-authorize now to guarantee your slot and streamline salon exit</p>
                </div>
              </button>

              <button
                onClick={() => setPaymentTiming('later')}
                className="flex flex-col items-center gap-3 p-6 bg-white border border-[#EADFC9]/50 hover:border-[#D4AF37] rounded-xl text-center group transition-all"
              >
                <div className="h-12 w-12 rounded-full bg-[#FAF6F0] flex items-center justify-center text-[#D4AF37] group-hover:bg-[#1C1A17] group-hover:text-white transition-all">
                  <CreditCard className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-serif text-base text-[#1C1A17]">Pay at Appointment</h4>
                  <p className="font-sans text-[11px] text-[#1C1A17]/50 mt-1">Secure booking with card token. No immediate charges made.</p>
                </div>
              </button>
            </div>

            <button
              onClick={() => setPaymentMethod(null)}
              className="mt-2 w-full text-center text-xs text-[#1C1A17]/60 underline hover:text-[#1C1A17]"
            >
              Change payment method
            </button>
          </motion.div>
        )}

        {/* SECURE PAYMENT GATEWAY (Card + Pay Now) */}
        {paymentMethod === 'card' && paymentTiming === 'now' && gatewayStep === 'idle' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Elegant Interactive Card Display */}
            <div className="perspective-1000 w-full h-44 sm:h-48 relative mx-auto select-none">
              <motion.div
                animate={{ rotateY: isFlipped ? 180 : 0 }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="w-full h-full relative rounded-2xl bg-gradient-to-tr from-[#1C1A17] via-[#2A2723] to-[#3B3630] text-[#FAF6F0] shadow-xl p-6 flex flex-col justify-between preserve-3d"
              >
                {/* CARD FRONT */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between backface-hidden">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-[9px] tracking-widest uppercase opacity-60">Luxury Salon Pass</p>
                      <h4 className="text-sm font-serif italic text-[#D4AF37]">Lilitha Sengwelihle Beaute</h4>
                    </div>
                    {/* Chip representation */}
                    <div className="h-7 w-10 bg-gradient-to-r from-amber-200 to-yellow-400 rounded-md opacity-80" />
                  </div>

                  <div className="space-y-4">
                    {/* Card Number display */}
                    <p className="font-mono text-base sm:text-lg tracking-widest text-center">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </p>

                    <div className="flex justify-between items-end text-xs font-mono">
                      <div>
                        <p className="text-[8px] uppercase opacity-50">Cardholder</p>
                        <p className="tracking-wider uppercase line-clamp-1">{cardName || 'YOUR FULL NAME'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[8px] uppercase opacity-50">Expires</p>
                        <p className="tracking-wider">{expiry || 'MM/YY'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CARD BACK */}
                <div className="absolute inset-0 bg-gradient-to-tr from-[#111] to-[#222] rounded-2xl flex flex-col justify-between py-6 backface-hidden rotate-y-180">
                  <div className="w-full h-10 bg-black mt-2" />
                  <div className="px-6 flex items-center justify-between">
                    <div className="flex-1 bg-neutral-300 h-8 rounded px-2 flex items-center justify-end">
                      <span className="text-black font-mono font-bold tracking-wider italic text-xs">
                        {cvv || '•••'}
                      </span>
                    </div>
                    <p className="text-[8px] uppercase text-[#D4AF37] tracking-widest w-16 text-right font-serif leading-none">
                      Secured CVV
                    </p>
                  </div>
                  <p className="text-[7px] text-center opacity-40 px-6 font-mono leading-none">
                    Lilitha Sengwelihle Beaute Authorized Signatory. Strictly Confidential.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Form Fields */}
            <form onSubmit={handleStartCardPayment} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Cardholder Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Lerato Dlamini"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  onFocus={() => { setIsFlipped(false); setCardFocused('name'); }}
                  className="w-full rounded-xl border border-[#EADFC9] bg-white px-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Card Number</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="4000 1234 5678 9010"
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    onFocus={() => { setIsFlipped(false); setCardFocused('number'); }}
                    className="w-full rounded-xl border border-[#EADFC9] bg-white pl-10 pr-4 py-2.5 font-mono text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <CreditCard className="absolute left-3.5 top-3 h-4.5 w-4.5 text-[#1C1A17]/40" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Expiration Date</label>
                  <input
                    type="text"
                    required
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={handleExpiryChange}
                    onFocus={() => { setIsFlipped(false); setCardFocused('expiry'); }}
                    className="w-full rounded-xl border border-[#EADFC9] bg-white px-4 py-2.5 font-mono text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none text-center"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Secure CVV</label>
                  <input
                    type="password"
                    required
                    placeholder="•••"
                    maxLength={3}
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/\D/g, ''))}
                    onFocus={() => { setIsFlipped(true); setCardFocused('cvv'); }}
                    onBlur={() => setIsFlipped(false)}
                    className="w-full rounded-xl border border-[#EADFC9] bg-white px-4 py-2.5 font-mono text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none text-center"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => { setPaymentTiming(null); setIsFlipped(false); }}
                  className="flex-1 rounded-full border border-[#EADFC9] px-6 py-2.5 font-sans text-xs uppercase tracking-widest text-[#1C1A17]/70 hover:bg-white"
                >
                  Change Choice
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 rounded-full bg-[#1C1A17] text-white px-6 py-2.5 font-sans text-xs uppercase tracking-widest hover:bg-[#D4AF37] transition-all"
                >
                  <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
                  Pay R{amount} Securely
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* ACTIVE SECURE HANDSHAKES & TRANSACTIONS STEPS */}
        {paymentMethod === 'card' && paymentTiming === 'now' && gatewayStep !== 'idle' && gatewayStep !== 'success' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-8 text-center bg-white border border-[#EADFC9]/30 rounded-2xl shadow-sm space-y-6"
          >
            {/* Gateway status icon */}
            <div className="relative flex justify-center mx-auto">
              {gatewayStep !== 'threeds_prompt' ? (
                <div className="h-16 w-16 rounded-full border border-dashed border-[#D4AF37]/50 flex items-center justify-center text-[#D4AF37]">
                  <RefreshCw className="h-7 w-7 animate-spin" />
                </div>
              ) : (
                <div className="h-16 w-16 rounded-full bg-amber-50 flex items-center justify-center text-amber-600 border border-amber-200">
                  <Landmark className="h-7 w-7 animate-pulse" />
                </div>
              )}
            </div>

            {/* Step Message Descriptions */}
            <div className="space-y-2">
              <h4 className="font-serif text-lg text-[#1C1A17]">
                {gatewayStep === 'handshake' && 'Securing Connection...'}
                {gatewayStep === 'compliance' && 'Analyzing Security Protocol...'}
                {gatewayStep === 'issuing_bank' && 'Contacting Your Issuing Bank...'}
                {gatewayStep === 'threeds_prompt' && '3D Secure Verification Required'}
                {gatewayStep === 'finalizing' && 'Settle Account Ledger...'}
              </h4>
              <p className="font-sans text-xs text-[#1C1A17]/60 max-w-sm mx-auto">
                {gatewayStep === 'handshake' && 'Establishing encrypted TLS 1.3 socket handshake with payment endpoint.'}
                {gatewayStep === 'compliance' && 'Hashing card details. PCI-DSS Level 1 double tokenization process active.'}
                {gatewayStep === 'issuing_bank' && 'Requesting secure funds ledger approval from credit provider routing networks.'}
                {gatewayStep === 'threeds_prompt' && `A simulated secure OTP has been dispatched to ${customerPhone || 'your registered device'}.`}
                {gatewayStep === 'finalizing' && 'Finalizing merchant clearing accounts and issuing cryptographically signed receipt.'}
              </p>
            </div>

            {/* 3D Secure Simulated Bank Prompt */}
            {gatewayStep === 'threeds_prompt' && (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-[#FAF6F0] rounded-xl border border-amber-200 p-5 space-y-4 max-w-sm mx-auto"
              >
                <div className="text-left border-b border-[#EADFC9]/50 pb-2 flex items-center justify-between">
                  <span className="font-serif text-xs font-bold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                    <Landmark className="h-3.5 w-3.5" />
                    Verified by Visa / ID Check
                  </span>
                  <span className="font-sans text-[9px] text-[#1C1A17]/50">Merchant ID: MDB-4929</span>
                </div>

                <div className="text-left space-y-1.5 text-xs font-sans text-[#1C1A17]/70">
                  <div className="flex justify-between"><span>Amount:</span> <strong className="text-[#1C1A17]">R{amount}.00</strong></div>
                  <div className="flex justify-between"><span>Card Reference:</span> <strong className="text-[#1C1A17]">•••• {cardNumber.slice(-4)}</strong></div>
                </div>

                <form onSubmit={handleVerifyOtp} className="space-y-3">
                  <div className="space-y-1 text-left">
                    <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Enter OTP Code (type 1234)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 1234"
                      value={otpInput}
                      onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                      className="w-full text-center rounded-lg border border-amber-300 bg-white px-3 py-2 font-mono text-base tracking-[0.4em] focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                    {otpError && (
                      <p className="text-[10px] text-red-500 font-sans mt-0.5 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" />
                        Code mismatch. Try typing "1234".
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#1C1A17] hover:bg-[#D4AF37] text-white text-xs py-2 rounded-lg font-sans uppercase tracking-widest transition-colors flex items-center justify-center gap-1"
                  >
                    <Send className="h-3 w-3" />
                    Submit Verification
                  </button>
                </form>
              </motion.div>
            )}

            {/* PCI Secured Badging */}
            <div className="pt-2 border-t border-[#EADFC9]/20 flex justify-center gap-4 text-[9px] text-[#1C1A17]/50 font-sans font-medium uppercase tracking-widest">
              <span>🔒 256-Bit SSL</span>
              <span>•</span>
              <span>🔒 PCI-DSS LEVEL 1</span>
            </div>
          </motion.div>
        )}

        {/* COMPLETED SUCCESS SCREEN */}
        {gatewayStep === 'success' && (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="p-8 text-center bg-[#EBF7EE] border border-emerald-200 rounded-2xl space-y-4"
          >
            <div className="h-16 w-16 bg-emerald-500 text-[#FAF6F0] rounded-full flex items-center justify-center mx-auto shadow-md">
              <CheckCircle className="h-10 w-10" />
            </div>
            <div className="space-y-1">
              <h3 className="font-serif text-xl text-[#1E5631]">Payment Cleared Successfully</h3>
              <p className="font-sans text-xs text-[#1E5631]/80">Cryptographic receipt #MDB-{Date.now().toString().slice(-6)} recorded.</p>
            </div>
          </motion.div>
        )}

        {/* CASH / CARD PAY LATER DIRECT CONFIRMATION DOCKET */}
        {((paymentMethod === 'card' && paymentTiming === 'later') || paymentMethod === 'cash') && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white border border-[#EADFC9]/30 rounded-xl p-5 space-y-4">
              <h3 className="font-serif text-lg text-[#1C1A17] border-b border-[#EADFC9]/20 pb-2">Selected Settlement Choice</h3>
              
              <div className="space-y-3 font-sans text-xs">
                <div className="flex justify-between">
                  <span className="text-[#1C1A17]/60">Payment Method:</span>
                  <span className="font-semibold uppercase tracking-wider text-[#1C1A17]">
                    {paymentMethod === 'card' ? '💳 Credit/Debit Card' : '💵 Cash'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#1C1A17]/60">Settlement Period:</span>
                  <span className="font-semibold uppercase tracking-wider text-amber-700">
                    Settle at Salon (Pay Later)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#1C1A17]/60">Total Due Today:</span>
                  <span className="font-serif text-base font-bold text-[#1C1A17]">R0.00</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-[#EADFC9]/15">
                  <span className="text-[#1C1A17]/60">Total Settle Later:</span>
                  <span className="font-serif text-base font-bold text-[#1C1A17]">R{amount}.00</span>
                </div>
              </div>
            </div>

            <div className="flex gap-4">
              <button
                onClick={() => { setPaymentMethod(null); setPaymentTiming(null); }}
                className="flex-1 rounded-full border border-[#EADFC9] bg-white px-6 py-2.5 font-sans text-xs uppercase tracking-widest text-[#1C1A17]/70 hover:bg-neutral-50"
              >
                Change Choice
              </button>
              <button
                onClick={handleDirectConfirm}
                className="flex-1 rounded-full bg-[#1C1A17] text-white px-6 py-2.5 font-sans text-xs uppercase tracking-widest hover:bg-[#D4AF37] transition-all"
              >
                Confirm Appointment
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
