const fs = require('fs');

let data = fs.readFileSync('src/data.ts', 'utf8');

const replacements = {
  'https://upload.wikimedia.org/wikipedia/commons/4/41/St_elevation_infarction.png': 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/4/41/Posterior_infarction.png': 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/e/e0/Ventricular_Tachycardia.jpg': 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/0/0e/Pericardial_effusion_echo.jpg': 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cf/Acute_Pericarditis.png/800px-Acute_Pericarditis.png': 'https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/c/c6/Atrial_fibrillation_ECG.png': 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/4/4b/Xanthoma_tendinosum.jpg': 'https://images.unsplash.com/photo-1576091160550-2173ff9e5eb4?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/c/c1/Mitral_stenosis_long_axis.jpg': 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/c/cf/Cardiac_MRI_Late_Gadolinium_Enhancement.jpg': 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/9/9e/Ventricular_Tachycardia.png': 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/PFO_Closure.jpg/640px-PFO_Closure.jpg': 'https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/b/b5/Coronary_angiography_showing_3-vessel_disease.jpg': 'https://images.unsplash.com/photo-1551076805-e1869033e561?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/e/e0/Wellens_syndrome_ECG.jpg': 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/9/9e/LBBB.jpg': 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/6/6e/Hypertrophic_cardiomyopathy_echocardiographie.jpg': 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/5/53/Aortic_dissection_-_axial_CT.jpg': 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/b/b3/PE-CT.jpg': 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d4/Myocardial_Perfusion_Scan.jpg/1200px-Myocardial_Perfusion_Scan.jpg': 'https://images.unsplash.com/photo-1516549655169-df83a0774514?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/e/e0/Exercise_ECG_-_ST_depression.jpg': 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?q=80&w=2000',
  'https://upload.wikimedia.org/wikipedia/commons/6/6f/Intracardiac_EGM_of_SVT.jpg': 'https://images.unsplash.com/photo-1527613426441-4da17471b66d?q=80&w=2000'
};

for (const [oldUrl, newUrl] of Object.entries(replacements)) {
  data = data.split(oldUrl).join(newUrl);
}

fs.writeFileSync('src/data.ts', data, 'utf8');
console.log("Images replaced");
