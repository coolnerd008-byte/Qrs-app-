import { useState, useEffect } from 'react';
import { ArrowLeft, Save, Edit2 } from 'lucide-react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import ReactMarkdown from 'react-markdown';
import { handleFirestoreError, OperationType } from '../lib/firestoreErrorHandler';

export function EditablePageView({ title, pageId, onBack, isAdmin: propIsAdmin }: { title: string; pageId: 'privacy' | 'pricing'; onBack: () => void; isAdmin: boolean }) {
  const isDeployed = (import.meta as any).env?.PROD || (
    typeof window !== 'undefined' && 
    window.location && 
    window.location.hostname && 
    !window.location.hostname.includes('ais-dev-') && 
    !window.location.hostname.includes('localhost') && 
    window.location.hostname !== '127.0.0.1'
  );
  const isAdmin = propIsAdmin && !isDeployed;

  const [content, setContent] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const loadContent = async () => {
      try {
        const docRef = doc(db, 'content', pageId);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setContent(docSnap.data().text || '');
        }
      } catch (e) {
        handleFirestoreError(e, OperationType.GET, `content/${pageId}`);
      }
    };
    loadContent();
  }, [pageId]);

  const saveContent = async () => {
    try {
      await setDoc(doc(db, 'content', pageId), { 
        text: content,
        updatedAt: serverTimestamp()
      });
      setIsEditing(false);
    } catch (e) {
      handleFirestoreError(e, OperationType.WRITE, `content/${pageId}`);
      alert("Failed to save.");
    }
  };

  return (
    <div className="p-10 bg-[#0A0A0A] rounded-[3rem] border border-white/10 shadow-2xl space-y-8">
      <div className="flex justify-between items-center pb-6 border-b border-white/5">
        <button onClick={onBack} className="flex items-center gap-2 text-slate-500 hover:text-brand-teal font-black uppercase tracking-widest text-[10px]">
          <ArrowLeft size={16}/> Go Back
        </button>
        <h2 className="text-2xl font-black italic text-white uppercase italic tracking-tighter">{title}</h2>
        {isAdmin && (
          <button onClick={() => isEditing ? saveContent() : setIsEditing(true)} className="px-6 py-3 bg-brand-teal text-black font-black uppercase text-[10px] tracking-widest rounded-xl transition-all hover:scale-105">
             {isEditing ? <><Save size={16} className="inline mr-2" /> Save</> : <><Edit2 size={16} className="inline mr-2" /> Edit</>}
          </button>
        )}
      </div>
      {isEditing ? (
        <textarea className="w-full h-96 p-6 bg-black rounded-2xl text-slate-200 border border-white/10 focus:border-brand-teal outline-none transition-all" value={content} onChange={(e) => setContent(e.target.value)} placeholder="Enter markdown content..." />
      ) : (
        <div className="prose prose-invert prose-headings:font-black prose-headings:uppercase prose-headings:italic prose-a:text-brand-teal max-w-none whitespace-pre-wrap">
          <ReactMarkdown>{content || 'No content yet. Click edit to add content.'}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}
