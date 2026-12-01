
import React, { useState, useEffect } from 'react';
import { ChevronLeft, Crown, User, Building, Save, Bookmark as BookmarkIcon, Trash2 } from 'lucide-react';
import { BookmarkService, Bookmark } from '../services/BookmarkService';
import { auth, db } from '../lib/firebase';
import { getDoc, doc, setDoc } from 'firebase/firestore';

export function MyAccountView({ user, onBack }: { user: any, onBack: () => void }) {
  const [userName, setUserName] = useState('');
  const [role, setRole] = useState('Student');
  const [field, setField] = useState('Cardiology');
  const [institute, setInstitute] = useState('');
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [loading, setLoading] = useState(false);
  const [isPremiumLocally, setIsPremiumLocally] = useState(false);
  
  // Activation / Billing Subsystem Form State
  const [activationInput, setActivationInput] = useState('');
  const [activationType, setActivationType] = useState<'order' | 'license'>('license');
  const [isActivating, setIsActivating] = useState(false);

  useEffect(() => {
    if (user?.uid) {
        BookmarkService.getUserBookmarks(user.uid).then(setBookmarks);
        // Fetch profile
        const fetchProfile = async () => {
             const userDoc = await getDoc(doc(db, 'users', user.uid));
             if (userDoc.exists()) {
                 const data = userDoc.data();
                 setUserName(data.name || '');
                 setRole(data.role || 'Student');
                 setField(data.field || 'Cardiology');
                 setInstitute(data.institute || '');
                 const premVal = data.isPremium ?? data.IsPremium;
                 setIsPremiumLocally(premVal === true || premVal === 'true' || premVal === 'True');
             }
        };
        fetchProfile();
    }
  }, [user]);

  const saveProfile = async () => {
      setLoading(true);
      try {
        await setDoc(doc(db, 'users', user.uid), { name: userName, role, field, institute }, { merge: true });
        alert('Profile updated!');
      } catch (err: any) {
        console.error("Save profile error:", err);
        alert(`Could not save profile: ${err.message || 'Unknown error'}`);
      }
      setLoading(false);
  };

  const handleRemoveBookmark = async (bookmarkId: string) => {
      setBookmarks(prev => prev.filter(b => b.id !== bookmarkId));
      try {
        await BookmarkService.unbookmarkItem(bookmarkId);
      } catch (err) {
        console.error("Could not remove bookmark", err);
        // re-fetch bookmarks if failed
        BookmarkService.getUserBookmarks(user.uid).then(setBookmarks);
      }
  };

  const handleActivatePremium = async () => {
    if (!activationInput.trim()) {
      alert("Please enter a valid License Key.");
      return;
    }
    setIsActivating(true);
    try {
      const response = await fetch('/api/billing/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uid: user.uid,
          licenseKey: activationInput.trim()
        })
      });

      const resData = await response.json();
      if (response.ok && resData.success) {
        await setDoc(doc(db, 'users', user.uid), { 
          isPremium: true,
          premiumActivatedAt: new Date().toISOString(),
          lemonSqueezyLicenseKey: activationInput.trim()
        }, { merge: true });

        setIsPremiumLocally(true);
        alert(resData.message || "Your QrS Premium subscription has been successfully activated! Thank you!");
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        alert(resData.error || "Failed to activate premium. Please check your receipt parameters.");
      }
    } catch (err: any) {
      console.error(err);
      alert("Connection or verification fallback failed. Please check your network and try again.");
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 p-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <button onClick={onBack} className="p-3 rounded-2xl bg-white/5 text-slate-500 hover:text-brand-teal transition-all border border-white/5">
            <ChevronLeft className="w-6 h-6" />
          </button>
          <h2 className="text-3xl font-black text-white italic tracking-tighter uppercase leading-none">My Account</h2>
        </div>
        <button 
          onClick={async () => {
            localStorage.clear();
            if ('serviceWorker' in navigator) {
              const registrations = await navigator.serviceWorker.getRegistrations();
              for(let registration of registrations) {
                await registration.unregister();
              }
            }
            window.location.reload();
          }}
          className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-black uppercase text-slate-300 hover:text-brand-teal hover:bg-white/10 transition-all flex items-center gap-2"
        >
          <span>Sync Settings</span>
        </button>
      </div>

      <div className="bg-[#101012] border border-white/5 rounded-3xl p-8 space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-brand-teal/20 flex items-center justify-center text-brand-teal font-black text-2xl uppercase">
            {userName ? userName.charAt(0) : (user?.email?.charAt(0) || 'U')}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-white font-black text-xl">{userName || 'Set Your Name'}</p>
              {isPremiumLocally && (
                <span className="flex items-center gap-1 text-[10px] font-black bg-gradient-to-r from-amber-400 to-amber-600 text-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                  <Crown className="w-3 h-3 fill-black" /> PRO
                </span>
              )}
            </div>
            <p className="text-slate-400 font-bold text-sm mb-1">{user?.email}</p>
            <div className="flex items-center gap-2 flex-wrap">
                <p className="text-brand-teal font-black uppercase text-xs">{role}</p>
                <span className="text-slate-700">•</span>
                <p className="text-brand-light font-black uppercase text-xs">{field}</p>
                <span className="text-slate-700">•</span>
                <p className="text-slate-500 text-xs font-bold uppercase">{institute || 'No institute set'}</p>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
               <User className="w-4 h-4" /> Name
            </label>
            <input 
              type="text" 
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white font-bold"
              placeholder="Enter your name"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <User className="w-4 h-4" /> Role
              </label>
              <select 
                value={role} 
                onChange={(e) => setRole(e.target.value)}
                className="w-full p-4 bg-black border border-brand-teal/50 rounded-xl text-white font-bold"
              >
                <option className="bg-black text-white">Student</option>
                <option className="bg-black text-white">Resident</option>
                <option className="bg-black text-white">Faculty</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <User className="w-4 h-4" /> Field
              </label>
              <select 
                value={field} 
                onChange={(e) => setField(e.target.value)}
                className="w-full p-4 bg-black border border-brand-teal/50 rounded-xl text-white font-bold"
              >
                <option className="bg-black text-white">Cardiology</option>
                <option className="bg-black text-white">Internal Medicine</option>
                <option className="bg-black text-white">Gastroenterology</option>
                <option className="bg-black text-white">Pulmonology</option>
                <option className="bg-black text-white">Neurology</option>
                <option className="bg-black text-white">Other</option>
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
               <Building className="w-4 h-4" /> Institute
            </label>
            <input 
              type="text" 
              value={institute}
              onChange={(e) => setInstitute(e.target.value)}
              className="w-full p-4 bg-white/5 border border-white/10 rounded-xl text-white font-bold"
              placeholder="Enter your institute"
            />
          </div>
        </div>

        <div className="space-y-4">
          <button onClick={saveProfile} disabled={loading} className="w-full py-4 bg-brand-teal text-black rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-white transition-all disabled:opacity-50">
            <Save className="w-5 h-5" /> {loading ? 'Saving...' : 'Save Profile'}
          </button>
          
          {isPremiumLocally ? (
            <div className="w-full py-4 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2">
              <Crown className="w-5 h-5 fill-amber-400" /> Active QrS Premium Access
            </div>
          ) : (
            <div className="space-y-3 bg-white/5 border border-white/5 rounded-2xl p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs font-black text-amber-500 uppercase tracking-wider">Unlock QrS Premium Upgrade</span>
                <a 
                  href={`https://synapti-flash.lemonsqueezy.com/checkout/buy/06b26b16-5799-42ef-9444-298c3bf2001e?checkout[email]=${encodeURIComponent(user?.email || '')}&checkout[custom][user_id]=${encodeURIComponent(user?.uid || '')}`} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[10px] text-brand-teal hover:underline font-bold uppercase tracking-wider"
                >
                  Get Checkout Link &rarr;
                </a>
              </div>
              <div className="flex gap-2">
                <button 
                  className={`flex-1 py-1.5 rounded-lg text-xs font-black uppercase tracking-wide transition-all bg-amber-500 text-black`}
                >
                  License Key
                </button>
              </div>
              <div className="flex gap-2 mt-2">
                <input 
                  type="text"
                  placeholder="Enter License Key (e.g. LSQ-...)"
                  value={activationInput}
                  onChange={(e) => setActivationInput(e.target.value)}
                  className="flex-1 px-3 py-2 bg-black border border-white/10 rounded-lg text-xs font-bold text-white focus:border-amber-500 focus:outline-none"
                />
                <button 
                  onClick={handleActivatePremium}
                  disabled={isActivating}
                  className="px-4 py-2 bg-gradient-to-r from-amber-400 to-amber-600 hover:from-white hover:to-white text-black text-xs font-black rounded-lg uppercase tracking-wider transition-all disabled:opacity-50"
                >
                  {isActivating ? "Verifying..." : "Activate"}
                </button>
              </div>
              <p className="text-[10px] text-slate-500 mt-2">
                Enter your <strong>License Key</strong> from your email receipt to securely activate.
              </p>
            </div>
          )}

          <button onClick={() => {
            auth.signOut().then(() => window.location.reload());
          }} className="w-full py-4 bg-red-500/10 text-red-500 rounded-xl font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-red-500/20 transition-all">
            Sign Out
          </button>
        </div>
        
        <div className="pt-6 border-t border-white/10 space-y-4">
             <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
               <BookmarkIcon className="w-4 h-4" /> Bookmarks / Saved
             </h3>
             {bookmarks.map(b => (
                 <div key={b.id} className="p-4 bg-white/5 rounded-xl border border-white/5 text-white flex justify-between items-center group">
                    <div>
                        <p className="font-bold">{b.title}</p>
                        <p className="text-xs text-slate-500">{b.itemType}</p>
                    </div>
                    <button 
                       onClick={() => b.id && handleRemoveBookmark(b.id)}
                       className="p-2 rounded-lg bg-black/50 text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-400"
                    >
                       <Trash2 className="w-4 h-4" />
                    </button>
                 </div>
             ))}
             {bookmarks.length === 0 && (
                 <p className="text-sm text-slate-500 py-4 italic">No bookmarks saved yet.</p>
             )}
        </div>
      </div>
    </div>
  );
}
