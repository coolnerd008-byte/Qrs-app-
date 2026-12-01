import fs from 'fs';
let content = fs.readFileSync('src/components/WaveformStation.tsx', 'utf-8');

// replace useState
content = content.replace(
  "const [isAddingCase, setIsAddingCase] = useState(false);",
  "const [editingCaseId, setEditingCaseId] = useState<string | null>(null);\n  const [isAddingCase, setIsAddingCase] = useState(false);"
);

// replace handleAddCase
content = content.replace(
  "const caseData = {\n        name: newCase.name",
  `if (editingCaseId) {
        await updateDoc(doc(db, 'communityCases', editingCaseId), {
          name: newCase.name,
          vignette: newCase.candidateTask,
          diagnosis: newCase.keyPoints.filter(k => k.trim()).join('\\n'),
          waveformType: newCase.waveformType,
          vitals: { hr: newCase.hr, bp: newCase.bp },
          keyPoints: newCase.keyPoints.filter(k => k.trim()),
          ...(finalUrl ? { imageUrls: [finalUrl] } : {}),
        });
      } else {
        const caseData = {
        name: newCase.name`
);

content = content.replace(
  "await addDoc(collection(db, 'communityCases'), caseData);",
  "await addDoc(collection(db, 'communityCases'), caseData);\n      }"
);

// reset editingCaseId
content = content.replace(
  "setIsAddingCase(false);",
  "setIsAddingCase(false);\n      setEditingCaseId(null);"
);

content = content.replace(
  "handleFirestoreError(e, OperationType.CREATE, 'communityCases');",
  "handleFirestoreError(e, editingCaseId ? OperationType.UPDATE : OperationType.CREATE, 'communityCases');"
);

// handle new case title
content = content.replace(
  '<h3 className="text-xl font-black text-white uppercase italic">New Tracing Case</h3>',
  '<h3 className="text-xl font-black text-white uppercase italic">{editingCaseId ? "Edit Tracing Case" : "New Tracing Case"}</h3>'
);

content = content.replace(
  '<button onClick={() => setIsAddingCase(false)}><X className="text-slate-500" /></button>',
  '<button onClick={() => { setIsAddingCase(false); setEditingCaseId(null); }}><X className="text-slate-500" /></button>'
);

content = content.replace(
  "onClick={() => setIsAddingCase(true)}",
  "onClick={() => { setEditingCaseId(null); setNewCase({ name: '', candidateTask: '', mediaUrl: '', waveformType: 'ecg_normal', hr: 75, bp: '120/80', keyPoints: ['', '', '', ''] }); setIsAddingCase(true); }}"
);

fs.writeFileSync('src/components/WaveformStation.tsx', content);
