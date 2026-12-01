import fs from 'fs';
let content = fs.readFileSync('src/components/WaveformStation.tsx', 'utf-8');

const splitted = content.split('\n');
for (let i=0; i<splitted.length; i++) {
  if (splitted[i].includes('deleteCase(scen.id)')) {
    let start = i;
    while(start > 0 && !splitted[start].includes('<button ')) start--;
    let before = start;
    while(before > 0 && !splitted[before].includes('{scen.isCommunity')) before--;
    
    let end = i;
    while(end < splitted.length && !splitted[end].includes(')}')) end++;
    
    console.log("Replacing from " + before + " to " + end);

    const replacement = [
      '                        {scen.isCommunity && (auth.currentUser?.uid === scen.visitorId || isAdmin) && (',
      '                          <div className="flex gap-2">',
      '                            <button ',
      '                              onClick={(e) => { e.stopPropagation(); deleteCase(scen.id); }}',
      '                              className="p-1 px-2 border border-rose-500/30 bg-rose-500/10 text-rose-500 rounded-lg hover:bg-rose-500/30 transition-all hover:scale-110 active:scale-95 z-20"',
      '                            >',
      '                              <Trash2 size={12} />',
      '                            </button>',
      '                            <button ',
      '                              onClick={(e) => { ',
      '                                e.stopPropagation(); ',
      '                                setEditingCaseId(scen.id);',
      '                                setNewCase({',
      '                                  name: scen.name,',
      '                                  candidateTask: scen.vignette || scen.candidateTask || "",',
      '                                  mediaUrl: scen.imageUrls?.[0] || scen.mediaUrl || "",',
      '                                  waveformType: scen.waveformType || "ecg_normal",',
      '                                  hr: scen.vitals?.hr || scen.hr || 75,',
      '                                  bp: scen.vitals?.bp || scen.bp || "120/80",',
      '                                  keyPoints: scen.keyPoints?.concat(["", "", "", ""]).slice(0, 4) || ["", "", "", ""]',
      '                                });',
      '                                setIsAddingCase(true);',
      '                              }}',
      '                              className="p-1 px-2 border border-brand-teal/30 bg-brand-teal/10 text-brand-teal rounded-lg hover:bg-brand-teal/30 transition-all hover:scale-110 active:scale-95 z-20"',
      '                            >',
      '                              <Edit3 size={12} />',
      '                            </button>',
      '                          </div>',
      '                        )}'
    ];
    
    splitted.splice(before, end - before + 1, ...replacement);
    break;
  }
}

fs.writeFileSync('src/components/WaveformStation.tsx', splitted.join('\n'));
