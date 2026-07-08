import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Lock, Sparkles, CheckCircle2, LogOut, Edit3, Image, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  profilePic?: string;
  isAdmin?: boolean;
}

interface AuthProfileProps {
  onUserChange: (user: UserProfile | null) => void;
  currentUser: UserProfile | null;
}

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
  'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
];

export default function AuthProfile({ onUserChange, currentUser }: AuthProfileProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isAdminLogin, setIsAdminLogin] = useState(false);

  // Form Inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [profilePic, setProfilePic] = useState(PRESET_AVATARS[0]);
  const [showCustomAvatarUrl, setShowCustomAvatarUrl] = useState(false);
  const [customAvatarUrl, setCustomAvatarUrl] = useState('');

  // Editing Profile State
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPic, setEditPic] = useState('');
  const [feedbackMsg, setFeedbackMsg] = useState('');

  useEffect(() => {
    // Attempt to load session on mount
    const saved = localStorage.getItem('mdb_user_session');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        onUserChange(parsed);
      } catch (e) {
        console.error('Failed parsing saved session', e);
      }
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      setEditName(currentUser.name);
      setEditEmail(currentUser.email);
      setEditPhone(currentUser.phone);
      setEditPic(currentUser.profilePic || PRESET_AVATARS[0]);
    }
  }, [currentUser]);

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (isAdminLogin) {
      // Admin secure credentials
      if (email.toLowerCase() === 'admin@maison.com' && password === 'admin') {
        const adminUser: UserProfile = {
          name: 'Lilitha Admin',
          email: 'admin@maison.com',
          phone: '+27 12 345 6789',
          profilePic: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
          isAdmin: true
        };
        localStorage.setItem('mdb_user_session', JSON.stringify(adminUser));
        onUserChange(adminUser);
        setFeedbackMsg('Successfully authenticated as Salon Admin!');
        setTimeout(() => setFeedbackMsg(''), 3000);
      } else {
        alert('Invalid Admin credentials. Use admin@maison.com with password "admin" for simulation.');
      }
      return;
    }

    if (isSignUp) {
      // Create user
      const finalPic = showCustomAvatarUrl ? customAvatarUrl || PRESET_AVATARS[0] : profilePic;
      const newUser: UserProfile = {
        name,
        email,
        phone,
        profilePic: finalPic,
        isAdmin: false
      };
      // Store in users db simulation
      localStorage.setItem(`mdb_user_${email}`, JSON.stringify({ ...newUser, password }));
      localStorage.setItem('mdb_user_session', JSON.stringify(newUser));
      onUserChange(newUser);
      setFeedbackMsg('Account created successfully!');
      setTimeout(() => setFeedbackMsg(''), 3000);
    } else {
      // Sign In simulation
      const stored = localStorage.getItem(`mdb_user_${email}`);
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed.password === password) {
            const userOnly: UserProfile = {
              name: parsed.name,
              email: parsed.email,
              phone: parsed.phone,
              profilePic: parsed.profilePic,
              isAdmin: parsed.isAdmin || false
            };
            localStorage.setItem('mdb_user_session', JSON.stringify(userOnly));
            onUserChange(userOnly);
            setFeedbackMsg('Successfully logged in!');
            setTimeout(() => setFeedbackMsg(''), 3000);
            return;
          }
        } catch (err) {
          console.error(err);
        }
      }
      // Guest sign in failover for instant trial
      const guestUser: UserProfile = {
        name: email.split('@')[0].toUpperCase(),
        email,
        phone: '+27 82 555 1234',
        profilePic: PRESET_AVATARS[1],
        isAdmin: false
      };
      localStorage.setItem('mdb_user_session', JSON.stringify(guestUser));
      onUserChange(guestUser);
      setFeedbackMsg('Signed in as simulated secure guest user.');
      setTimeout(() => setFeedbackMsg(''), 3000);
    }
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    const updated: UserProfile = {
      ...currentUser,
      name: editName,
      email: editEmail,
      phone: editPhone,
      profilePic: editPic
    };

    localStorage.setItem('mdb_user_session', JSON.stringify(updated));
    localStorage.setItem(`mdb_user_${editEmail}`, JSON.stringify({ ...updated, password }));
    onUserChange(updated);
    setIsEditing(false);
    setFeedbackMsg('Profile updated successfully!');
    setTimeout(() => setFeedbackMsg(''), 3000);
  };

  const handleLogout = () => {
    localStorage.removeItem('mdb_user_session');
    onUserChange(null);
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
  };

  return (
    <div className="max-w-xl mx-auto py-4">
      {/* Toast Feedback */}
      {feedbackMsg && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-center font-sans text-xs flex items-center justify-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{feedbackMsg}</span>
        </div>
      )}

      {currentUser ? (
        /* PROFILE PANEL */
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-[#EADFC9]/50 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm"
        >
          <div className="flex flex-col sm:flex-row items-center gap-5 border-b border-[#EADFC9]/25 pb-6">
            <img
              src={currentUser.profilePic || PRESET_AVATARS[0]}
              alt={currentUser.name}
              referrerPolicy="no-referrer"
              className="h-24 w-24 rounded-full object-cover border-2 border-[#D4AF37]/50 shadow-md"
            />
            <div className="text-center sm:text-left space-y-1">
              <span className="font-sans text-[9px] uppercase tracking-widest text-[#D4AF37] font-bold">
                {currentUser.isAdmin ? '👑 Salon Administrator' : '✨ Registered Customer'}
              </span>
              <h3 className="font-serif text-2xl text-[#1C1A17]">{currentUser.name}</h3>
              <p className="font-sans text-xs text-[#1C1A17]/60">{currentUser.email} • {currentUser.phone}</p>
            </div>
          </div>

          {isEditing ? (
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-[#1C1A17]/40" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Email Address</label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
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
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                    />
                    <Phone className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-[#1C1A17]/40" />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Change Avatar</label>
                <div className="flex gap-2">
                  {PRESET_AVATARS.map((pic) => (
                    <button
                      key={pic}
                      type="button"
                      onClick={() => setEditPic(pic)}
                      className={`h-12 w-12 rounded-full overflow-hidden border-2 transition-all ${
                        editPic === pic ? 'border-[#D4AF37] scale-105 shadow-md' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={pic} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-3 border-t border-[#EADFC9]/20">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 rounded-full border border-[#EADFC9] py-2.5 font-sans text-xs uppercase tracking-widest text-[#1C1A17]/70 hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] py-2.5 text-white font-sans text-xs uppercase tracking-widest transition-all"
                >
                  Save Updates
                </button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={() => setIsEditing(true)}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-full border border-[#1C1A17] px-6 py-2.5 font-sans text-xs uppercase tracking-widest text-[#1C1A17] hover:bg-neutral-50 transition-all"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Edit Profile Info
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-full bg-red-50 hover:bg-red-100 px-6 py-2.5 font-sans text-xs uppercase tracking-widest text-red-600 transition-all"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout Session
              </button>
            </div>
          )}
        </motion.div>
      ) : (
        /* LOGIN / REGISTRATION WORKFLOW */
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white border border-[#EADFC9]/50 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm"
        >
          <div className="text-center space-y-1.5">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#FAF6F0] text-[#D4AF37]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-2xl text-[#1C1A17]">
              {isAdminLogin 
                ? 'Salon Staff Login' 
                : isSignUp 
                  ? 'Join Lilitha Sengwelihle Beaute' 
                  : 'Welcome Back'}
            </h3>
            <p className="font-sans text-xs text-[#1C1A17]/60">
              {isAdminLogin 
                ? 'Gain secure credentials and administrative salon access.' 
                : isSignUp 
                  ? 'Create an elite client account to manage and reserve sessions.' 
                  : 'Settle back and secure your next premium beauty appointment.'}
            </p>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {isSignUp && !isAdminLogin && (
              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Full Name</label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="e.g. Minenhle Ndiwe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-[#1C1A17]/40" />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder={isAdminLogin ? "admin@maison.com" : "customer@example.com"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                />
                <Mail className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-[#1C1A17]/40" />
              </div>
            </div>

            {isSignUp && !isAdminLogin && (
              <div className="space-y-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Phone Number</label>
                <div className="relative">
                  <input
                    type="tel"
                    required
                    placeholder="+27 71 234 5678"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                  />
                  <Phone className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-[#1C1A17]/40" />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  placeholder={isAdminLogin ? "admin" : "••••••••"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 pl-10 pr-4 py-2.5 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                />
                <Lock className="absolute left-3.5 top-3.5 h-3.5 w-3.5 text-[#1C1A17]/40" />
              </div>
            </div>

            {isSignUp && !isAdminLogin && (
              <div className="space-y-2 pt-1">
                <label className="block text-[10px] font-sans font-bold uppercase tracking-widest text-[#1C1A17]/70">Choose Avatar</label>
                <div className="flex gap-2">
                  {PRESET_AVATARS.map((pic) => (
                    <button
                      key={pic}
                      type="button"
                      onClick={() => setProfilePic(pic)}
                      className={`h-11 w-11 rounded-full overflow-hidden border-2 transition-all ${
                        profilePic === pic && !showCustomAvatarUrl ? 'border-[#D4AF37] scale-105' : 'border-transparent opacity-65'
                      }`}
                    >
                      <img src={pic} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setShowCustomAvatarUrl(prev => !prev)}
                    className={`h-11 w-11 rounded-full bg-neutral-100 flex items-center justify-center border-2 transition-all text-[#1C1A17]/50 ${
                      showCustomAvatarUrl ? 'border-[#D4AF37] text-[#D4AF37]' : 'border-transparent'
                    }`}
                    title="Add custom URL"
                  >
                    <Image className="h-4 w-4" />
                  </button>
                </div>

                {showCustomAvatarUrl && (
                  <input
                    type="url"
                    placeholder="Paste custom profile picture image URL..."
                    value={customAvatarUrl}
                    onChange={(e) => setCustomAvatarUrl(e.target.value)}
                    className="w-full rounded-xl border border-[#EADFC9] bg-[#FAF6F0]/20 px-3 py-2 font-sans text-xs text-[#1C1A17] focus:border-[#D4AF37] focus:outline-none"
                  />
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-full bg-[#1C1A17] hover:bg-[#D4AF37] text-white py-3 font-sans text-xs uppercase tracking-widest transition-all font-semibold flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              {isAdminLogin ? <ShieldCheck className="h-4 w-4 text-[#D4AF37]" /> : <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />}
              {isAdminLogin 
                ? 'Authenticate Staff Ledger' 
                : isSignUp 
                  ? 'Register Profile Account' 
                  : 'Secure Portal Entrance'}
            </button>
          </form>

          {/* Toggle triggers */}
          <div className="flex flex-col gap-2.5 text-center text-xs text-[#1C1A17]/60 border-t border-[#EADFC9]/20 pt-4 font-sans">
            {!isAdminLogin ? (
              <>
                <button
                  onClick={() => setIsSignUp(prev => !prev)}
                  className="hover:text-[#1C1A17] underline cursor-pointer"
                >
                  {isSignUp ? 'Already registered? Login here' : 'New client? Sign up and register details'}
                </button>
                <button
                  onClick={() => { setIsAdminLogin(true); setIsSignUp(false); }}
                  className="text-[10px] tracking-wider uppercase font-bold text-[#D4AF37] hover:text-[#1C1A17]"
                >
                  🔑 Salon Staff Portal Access
                </button>
              </>
            ) : (
              <button
                onClick={() => setIsAdminLogin(false)}
                className="hover:text-[#1C1A17] underline font-bold cursor-pointer"
              >
                ← Return to Client Sign In / Registration
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
