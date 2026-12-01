import { safeGetStorage, safeSetStorage } from '../lib/storage';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { useFingerprint } from './useFingerprint';
import { getAuth, onAuthStateChanged } from 'firebase/auth';

const FREE_LIMIT = 10;
const PREMIUM_LIMIT = 999999;

export function useUsageLimit() {
  const visitorId = useFingerprint();
  const [user, setUser] = useState<any>(null);
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [usageCount, setUsageCount] = useState<number>(0);
  const [isLimitReached, setIsLimitReached] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser?.uid) {
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            const premVal = data.isPremium ?? data.IsPremium;
            const isPrem = premVal === true || premVal === 'true' || premVal === 'True';
            setIsPremium(isPrem);
          } else {
            setIsPremium(false);
          }
        } catch (error) {
          console.error("Error fetching user profile:", error);
          setIsPremium(false);
        }
      } else {
        setIsPremium(false);
      }
    });
    return unsubscribe;
  }, []);

  const limit = isPremium ? PREMIUM_LIMIT : FREE_LIMIT;

  const getWeekId = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
    const monday = new Date(d.setDate(diff));
    return monday.toISOString().split('T')[0]; // YYYY-MM-DD
  };

  useEffect(() => {
    async function checkUsage() {
      if (!visitorId) return;

      setLoading(true);
      const weekId = getWeekId();
      const cacheKey = `usage_cache_${visitorId}_${weekId}`;
      const cached = safeGetStorage(cacheKey);
      
      if (cached) {
        const { count, timestamp } = JSON.parse(cached);
        // Hybrid mode: Cache usage generously to prevent Firebase hits since limits are high
        if (Date.now() - timestamp < 86400000) { // 24 hour cache
          setUsageCount(count);
          setIsLimitReached(count >= limit);
          setLoading(false);
          return;
        }
      }
      
      // We check BOTH visitorId and user.uid if available
      const idsToCheck = [visitorId];
      if (user?.uid) idsToCheck.push(user.uid);

      let maxCount = 0;

      for (const id of idsToCheck) {
        const usageRef = doc(db, 'usage_tracking', `${id}_${weekId}`);
        try {
          const snap = await getDoc(usageRef);
          if (snap.exists()) {
            const data = snap.data();
            if (data.count > maxCount) maxCount = data.count;
          }
        } catch (e) {
          console.error(`Error checking usage for ${id}:`, e);
        }
      }

      setUsageCount(maxCount);
      setIsLimitReached(maxCount >= limit);
      try {
        safeSetStorage(cacheKey, JSON.stringify({ count: maxCount, timestamp: Date.now() }));
      } catch (e) {
        // Ignore
      }
      setLoading(false);
    }

    checkUsage();
  }, [visitorId, user, limit]);

  const incrementUsage = async (amount: number = 1) => {
    if (!visitorId) return;

    const weekId = getWeekId();
    const idsToIncrement = [visitorId];
    if (user?.uid) idsToIncrement.push(user.uid);

    const newCount = usageCount + amount;
    setUsageCount(newCount);
    if (newCount >= limit) setIsLimitReached(true);

    for (const id of idsToIncrement) {
      const usageRef = doc(db, 'usage_tracking', `${id}_${weekId}`);
      try {
        await setDoc(usageRef, {
          count: newCount,
          lastUpdated: serverTimestamp(),
          id,
          weekId
        }, { merge: true });
      } catch (e) {
        console.error(`Error incrementing usage for ${id}:`, e);
      }
    }
  };

  return { usageCount, isLimitReached, incrementUsage, loading, limit, isPremium };
}

