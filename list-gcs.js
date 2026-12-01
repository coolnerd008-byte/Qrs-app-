import { Storage } from '@google-cloud/storage';

const storage = new Storage();
const bucketName = 'gen-lang-client-0094673033.firebasestorage.app';

async function listFiles() {
  try {
    const [files] = await storage.bucket(bucketName).getFiles({ prefix: 'sounds/' });
    console.log('Files under sounds/:');
    files.forEach(file => {
      console.log(`- ${file.name}`);
    });
  } catch (error) {
    console.error('Error listing files:', error);
  }
}

listFiles();
