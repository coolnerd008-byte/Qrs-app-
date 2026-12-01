import { Storage } from '@google-cloud/storage';

const storage = new Storage();
const bucketName = 'gen-lang-client-0094673033.firebasestorage.app';

const paths = [
  'sounds/normal_heart.wav',
  'sounds/aortic_stenosis.wav',
  'sounds/mitral_regurgitation.wav',
  'sounds/aortic_regurgitation.wav',
  'sounds/mitral_stenosis.wav',
  'sounds/vsd_sounds.wav',
  'sounds/asd_sounds.wav',
  'sounds/normal.wav',
  'sounds/as.wav',
  'sounds/mr.wav',
];

async function testGet() {
  for (const path of paths) {
    try {
      const gcsFile = storage.bucket(bucketName).file(path);
      const [exists] = await gcsFile.exists();
      console.log(`${path} exists: ${exists}`);
    } catch (e) {
      console.log(`${path} error: ${e.message}`);
    }
  }
}

testGet();
