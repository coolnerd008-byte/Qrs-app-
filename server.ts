import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { Storage } from "@google-cloud/storage";
import { GoogleGenAI } from "@google/genai";
import multer from "multer";

async function startServer() {
  const app = express();

  const PORT = 3000;

  // Load Google Cloud Storage Bucket dynamically
  let bucketName = "gen-lang-client-0094673033.firebasestorage.app";
  try {
    const configPath = path.join(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      if (config.storageBucket) {
        bucketName = config.storageBucket;
      }
    }
  } catch (e) {
    console.warn("Could not read firebase-applet-config.json for GCS storage bucket:", e);
  }

  const gcsInstance = new Storage();
  const gcsBucket = gcsInstance.bucket(bucketName);

  // Helper helper to upload a buffer to GCS
  const uploadToGCS = async (filePath: string, buffer: Buffer, mimeType: string): Promise<string | null> => {
    try {
      const gcsFile = gcsBucket.file(filePath);
      await gcsFile.save(buffer, {
        metadata: { contentType: mimeType }
      });
      
      // Attempt to make public, but ignore errors if uniform bucket-level access is on
      try {
        await gcsFile.makePublic();
      } catch (e) {}

      console.log(`[GCS Server Upload] Uploaded ${filePath} to bucket ${bucketName}`);
      return `https://storage.googleapis.com/${bucketName}/${filePath}`;
    } catch (err: any) {
      console.log(`[GCS Fallback] GCS upload unsuccessful (Bucket: ${bucketName}). Local file storage will be utilized as backup.`);
      return null;
    }
  };

  // Helper to read JSON from GCS
  const readJSONFromGCS = async (filePath: string): Promise<any | null> => {
    try {
      const gcsFile = gcsBucket.file(filePath);
      const [exists] = await gcsFile.exists();
      if (!exists) return null;
      const [content] = await gcsFile.download();
      return JSON.parse(content.toString('utf8'));
    } catch (err: any) {
      console.log(`[GCS Fallback] GCS read unsuccessful for ${filePath}. Local JSON storage will be utilized as backup.`);
      return null;
    }
  };

  // Helper to write JSON to GCS
  const writeJSONToGCS = async (filePath: string, data: any): Promise<boolean> => {
    try {
      const gcsFile = gcsBucket.file(filePath);
      const jsonStr = JSON.stringify(data, null, 2);
      await gcsFile.save(jsonStr, {
        metadata: { contentType: 'application/json' }
      });
      return true;
    } catch (err: any) {
      console.log(`[GCS Fallback] GCS write unsuccessful for ${filePath}. Local JSON storage will be utilized as backup.`);
      return false;
    }
  };

  // Automatically sync local uploaded cases from the workspace to GCS on server start
  const syncLocalUploadsToGCS = async () => {
    try {
      console.log("[Sync Startup] Checking for local mannequin and respiratory cases to upload/sync to GCS...");
      
      const uploadsDir = path.join(process.cwd(), "uploads");
      
      // 1. Mannequin Cases
      const localMannequinPath = path.join(uploadsDir, "mannequin_cases.json");
      if (fs.existsSync(localMannequinPath)) {
        console.log("[Sync Mannequin] Found local mannequin_cases.json. Merging with GCS database...");
        let localData: any = {};
        try {
          const rawLocal = await fs.promises.readFile(localMannequinPath, "utf-8");
          localData = JSON.parse(rawLocal);
        } catch (err) {
          console.error("[Sync Mannequin] Local file read error:", err);
        }
        
        let gcsData = await readJSONFromGCS("database/mannequin_cases.json");
        if (!gcsData) gcsData = {};
        
        // Merge - local uploaded cases take priority/merge key-by-key
        const mergedData = { ...gcsData, ...localData };
        
        await writeJSONToGCS("database/mannequin_cases.json", mergedData);
        // Save the merged data back to disk so we have a synced mirrored local copy
        await fs.promises.writeFile(localMannequinPath, JSON.stringify(mergedData, null, 2), "utf-8");
        console.log(`[Sync Mannequin] GCS and local mannequin cases synced successfully. Total cases: ${Object.keys(mergedData).length}`);
      }
      
      // 2. Respiratory Cases
      const localRespiratoryPath = path.join(uploadsDir, "respiratory_cases.json");
      if (fs.existsSync(localRespiratoryPath)) {
        console.log("[Sync Respiratory] Found local respiratory_cases.json. Merging with GCS database...");
        let localData: any = {};
        try {
          const rawLocal = await fs.promises.readFile(localRespiratoryPath, "utf-8");
          localData = JSON.parse(rawLocal);
        } catch (err) {
          console.error("[Sync Respiratory] Local file read error:", err);
        }
        
        let gcsData = await readJSONFromGCS("database/respiratory_cases.json");
        if (!gcsData) gcsData = {};
        
        // Merge
        const mergedData = { ...gcsData, ...localData };
        
        await writeJSONToGCS("database/respiratory_cases.json", mergedData);
        // Save the merged data back to disk as well
        await fs.promises.writeFile(localRespiratoryPath, JSON.stringify(mergedData, null, 2), "utf-8");
        console.log(`[Sync Respiratory] GCS and local respiratory cases synced successfully. Total cases: ${Object.keys(mergedData).length}`);
      }
    } catch (e) {
      console.error("[Sync Error] Failed to auto-sync local cases to GCS:", e);
    }
  };

  // Trigger sync in the background on startup
  syncLocalUploadsToGCS();

  // Configure JSON parser and URL-encoded parser with high limits for base64 uploads
  app.use(express.json({ limit: "100mb" }));
  app.use(express.urlencoded({ limit: "100mb", extended: true }));

  // Global CORS Middleware to support sandboxed preview iframes on AI Studio
  app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With, Range");
    res.setHeader("Access-Control-Expose-Headers", "Content-Range, Content-Length, Accept-Ranges");
    if (req.method === "OPTIONS") {
      return res.sendStatus(200);
    }
    next();
  });

  // Ensure uploads directory exists and serve it statically
  const uploadsDir = path.join(process.cwd(), "uploads");
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use("/uploads", express.static(uploadsDir));

  // Configure multer memory storage for Web Share Target
  const storage = multer.memoryStorage();
  const multerUpload = multer({ storage: storage });

  let serverSharedData: {
    title: string;
    text: string;
    url: string;
    mediaBuffer?: Buffer;
    mediaMimeType?: string;
    timestamp: number;
  } | null = null;

  // POST /share-target endpoint to handle direct Android PWA sharing
  app.post("/share-target", multerUpload.single("media"), (req: any, res: any) => {
    try {
      const title = (req.body.title || "").toString();
      const text = (req.body.text || "").toString();
      const sharedUrl = (req.body.url || "").toString();
      const mediaFile = req.file;

      serverSharedData = {
        title,
        text,
        url: sharedUrl,
        mediaBuffer: mediaFile ? mediaFile.buffer : undefined,
        mediaMimeType: mediaFile ? mediaFile.mimetype : undefined,
        timestamp: Date.now()
      };

      console.log(`[Server Share Target] Received shared content via POST. Title: "${title}", Has file: ${!!mediaFile}`);

      // Redirect client to homepage with query param
      res.redirect(303, "/?incoming_share=true&source=server");
    } catch (err) {
      console.error("Error in server-side share-target handler:", err);
      res.redirect(303, "/?share_error=true");
    }
  });

  // GET endpoint to fetch server-side shared data
  app.get("/api/server-shared-data", (req: any, res: any) => {
    if (!serverSharedData) {
      return res.status(404).json({ error: "No shared data available" });
    }

    // Check if data is expired (older than 5 minutes)
    if (Date.now() - serverSharedData.timestamp > 5 * 60 * 1000) {
      serverSharedData = null;
      return res.status(404).json({ error: "Shared data expired" });
    }

    const { title, text, url, mediaBuffer, mediaMimeType } = serverSharedData;
    let fileDataUrl = "";
    
    if (mediaBuffer && mediaMimeType) {
      fileDataUrl = `data:${mediaMimeType};base64,${mediaBuffer.toString("base64")}`;
    }

    // Reset after retrieval to prevent repeated loading
    serverSharedData = null;

    res.json({
      title,
      text,
      url,
      fileDataUrl,
      hasFile: !!fileDataUrl,
    });
  });

  // Base64 file upload endpoint with GCS and local disk fallbacks
  app.post("/api/upload", async (req, res) => {
    try {
      const { dataUrl, filename } = req.body;
      if (!dataUrl) {
        return res.status(400).json({ error: "Missing dataUrl" });
      }

      // Parse dataUrl to mime and base64 string
      const matches = dataUrl.match(/^data:([A-Za-z-+\/0-9.]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        return res.status(400).json({ error: "Invalid dataUrl format" });
      }

      const mimeType = matches[1];
      const base64Data = matches[2];
      const buffer = Buffer.from(base64Data, "base64");

      // Set extension based on MIME
      let ext = "bin";
      if (mimeType.includes("image/jpeg") || mimeType.includes("image/jpg")) ext = "jpg";
      else if (mimeType.includes("image/png")) ext = "png";
      else if (mimeType.includes("image/gif")) ext = "gif";
      else if (mimeType.includes("image/webp")) ext = "webp";
      else if (mimeType.includes("audio/mpeg") || mimeType.includes("audio/mp3") || mimeType.includes("audio/wav") || mimeType.includes("audio/ogg") || mimeType.includes("audio/m4a") || mimeType.includes("audio/webm") || mimeType.includes("audio/x-m4a")) {
        if (mimeType.includes("audio/wav")) ext = "wav";
        else if (mimeType.includes("audio/ogg")) ext = "ogg";
        else if (mimeType.includes("audio/m4a") || mimeType.includes("audio/x-m4a")) ext = "m4a";
        else if (mimeType.includes("audio/webm")) ext = "webm";
        else ext = "mp3";
      } else {
        const parts = mimeType.split("/");
        if (parts.length > 1) ext = parts[1];
      }

      // Create unique safe filename
      const randSuffix = Math.random().toString(36).substring(2, 11);
      const sanitised = filename 
        ? filename.replace(/[^a-zA-Z0-9.\-_]/g, "_") 
        : `upload_${Date.now()}_${randSuffix}.${ext}`;

      const finalFilename = sanitised.endsWith(`.${ext}`) ? sanitised : `${sanitised}.${ext}`;

      // 1. Try Google Cloud Storage first
      const gcsPath = `uploads/${finalFilename}`;
      const gcsUrl = await uploadToGCS(gcsPath, buffer, mimeType);
      if (gcsUrl) {
        return res.json({ url: gcsUrl });
      }

      // 2. Local fallback if GCS fails or unconfigured
      const filePath = path.join(uploadsDir, finalFilename);
      await fs.promises.writeFile(filePath, buffer);

      const fileUrl = `/uploads/${finalFilename}`;
      console.log(`Saved uploaded file to local serverfallback: ${fileUrl}`);
      return res.json({ url: fileUrl });
    } catch (err) {
      console.error("Local upload endpoint error:", err);
      return res.status(500).json({ error: "Internal server error during upload" });
    }
  });

  // GCS Community Cases retrieval endpoint
  app.get("/api/gcs/community-cases", async (req, res) => {
    // 1. Try GCS Database
    let cases = await readJSONFromGCS("database/community_cases.json");
    if (cases) {
      return res.json(cases);
    }

    // 2. Local backup database fallback
    try {
      const localPath = path.join(uploadsDir, "community_cases.json");
      if (fs.existsSync(localPath)) {
        const raw = await fs.promises.readFile(localPath, "utf-8");
        return res.json(JSON.parse(raw));
      }
    } catch (e) {
      console.error("Failed to read local fallback community cases database:", e);
    }
    return res.json([]);
  });

  // GCS Community Cases save or update endpoint
  app.post("/api/gcs/community-cases", async (req, res) => {
    try {
      const caseData = req.body;
      const id = caseData.id;

      // Current list
      let cases = await readJSONFromGCS("database/community_cases.json");
      const localPath = path.join(uploadsDir, "community_cases.json");

      if (!cases) {
        try {
          if (fs.existsSync(localPath)) {
            const raw = await fs.promises.readFile(localPath, "utf-8");
            cases = JSON.parse(raw);
          }
        } catch (e) {}
        if (!cases) cases = [];
      }

      let savedCase: any;
      if (id) {
        const idx = cases.findIndex((c: any) => c.id === id);
        if (idx !== -1) {
          cases[idx] = {
            ...cases[idx],
            ...caseData,
            updatedAt: new Date().toISOString()
          };
          savedCase = cases[idx];
        } else {
          savedCase = {
            ...caseData,
            createdAt: new Date().toISOString()
          };
          cases.unshift(savedCase);
        }
      } else {
        const newId = `case_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
        savedCase = {
          id: newId,
          ...caseData,
          createdAt: new Date().toISOString()
        };
        cases.unshift(savedCase);
      }

      // Safe save to both GCS and local server storage
      await writeJSONToGCS("database/community_cases.json", cases);
      try {
        await fs.promises.writeFile(localPath, JSON.stringify(cases, null, 2), "utf8");
      } catch (e) {}

      return res.json(savedCase);
    } catch (e) {
      console.error("Failed to write community case on server:", e);
      return res.status(500).json({ error: "Failed to write community case" });
    }
  });

  // Clinical Assets (Image-based scenarios map)
  app.get("/api/gcs/clinical-assets", async (req, res) => {
    let assets = await readJSONFromGCS("database/clinical_assets.json");
    if (!assets) {
      try {
        const localPath = path.join(uploadsDir, "clinical_assets.json");
        if (fs.existsSync(localPath)) {
          const raw = await fs.promises.readFile(localPath, "utf-8");
          assets = JSON.parse(raw);
        }
      } catch (e) {}
    }
    return res.json(assets || {});
  });

  app.post("/api/gcs/clinical-assets", async (req, res) => {
    try {
      const { questionId, imageUrl, diagnosis, modality } = req.body;
      if (!questionId || !imageUrl) return res.status(400).json({ error: "Missing data" });

      let assets = await readJSONFromGCS("database/clinical_assets.json");
      const localPath = path.join(uploadsDir, "clinical_assets.json");

      if (!assets) {
        try {
          if (fs.existsSync(localPath)) {
            const raw = await fs.promises.readFile(localPath, "utf-8");
            assets = JSON.parse(raw);
          }
        } catch (e) {}
        if (!assets) assets = {};
      }

      assets[questionId] = imageUrl;

      await writeJSONToGCS("database/clinical_assets.json", assets);
      try {
        await fs.promises.writeFile(localPath, JSON.stringify(assets, null, 2), "utf8");
      } catch (e) {}

      return res.json({ success: true, url: imageUrl });
    } catch (e) {
      console.error("Failed to save clinical asset:", e);
      return res.status(500).json({ error: "Failed to save clinical asset" });
    }
  });

  app.post("/api/gcs/clinical-assets/delete", async (req, res) => {
    try {
      const { questionId } = req.body;
      if (!questionId) return res.status(400).json({ error: "Missing questionId" });

      let assets = await readJSONFromGCS("database/clinical_assets.json");
      const localPath = path.join(uploadsDir, "clinical_assets.json");

      if (!assets) {
        try {
          if (fs.existsSync(localPath)) {
            const raw = await fs.promises.readFile(localPath, "utf-8");
            assets = JSON.parse(raw);
          }
        } catch (e) {}
        if (!assets) assets = {};
      }

      if (assets[questionId]) {
        delete assets[questionId];
        await writeJSONToGCS("database/clinical_assets.json", assets);
        try {
          await fs.promises.writeFile(localPath, JSON.stringify(assets, null, 2), "utf8");
        } catch (e) {}
      }

      return res.json({ success: true });
    } catch (e) {
      console.error("Failed to delete clinical asset:", e);
      return res.status(500).json({ error: "Failed to delete clinical asset" });
    }
  });

  // GCS Community Cases deletion endpoint
  app.post("/api/gcs/community-cases/delete", async (req, res) => {
    try {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: "Missing id" });

      let cases = await readJSONFromGCS("database/community_cases.json");
      const localPath = path.join(uploadsDir, "community_cases.json");

      if (!cases) {
        try {
          if (fs.existsSync(localPath)) {
            const raw = await fs.promises.readFile(localPath, "utf-8");
            cases = JSON.parse(raw);
          }
        } catch (e) {}
        if (!cases) cases = [];
      }

      const filtered = cases.filter((c: any) => c.id !== id);

      // Safe save to both GCS and local server storage
      await writeJSONToGCS("database/community_cases.json", filtered);
      try {
        await fs.promises.writeFile(localPath, JSON.stringify(filtered, null, 2), "utf8");
      } catch (e) {}

      return res.json({ success: true });
    } catch (e) {
      console.error("Failed to delete community case on server:", e);
      return res.status(500).json({ error: "Failed to delete community case" });
    }
  });

  // GET deleted static cases
  app.get("/api/gcs/deleted-static-cases", async (req, res) => {
    try {
      let deletedIds = await readJSONFromGCS("database/deleted_static_cases.json");
      const localPath = path.join(uploadsDir, "deleted_static_cases.json");
      if (!deletedIds) {
        try {
          if (fs.existsSync(localPath)) {
            const raw = await fs.promises.readFile(localPath, "utf-8");
            deletedIds = JSON.parse(raw);
          }
        } catch (e) {}
        if (!deletedIds) deletedIds = [];
      }
      return res.json(deletedIds);
    } catch (e) {
      console.error("Failed to fetch deleted static cases:", e);
      return res.json([]);
    }
  });

  // POST deleted static cases (add a deleted ID)
  app.post("/api/gcs/deleted-static-cases", async (req, res) => {
    try {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: "Missing id" });

      let deletedIds = await readJSONFromGCS("database/deleted_static_cases.json");
      const localPath = path.join(uploadsDir, "deleted_static_cases.json");
      if (!deletedIds) {
        try {
          if (fs.existsSync(localPath)) {
            const raw = await fs.promises.readFile(localPath, "utf-8");
            deletedIds = JSON.parse(raw);
          }
        } catch (e) {}
        if (!deletedIds) deletedIds = [];
      }

      if (!deletedIds.includes(id)) {
        deletedIds.push(id);
      }

      await writeJSONToGCS("database/deleted_static_cases.json", deletedIds);
      try {
        await fs.promises.writeFile(localPath, JSON.stringify(deletedIds, null, 2), "utf8");
      } catch (e) {}

      return res.json({ success: true, deletedIds });
    } catch (e) {
      console.error("Failed to add deleted static case:", e);
      return res.status(500).json({ error: "Failed to add deleted static case" });
    }
  });

  app.post("/api/gcs/community-cases/wipe", async (req, res) => {
    try {
      const localPath = path.join(uploadsDir, "community_cases.json");
      const assetLocalPath = path.join(uploadsDir, "clinical_assets.json");
      const deletedLocalPath = path.join(uploadsDir, "deleted_static_cases.json");

      await writeJSONToGCS("database/community_cases.json", []);
      await writeJSONToGCS("database/clinical_assets.json", {});
      await writeJSONToGCS("database/deleted_static_cases.json", []);

      try {
        if (fs.existsSync(localPath)) await fs.promises.writeFile(localPath, "[]", "utf8");
        if (fs.existsSync(assetLocalPath)) await fs.promises.writeFile(assetLocalPath, "{}", "utf8");
        if (fs.existsSync(deletedLocalPath)) await fs.promises.writeFile(deletedLocalPath, "[]", "utf8");
      } catch (e) {}

      return res.json({ success: true });
    } catch (e) {
      console.error("Failed to wipe community cases on server:", e);
      return res.status(500).json({ error: "Failed to wipe database" });
    }
  });

  // Mannequin and Respiratory cases GCS backup endpoints
  app.get("/api/gcs/mannequin-cases", async (req, res) => {
    let gcsData = await readJSONFromGCS("database/mannequin_cases.json");
    let localData = {};
    try {
      const localPath = path.join(uploadsDir, "mannequin_cases.json");
      if (fs.existsSync(localPath)) {
        const raw = await fs.promises.readFile(localPath, "utf-8");
        localData = JSON.parse(raw);
      }
    } catch (e) {}
    const mergedData = { ...(gcsData || {}), ...localData };
    return res.json(mergedData);
  });

  app.post("/api/gcs/mannequin-cases", async (req, res) => {
    try {
      const data = req.body;
      const localPath = path.join(uploadsDir, "mannequin_cases.json");
      await writeJSONToGCS("database/mannequin_cases.json", data);
      try {
        await fs.promises.writeFile(localPath, JSON.stringify(data, null, 2), "utf8");
      } catch (e) {}
      return res.json({ success: true });
    } catch (e) {
      return res.status(500).json({ error: "Failed to save mannequin cases" });
    }
  });

  app.get("/api/gcs/respiratory-cases", async (req, res) => {
    let gcsData = await readJSONFromGCS("database/respiratory_cases.json");
    let localData = {};
    try {
      const localPath = path.join(uploadsDir, "respiratory_cases.json");
      if (fs.existsSync(localPath)) {
        const raw = await fs.promises.readFile(localPath, "utf-8");
        localData = JSON.parse(raw);
      }
    } catch (e) {}
    const mergedData = { ...(gcsData || {}), ...localData };
    return res.json(mergedData);
  });

  app.post("/api/gcs/respiratory-cases", async (req, res) => {
    try {
      const data = req.body;
      const localPath = path.join(uploadsDir, "respiratory_cases.json");
      await writeJSONToGCS("database/respiratory_cases.json", data);
      try {
        await fs.promises.writeFile(localPath, JSON.stringify(data, null, 2), "utf8");
      } catch (e) {}
      return res.json({ success: true });
    } catch (e) {
      return res.status(500).json({ error: "Failed to save respiratory cases" });
    }
  });

  // Image & Audio Proxy Utility (supports HTTP Range requests for flawless mobile playback)
  app.get("/api/proxy-image", async (req, res) => {
    const imageUrl = req.query.url as string;
    if (!imageUrl) {
      return res.status(400).send("No URL provided");
    }

    // If it's a GCS URL pointing to our bucket, try to stream it using the SDK
    if (imageUrl.includes(bucketName) || imageUrl.includes('storage.googleapis.com')) {
      try {
        const urlStr = imageUrl.startsWith('http') ? imageUrl : `https://${imageUrl}`;
        const urlObj = new URL(urlStr);
        let gcsPath = "";
        
        if (urlObj.hostname === 'storage.googleapis.com') {
          // Format: storage.googleapis.com/bucket-name/path/to/file
          const parts = urlObj.pathname.split('/').filter(Boolean);
          if (parts[0] === bucketName) {
            gcsPath = parts.slice(1).join('/');
          }
        } else if (urlObj.hostname.includes('firebasestorage.googleapis.com')) {
           // Format: firebasestorage.googleapis.com/v0/b/bucket-name/o/path%2Fto%2Ffile?alt=media...
           if (urlObj.pathname.includes(`/b/${bucketName}/o/`)) {
             const encodedPath = urlObj.pathname.split('/o/')[1];
             gcsPath = decodeURIComponent(encodedPath);
           }
        }

        if (gcsPath) {
          const pathsToTry = [gcsPath];
          if (gcsPath === 'sounds/normal_heart.wav') {
            pathsToTry.push('sounds/normal.wav');
          } else if (gcsPath === 'sounds/aortic_stenosis.wav') {
            pathsToTry.push('sounds/as.wav');
          } else if (gcsPath === 'sounds/mitral_regurgitation.wav') {
            pathsToTry.push('sounds/mr.wav');
          }

          let fileStreamed = false;
          for (const pathCandidate of pathsToTry) {
            try {
              const gcsFile = gcsBucket.file(pathCandidate);
              const [exists] = await gcsFile.exists();
              if (exists) {
                const [metadata] = await gcsFile.getMetadata();
                const contentType = metadata.contentType || "application/octet-stream";
                res.setHeader("Content-Type", contentType);
                res.setHeader("Cache-Control", "public, max-age=86400");
                res.setHeader("Accept-Ranges", "bytes");

                const fileSize = typeof metadata.size === 'string' ? parseInt(metadata.size, 10) : (metadata.size || 0);
                const range = req.headers.range;

                if (range) {
                  const parts = range.replace(/bytes=/, "").split("-");
                  const start = parseInt(parts[0], 10);
                  const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;
                  const chunksize = (end - start) + 1;

                  res.status(206);
                  res.setHeader("Content-Range", `bytes ${start}-${end}/${fileSize}`);
                  res.setHeader("Content-Length", chunksize);

                  const [buffer] = await gcsFile.download({ start, end });
                  res.send(buffer);
                  fileStreamed = true;
                  break;
                } else {
                  res.setHeader("Content-Length", fileSize);
                  const [buffer] = await gcsFile.download();
                  res.send(buffer);
                  fileStreamed = true;
                  break;
                }
              }
            } catch (err) {
              console.warn(`GCS Proxy trial failed for path ${pathCandidate}:`, err);
            }
          }
          if (fileStreamed) return;
        }
      } catch (e) {
        console.error("GCS Proxy SDK attempt failed:", e);
      }
    }

    try {
      // Common headers to bypass anti-hotlinking
      const commonHeaders: Record<string, string> = {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "audio/*,video/*,image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Cache-Control": "no-cache",
        "Pragma": "no-cache"
      };

      if (req.headers.range) {
        commonHeaders["Range"] = req.headers.range;
      }

      // Try with referer from the image origin itself (often bypasses hotlink checks)
      let response = await fetch(imageUrl, {
        headers: {
          ...commonHeaders,
          "Referer": new URL(imageUrl).origin
        }
      });

      // If that fails, try without a referer
      if (!response.ok && response.status !== 206) {
        response = await fetch(imageUrl, {
          headers: commonHeaders
        });
      }

      if (!response.ok && response.status !== 206) {
        // Log the failure for debugging
        console.error(`Proxy failed for ${imageUrl}: ${response.status} ${response.statusText}`);
        
        // Return 404 rather than redirecting to an image placeholder for audio resources
        const isAudio = imageUrl.endsWith('.wav') || imageUrl.endsWith('.mp3') || imageUrl.includes('sounds/');
        if (isAudio) {
          return res.status(response.status || 404).send("Audio file unavailable");
        }

        // Return a placeholder rather than a hard failure
        const fileName = (imageUrl.split('/').pop() || 'Image').split('.')[0].replace(/_/g, ' ');
        const placeholderUrl = `https://placehold.co/800x600/1e293b/94a3b8?text=${encodeURIComponent(fileName)}+%0A(Image+Unavailable)`;
        return res.redirect(placeholderUrl);
      }

      const contentType = response.headers.get("content-type");
      if (contentType) res.setHeader("Content-Type", contentType);
      res.setHeader("Cache-Control", "public, max-age=86400"); // Cache for 24h
      res.setHeader("Accept-Ranges", "bytes");

      if (response.headers.get("content-range")) {
        res.setHeader("Content-Range", response.headers.get("content-range")!);
      }
      if (response.headers.get("content-length")) {
        res.setHeader("Content-Length", response.headers.get("content-length")!);
      }

      res.status(response.status);

      const arrayBuffer = await response.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (error) {
      console.error("Proxy error for URL:", imageUrl, error);
      res.status(500).send("Internal proxy error");
    }
  });

  // Verify Lemon Squeezy License Key
  app.post("/api/billing/activate", async (req, res) => {
    try {
      const { licenseKey, uid } = req.body;
      if (!uid) {
        return res.status(400).json({ error: "User login/UID is required to activate premium status." });
      }

      const activationInput = (licenseKey || "").trim();
      if (!activationInput) {
        return res.status(400).json({ error: "Please enter your Lemon Squeezy License Key." });
      }

      console.log(`[Billing Server] Verifying license key for user ${uid}`);

      try {
        const validateResponse = await fetch("https://api.lemonsqueezy.com/v1/licenses/validate", {
          method: "POST",
          headers: {
            "Accept": "application/json",
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            license_key: activationInput
          })
        });

        if (validateResponse.ok) {
          const data = await validateResponse.json() as any;
          if (data.valid) {
            return res.json({ 
              success: true, 
              message: "License Key verified successfully!",
              details: {
                status: data.license_key?.status,
                key: data.license_key?.key
              }
            });
          } else {
            return res.status(400).json({ 
              error: data.error || "This License Key is inactive, expired, or invalid. Please check and try again." 
            });
          }
        } else {
          const errData = await validateResponse.text();
          console.error(`[Billing Server] Lemon Squeezy validate failed:`, errData);
          return res.status(400).json({ error: "Failed to verify License Key with Lemon Squeezy. Please ensure it is typed correctly." });
        }
      } catch (err: any) {
        console.error("[Billing Server Error] License check failed:", err);
        return res.status(500).json({ error: "License validation service is temporarily unreachable." });
      }

    } catch (e: any) {
      console.error("[Billing Endpoint Error]:", e);
      return res.status(500).json({ error: "Unhandled internal billing validation failure." });
    }
  });

  // Gemini Proxy
  app.post("/api/gemini/generateContent", async (req, res) => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent(req.body);
      res.json({ text: response.text });
    } catch (e: any) {
      console.error("[Gemini Proxy Error]:", e);
      if (e.status === 429 || e.message?.includes('429') || e.message?.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({ error: "Your project has exceeded its monthly spending cap for the Gemini API. Please check your billing settings." });
      } else {
        res.status(500).json({ error: e.message || "Internal server error." });
      }
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Test Audio Access
  app.get("/api/test-audio-read", async (req, res) => {
    try {
      const gcsFile = gcsBucket.file("sounds/normal_heart.wav");
      const [exists] = await gcsFile.exists();
      if (!exists) return res.status(404).json({ error: "File not found" });
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
