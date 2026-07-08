import { Scissors, Sparkles, Bell, Heart, ShoppingBag, CalendarDays, User, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  unreadCount: number;
  openNotifications: () => void;
}

export default function Navbar({ activeTab, setActiveTab, unreadCount, openNotifications }: NavbarProps) {
  const navItems = [
    { id: 'portfolio', label: 'Stylists' },
    { id: 'book', label: 'Book Session' },
    { id: 'appointments', label: 'My Bookings' },
    { id: 'profile', label: 'My Profile' },
    { id: 'admin', label: 'Admin Portal' }
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#EADFC9]/30 bg-[#FAF6F0]/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Elegant Minimalist Logo */}
        <div className="flex items-center gap-2.5">
          <div className="relative flex h-11 w-11 items-center justify-center rounded-full border border-[#D4AF37]/50 bg-[#1C1A17] text-[#FAF6F0]">
            <Scissors className="h-5 w-5" />
            <motion.div 
              animate={{ rotate: [0, 360] }}
              transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-dashed border-[#D4AF37]/30"
            />
          </div>
          <div>
            <h1 className="font-serif text-lg tracking-[0.2em] uppercase text-[#1C1A17]">Lilitha Sengwelihle Beaute</h1>
            <p className="font-sans text-[9px] tracking-[0.3em] uppercase text-[#D4AF37]">Luxury Hair & Aesthetics</p>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="hidden md:flex space-x-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative px-4 py-2 font-sans text-xs tracking-widest uppercase transition-colors duration-300 ${
                  isActive ? 'text-[#1C1A17] font-medium' : 'text-[#1C1A17]/60 hover:text-[#1C1A17]'
                }`}
              >
                {item.label}
                {isActive && (
                  <motion.div
                    layoutId="activeNavLine"
                    className="absolute bottom-0 left-4 right-4 h-0.5 bg-[#D4AF37]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          {/* Quick Book Button */}
          <button
            onClick={() => setActiveTab('book')}
            className="hidden sm:flex items-center gap-2 rounded-full border border-[#1C1A17] bg-[#1C1A17] px-5 py-2 font-sans text-[11px] tracking-widest uppercase text-[#FAF6F0] transition-all duration-300 hover:bg-transparent hover:text-[#1C1A17]"
          >
            <Sparkles className="h-3 w-3 text-[#D4AF37]" />
            Reserve Now
          </button>

          {/* Interactive Bell / Notification Center Toggle */}
          <button 
            onClick={openNotifications}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#EADFC9] bg-white text-[#1C1A17] transition-all duration-300 hover:border-[#1C1A17]"
          >
            <Bell className="h-4.5 w-4.5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#D4AF37] text-[9px] font-bold text-white ring-2 ring-[#FAF6F0]">
                {unreadCount}
              </span>
            )}
          </button>
        </div>

      </div>

      {/* Mobile Nav Bar */}
      <div className="flex md:hidden border-t border-[#EADFC9]/20 justify-around bg-[#FAF6F0]/95 py-2">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-1 py-1 text-[10px] tracking-wider uppercase transition-colors ${
                isActive ? 'text-[#D4AF37] font-medium' : 'text-[#1C1A17]/60'
              }`}
            >
              {item.id === 'portfolio' && <Heart className="h-4 w-4" />}
              {item.id === 'book' && <CalendarDays className="h-4 w-4" />}
              {item.id === 'appointments' && <ShoppingBag className="h-4 w-4" />}
              {item.id === 'profile' && <User className="h-4 w-4" />}
              {item.id === 'admin' && <ShieldCheck className="h-4 w-4" />}
              <span>{item.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
