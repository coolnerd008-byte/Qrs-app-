import { initializeApp } from 'firebase/app';
import { initializeFirestore, collection, getDocs } from 'firebase/firestore';
import fs from 'fs';

const firebaseConfig = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(firebaseConfig);
const db = initializeFirestore(app, {}, firebaseConfig.firestoreDatabaseId);

async function checkDocs() {
  try {
    console.log("Checking collection 'mannequinCases'...");
    const snap1 = await getDocs(collection(db, 'mannequinCases'));
    snap1.forEach(doc => {
      console.log(`- mannequinCase: ${doc.id} -> ${JSON.stringify(doc.data())}`);
    });

    console.log("Checking collection 'respiratoryCases'...");
    const snap2 = await getDocs(collection(db, 'respiratoryCases'));
    snap2.forEach(doc => {
      console.log(`- respiratoryCase: ${doc.id} -> ${JSON.stringify(doc.data())}`);
    });
  } catch (error) {
    console.error("Error reading Firestore docs:", error);
  }
}

checkDocs();
