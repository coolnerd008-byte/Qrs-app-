import fs from 'fs';
import path from 'path';

function walkDir(dir, callback) {
    fs.readdirSync(dir).forEach(f => {
        let root = path.join(dir, f);
        if (fs.statSync(root).isDirectory()) {
            walkDir(root, callback);
        } else {
            callback(root);
        }
    });
}

walkDir('./src', (filePath) => {
    if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
        let content = fs.readFileSync(filePath, 'utf8');
        let oldContent = content;

        content = content.replace(/import\s+{([^}]+)}\s+from\s+'(?:\.\/|\.\.\/)lib\/firebase';/g, (match, importsStr) => {
            const imports = importsStr.split(',').map(s => s.trim()).filter(Boolean);
            const dbAuthStorage = [];
            const firestore = [];
            const storageAPI = [];
            const authAPI = [];

            imports.forEach(i => {
                if (['db', 'auth', 'storage'].includes(i)) dbAuthStorage.push(i);
                else if (['doc','collection','addDoc','updateDoc','setDoc','getDoc','getDocs','query','where','orderBy','limit','serverTimestamp','onSnapshot','deleteDoc'].includes(i)) firestore.push(i);
                else if (['ref','uploadBytes','uploadString','getDownloadURL'].includes(i)) storageAPI.push(i);
                else if (['getAuth','signInWithPopup','GoogleAuthProvider','onAuthStateChanged','signOut'].includes(i)) authAPI.push(i);
            });

            const relPathStr = match.includes('../') ? '../lib/firebase' : './lib/firebase';
            let res = [];
            if (dbAuthStorage.length > 0) res.push(`import { ${dbAuthStorage.join(', ')} } from '${relPathStr}';`);
            if (firestore.length > 0) res.push(`import { ${firestore.join(', ')} } from 'firebase/firestore';`);
            if (storageAPI.length > 0) res.push(`import { ${storageAPI.join(', ')} } from 'firebase/storage';`);
            if (authAPI.length > 0) res.push(`import { ${authAPI.join(', ')} } from 'firebase/auth';`);
            return res.join('\n');
        });

        if (content !== oldContent) {
            fs.writeFileSync(filePath, content);
        }
    }
});
