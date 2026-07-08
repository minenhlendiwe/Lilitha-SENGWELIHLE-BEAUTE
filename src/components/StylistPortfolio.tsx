import { useState } from 'react';
import { Stylist } from '../types';
import { Star, CheckCircle, HelpCircle, Heart, Award, ArrowRight, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface StylistPortfolioProps {
  stylists: Stylist[];
  onSelectBook: (stylistId: string) => void;
}

export default function StylistPortfolio({ stylists, onSelectBook }: StylistPortfolioProps) {
  const [selectedStylist, setSelectedStylist] = useState<string | null>(null);

  // High-fidelity portfolio images corresponding to each stylist's specialty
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

  return (
    <div className="space-y-16 py-8">
      {/* Introduction */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="font-sans text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold">Artist Portfolios</span>
        <h2 className="font-serif text-3xl sm:text-4xl text-[#1C1A17] tracking-tight">Meet Our World-Class Artisans</h2>
        <p className="font-sans text-sm text-[#1C1A17]/60 leading-relaxed">
          Select an artisan to view their high-fashion portfolios, specialities, and real-time appointment availability.
        </p>
      </div>

      {/* Stylist Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        {stylists.map((stylist) => {
          const isSelected = selectedStylist === stylist.id;
          const portfolioItems = portfoliosByStylist[stylist.id] || [];

          return (
            <motion.div
              key={stylist.id}
              layout
              className="group overflow-hidden rounded-2xl border border-[#EADFC9]/50 bg-white shadow-sm transition-all duration-300 hover:border-[#D4AF37]/50"
            >
              {/* Profile Card Main Layout */}
              <div className="p-6 sm:p-8 flex flex-col sm:flex-row gap-6">
                
                {/* Stylist Image & Realtime availability indicator */}
                <div className="relative h-32 w-32 sm:h-40 sm:w-40 shrink-0 mx-auto sm:mx-0">
                  <img
                    src={stylist.image}
                    alt={stylist.name}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover rounded-xl border border-[#EADFC9]/20"
                  />
                  {/* REAL-TIME AVAILABILITY BADGE */}
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 shrink-0">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-sans uppercase tracking-widest font-semibold shadow-md ${
                      stylist.isAvailable 
                        ? 'bg-[#EBF7EE] text-[#1E5631] ring-1 ring-[#1E5631]/20' 
                        : 'bg-[#FFF2F2] text-[#8C2A2A] ring-1 ring-[#8C2A2A]/20'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${stylist.isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-red-400'}`} />
                      {stylist.isAvailable ? 'Live Available' : 'Busy Today'}
                    </span>
                  </div>
                </div>

                {/* Info and Specialities */}
                <div className="flex-1 space-y-4 text-center sm:text-left">
                  <div>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h3 className="font-serif text-xl text-[#1C1A17]">{stylist.name}</h3>
                      <div className="flex items-center justify-center sm:justify-start gap-1 text-[#D4AF37]">
                        <Star className="h-4 w-4 fill-current" />
                        <span className="font-sans text-xs font-semibold">{stylist.rating.toFixed(1)}</span>
                      </div>
                    </div>
                    <p className="font-sans text-xs tracking-widest uppercase text-[#D4AF37] font-medium mt-0.5">{stylist.role}</p>
                  </div>

                  <p className="font-sans text-xs text-[#1C1A17]/75 leading-relaxed">
                    {stylist.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5 justify-center sm:justify-start">
                    {stylist.specialties.map((spec) => (
                      <span key={spec} className="rounded-md border border-[#EADFC9]/30 bg-[#FAF6F0] px-2 py-0.5 font-sans text-[10px] text-[#1C1A17]/80">
                        {spec}
                      </span>
                    ))}
                  </div>

                  {/* Buttons */}
                  <div className="flex items-center gap-3 pt-2 justify-center sm:justify-start">
                    <button
                      onClick={() => setSelectedStylist(isSelected ? null : stylist.id)}
                      className="rounded-full border border-[#D4AF37] text-[#D4AF37] px-4 py-1.5 font-sans text-[11px] tracking-wider uppercase transition-all duration-300 hover:bg-[#D4AF37] hover:text-white"
                    >
                      {isSelected ? 'Close Portfolio' : 'View Works'}
                    </button>
                    {stylist.isAvailable && (
                      <button
                        onClick={() => onSelectBook(stylist.id)}
                        className="flex items-center gap-1 rounded-full border border-[#1C1A17] bg-[#1C1A17] text-white px-4 py-1.5 font-sans text-[11px] tracking-wider uppercase transition-all duration-300 hover:bg-[#D4AF37] hover:border-[#D4AF37]"
                      >
                        {(stylist.id === 'st2' || stylist.id === 'st4') ? 'Book Him' : 'Book Her'}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                </div>
              </div>

              {/* Collapsible Portfolio Drawer */}
              <AnimatePresence>
                {isSelected && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: 'easeInOut' }}
                    className="border-t border-[#EADFC9]/40 bg-[#FAF6F0]/50"
                  >
                    <div className="p-6 sm:p-8 space-y-6">
                      <div className="flex items-center justify-between border-b border-[#EADFC9]/20 pb-3">
                        <span className="font-serif text-sm italic text-[#1C1A17]/80 flex items-center gap-1.5">
                          <Award className="h-4 w-4 text-[#D4AF37]" />
                          Signature Creations Portfolio
                        </span>
                        <span className="font-sans text-[10px] text-[#1C1A17]/50 uppercase tracking-widest">
                          Real Clients • Natural Lighting
                        </span>
                      </div>

                      {/* Portfolio Gallery Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {portfolioItems.map((item, index) => (
                          <motion.div
                            key={index}
                            whileHover={{ y: -4 }}
                            className="group/item relative overflow-hidden rounded-xl border border-[#EADFC9]/30 bg-white shadow-sm"
                          >
                            <div className="h-44 w-full overflow-hidden">
                              <img
                                src={item.image}
                                alt={item.title}
                                referrerPolicy="no-referrer"
                                className="h-full w-full object-cover transition-transform duration-500 group-hover/item:scale-105"
                              />
                            </div>
                            <div className="p-3.5 space-y-1">
                              <span className="font-sans text-[8.5px] uppercase tracking-widest text-[#D4AF37] font-semibold">
                                {item.category}
                              </span>
                              <h4 className="font-sans text-xs font-medium text-[#1C1A17] line-clamp-1">
                                {item.title}
                              </h4>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {/* Call to action within drawer */}
                      {stylist.isAvailable ? (
                        <div className="flex items-center justify-between rounded-xl bg-white border border-[#EADFC9]/30 p-4">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                              <UserCheck className="h-4.5 w-4.5" />
                            </div>
                            <div>
                              <p className="font-sans text-xs font-semibold text-[#1C1A17]">Secure availability with {stylist.name}</p>
                              <p className="font-sans text-[10px] text-[#1C1A17]/60">Bookings placed now bypass waitlists instantly.</p>
                            </div>
                          </div>
                          <button
                            onClick={() => onSelectBook(stylist.id)}
                            className="rounded-full bg-[#1C1A17] px-4 py-1.5 font-sans text-[10px] tracking-widest uppercase text-white hover:bg-[#D4AF37] transition-all"
                          >
                            Reserve Slot
                          </button>
                        </div>
                      ) : (
                        <div className="rounded-xl bg-[#FFF2F2]/60 border border-[#8C2A2A]/10 p-4 text-center">
                          <p className="font-sans text-xs text-[#8C2A2A] font-medium">
                            {stylist.name} is currently fully booked or away.
                          </p>
                          <p className="font-sans text-[10px] text-[#8C2A2A]/70 mt-0.5">
                            Use the control board below to toggle {(stylist.id === 'st2' || stylist.id === 'st4') ? 'him' : 'her'} back to "Available" if simulating!
                          </p>
                        </div>
                      )}

                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
