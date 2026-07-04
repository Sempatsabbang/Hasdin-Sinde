import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

// Load environment variables
dotenv.config();

// Initialize Gemini SDK lazily if API key is provided
let aiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for JSON parsing
  app.use(express.json());

  // API Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API to Generate WhatsApp Attendance Message using Gemini
  app.post("/api/generate-wa-message", async (req, res) => {
    const { studentName, nis, className, parentName, timestamp, type, useAI } = req.body;

    if (!studentName || !nis || !className || !parentName || !timestamp || !type) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const timeFormatted = new Date(timestamp).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    }) + " WIB";

    // Standard static fallback template in Indonesian
    const fallbackMessage = type === "MASUK"
      ? `Yth. Bapak/Ibu ${parentName},\n\nKami menginfokan bahwa siswa kami *${studentName}* (NIS: ${nis}) kelas *${className}* telah tiba di sekolah pada pukul *${timeFormatted}* dalam keadaan sehat walafiat. Selamat belajar! ✨\n\n- Tim Kesiswaan Sekolah`
      : `Yth. Bapak/Ibu ${parentName},\n\nKami menginfokan bahwa siswa kami *${studentName}* (NIS: ${nis}) kelas *${className}* telah meninggalkan sekolah (pulang) pada pukul *${timeFormatted}*. Semoga selamat sampai di rumah. Terima kasih. 🙏\n\n- Tim Kesiswaan Sekolah`;

    if (!useAI) {
      return res.json({ message: fallbackMessage, isAI: false });
    }

    try {
      const ai = getGeminiClient();
      if (!ai) {
        // No API key or fallback configured, return standard message
        return res.json({ message: fallbackMessage, isAI: false, note: "API Key not configured, using standard template" });
      }

      const prompt = `Anda adalah asisten humas sekolah dasar/menengah yang sangat santun, ramah, dan profesional di Indonesia.
Tugas Anda adalah menyusun draf pesan WhatsApp konfirmasi kehadiran (presensi) siswa untuk dikirimkan kepada orang tua siswa.

Informasi Presensi:
- Nama Siswa: ${studentName}
- NIS: ${nis}
- Kelas: ${className}
- Nama Orang Tua: ${parentName}
- Status Kehadiran: ${type === "MASUK" ? "Telah Tiba/Masuk di Sekolah" : "Telah Pulang/Keluar dari Sekolah"}
- Waktu Presensi: Pukul ${timeFormatted}

Instruksi Penyusunan:
1. Mulai dengan sapaan hormat yang hangat ke orang tua (misal: "Yth. Bapak/Ibu ${parentName}" atau "Halo Bapak/Ibu ${parentName}").
2. Kabarkan dengan jelas bahwa ${studentName} telah ${type === "MASUK" ? "tiba di sekolah dengan selamat" : "meninggalkan sekolah untuk melakukan perjalanan pulang"}.
3. Tambahkan 1 kalimat pendek yang memotivasi siswa untuk giat belajar (jika masuk) ATAU mendoakan keselamatan di jalan agar berhati-hati saat pulang (jika pulang).
4. Gunakan gaya bahasa Indonesia yang edukatif, ramah, santun, dan modern. Gunakan beberapa emoji yang relevan (seperti 🎒, 🏫, 🚗, ✨, 📱, 😊, 👍) agar pesan terasa hidup dan tidak kaku.
5. Berikan draf siap kirim. Jangan menyertakan tanda kutip pembungkus, jangan menyertakan kata pengantar seperti "Berikut pesan Anda:", dan jangan menggunakan placeholder seperti "[Nama Siswa]". Berikan teks pesan murninya saja!`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
      });

      const generatedText = response.text ? response.text.trim() : fallbackMessage;
      return res.json({ message: generatedText, isAI: true });
    } catch (error: any) {
      console.error("Gemini API Error:", error);
      return res.json({
        message: fallbackMessage,
        isAI: false,
        error: error.message || "An error occurred with Gemini, falling back to standard template",
      });
    }
  });

  // API to simulate WA Gateway API sending
  app.post("/api/simulate-send-wa", (req, res) => {
    const { to, message } = req.body;
    if (!to || !message) {
      return res.status(400).json({ error: "Missing 'to' or 'message' parameters" });
    }
    
    // Simulate a network latency for sending
    setTimeout(() => {
      console.log(`[WA GATEWAY SIMULATOR] Sent to ${to}: \n${message}\n---`);
      return res.json({
        success: true,
        gatewayId: "GW-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
        status: "DELIVERED",
        timestamp: new Date().toISOString()
      });
    }, 1000);
  });

  // Vite development server middleware setup
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server loaded in middleware mode.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files from dist directory in production.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
