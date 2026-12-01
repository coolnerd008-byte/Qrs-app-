import { Storage } from "@google-cloud/storage";
import fs from "fs";

async function listGCS() {
  const bucketName = "gen-lang-client-0094673033.firebasestorage.app";
  const storage = new Storage();
  const bucket = storage.bucket(bucketName);

  console.log(`Checking bucket: ${bucketName}`);

  const files = ['database/mannequin_cases.json', 'database/respiratory_cases.json'];
  
  for (const filePath of files) {
    try {
      const file = bucket.file(filePath);
      const [exists] = await file.exists();
      if (exists) {
        const [content] = await file.download();
        console.log(`--- ${filePath} ---`);
        console.log(content.toString('utf8'));
      } else {
        console.log(`${filePath} does not exist.`);
      }
    } catch (e) {
      console.error(`Error reading ${filePath}:`, e.message);
    }
  }
}

listGCS();
