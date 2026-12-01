import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X } from 'lucide-react';
import { getAuth, signInWithPopup, GoogleAuthProvider, OAuthProvider } from 'firebase/auth';
import { Logo } from './Logo';

export function AuthModal({ isOpen, onClose, logoUrl }: { isOpen: boolean; onClose: () => void; logoUrl: string | null }) {
  const [isLoading, setIsLoading] = useState(false);
  const [activeProvider, setActiveProvider] = useState<'google' | 'apple' | null>(null);

  const handleLogin = async (providerType: 'google' | 'apple') => {
    if (isLoading) return;
    setIsLoading(true);
    setActiveProvider(providerType);

    const auth = getAuth();
    let provider;
    if (providerType === 'google') {
      provider = new GoogleAuthProvider();
    } else {
      provider = new OAuthProvider('apple.com');
      provider.addScope('email');
      provider.addScope('name');
    }

    try {
      await signInWithPopup(auth, provider);
      onClose();
    } catch (err: any) {
      console.warn("Login attempt returned error:", err);
      if (err.code === 'auth/configuration-not-found') {
        alert("Sign-In provider requires active configuration in your Firebase project (Firebase Console > Authentication > Sign-in method).");
      } else if (err.code === 'auth/operation-not-supported-in-this-environment') {
        alert("Popups are restricted inside this preview environment. Please click the 'Open in new tab' button at the top right of this screen to open the app and sign in.");
      } else {
        alert(`Authentication failed: ${err.message || err}`);
      }
    } finally {
      setIsLoading(false);
      setActiveProvider(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 backdrop-blur-sm bg-black/50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-[#0A0A0A] border border-white/10 rounded-[2.5rem] p-10 w-full max-w-md flex flex-col items-center shadow-2xl relative"
          >
            <button 
              onClick={onClose} 
              disabled={isLoading}
              className="absolute top-6 right-6 p-2 hover:bg-white/5 rounded-full text-slate-500 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            
            <div className="my-4">
              <Logo src={logoUrl} showText={false} className="w-20 h-20" />
            </div>
            
            <h2 className="text-xl font-black text-white uppercase tracking-widest text-center mb-6">Comprehensive Cardiac Companion</h2>

            <div className="w-full space-y-4">
              <button 
                onClick={() => handleLogin('google')}
                disabled={isLoading}
                className="w-full py-4 bg-[#40E0D0] disabled:bg-slate-700 disabled:text-slate-400 text-black rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-[#40E0D0]/10"
              >
                {isLoading && activeProvider === 'google' ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-black border-t-transparent animate-spin"></span>
                    Signing In...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.866-3.577-7.866-8s3.536-8 7.866-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C17.955 2.192 15.34 1 12.24 1 6.05 1 1.05 6.05 1.05 12.25s5 11.25 11.19 11.25c6.46 0 10.74-4.504 10.74-10.925 0-.738-.078-1.3-.174-1.86l-10.566-.43z" />
                    </svg>
                    Sign In with Google
                  </>
                )}
              </button>

              <button 
                onClick={() => handleLogin('apple')}
                disabled={isLoading}
                className="w-full py-4 bg-white hover:bg-slate-100 disabled:bg-slate-700 disabled:text-slate-400 text-black rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 shadow-lg shadow-white/5"
              >
                {isLoading && activeProvider === 'apple' ? (
                  <>
                    <span className="w-4 h-4 rounded-full border-2 border-black border-t-transparent animate-spin"></span>
                    Signing In...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                      <path d="M12 2C11.38 2 10.19 2.76 9.4 3.7c-.83.98-1.07 2.21-.92 2.87.81.06 1.94-.48 2.68-1.39.71-.87 1.05-1.92.84-3.18M18.8 13.9c-.04-2.8 2.28-4.14 2.38-4.21-1.31-1.92-3.34-2.18-4.06-2.23-1.73-.18-3.38 1.01-4.26 1.01-.88 0-2.25-.99-3.7-.96-1.91.03-3.66 1.11-4.64 2.81-1.98 3.44-.51 8.52 1.41 11.31.94 1.36 2.05 2.87 3.52 2.81 1.42-.06 1.96-.92 3.68-.92s2.21.92 3.69.9c1.5-.03 2.47-1.37 3.4-2.73 1.08-1.57 1.52-3.09 1.55-3.17-.03-.01-2.93-1.12-2.97-4.52z" />
                    </svg>
                    Sign In with Apple
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
