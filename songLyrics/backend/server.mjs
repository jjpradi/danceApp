import express from "express";
import multer from "multer";
import fs from "fs";
import crypto from "crypto";
import axios from "axios";
import dotenv from "dotenv";
import cors from "cors";
import FormData from "form-data";
import path from "path";

dotenv.config();

const app = express();

app.use(cors());

// Ensure uploads directory exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}
const upload = multer({ dest: uploadsDir });

// Remove static song map. We'll use YouTube Data API for dynamic search.

app.post("/recognize", upload.single("audio"), async (req, res) => {
  let filePath = null;
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file uploaded" });
    }
    filePath = req.file.path;
    const buffer = fs.readFileSync(filePath);

    const timestamp = Math.floor(Date.now() / 1000);
    const stringToSign = `POST\n/v1/identify\n${process.env.ACCESS_KEY}\naudio\n1\n${timestamp}`;
    const signature = crypto
      .createHmac("sha1", process.env.ACCESS_SECRET)
      .update(stringToSign)
      .digest("base64");

console.log(stringToSign)

console.log(signature)

    const formData = new FormData();
    formData.append("sample", buffer, {
      filename: req.file.originalname || "audio.wav",
      contentType: req.file.mimetype || "audio/wav",
    });
    
    formData.append("access_key", process.env.ACCESS_KEY);
    formData.append("data_type", "audio");
    formData.append("signature_version", "1");
    formData.append("signature", signature);
    formData.append("timestamp", timestamp);

    const response = await axios.post(
      `https://identify-ap-southeast-1.acrcloud.com/v1/identify`,
      formData,
      {
        headers: formData.getHeaders(),
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 15000,
      }
    );
console.log(response)

    const musicMeta = response.data.metadata?.music?.[0];
    const hummingMeta = response.data.metadata?.humming?.[0];

let title = musicMeta?.title || hummingMeta?.title;
    console.log(title)
    let artist = musicMeta?.artists?.[0]?.name || hummingMeta?.artists?.[0]?.name;

    let video = "";

    let song = title || "Not detected";

    // If song detected, search YouTube for official or related video
    if (title) {
      const apiKey = process.env.YOUTUBE_API_KEY;
      let queries = [];
      if (artist) {
        queries.push(`${title} ${artist} official music video`);
        queries.push(`${title} ${artist}`);
      }
      queries.push(`${title} official music video`);
      queries.push(title);

      for (let q of queries) {
        const query = encodeURIComponent(q);
        try {
          const ytRes = await axios.get(
            `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&maxResults=1&q=${query}&key=${apiKey}`
          );
          const ytItem = ytRes.data.items?.[0];
          if (ytItem) {
            video = `https://www.youtube.com/embed/${ytItem.id.videoId}`;
            console.log(`YouTube video found for query: ${q}`);
            break;
          } else {
            console.log(`No YouTube video found for query: ${q}`);
          }
        } catch (ytErr) {
          console.error("YouTube API error for query:", q, ytErr?.response?.data || ytErr.message || ytErr);
        }
      }
    }

    res.json({
      song,
      video: video || "",
    });
  } catch (err) {
    console.error("Recognition error:", err?.response?.data || err.message || err);
    res.status(500).json({ error: "Recognition failed" });
  } finally {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlink(filePath, (err) => {
        if (err) console.error("File cleanup error:", err);
      });
    }
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));