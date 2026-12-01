import { useState, useEffect } from 'react';
import fpPromise from '@fingerprintjs/fingerprintjs';

export function useFingerprint() {
  const [visitorId, setVisitorId] = useState<string | null>(null);

  useEffect(() => {
    fpPromise
      .load()
      .then(fp => fp.get())
      .then(result => setVisitorId(result.visitorId))
      .catch(console.error);
  }, []);

  return visitorId;
}
