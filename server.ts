import "dotenv/config";
import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI } from "@google/genai";

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const NOTE_ANALYSIS_SCHEMA = {
  type: "object",
  properties: {
    title: {
      type: "string",
      description: "Clear, concise lesson title summarizing the uploaded class notes (max 12 words).",
    },
    unitTag: {
      type: "string",
      enum: ["unit-1", "unit-2", "unit-3", "unit-4", "notes"],
      description: "Closest matching syllabus unit ID (unit-1 Cloud Foundations, unit-2 Virtualization/Docker/K8s, unit-3 DevOps/CI-CD/IaC, unit-4 Deployment/Monitoring/Serverless, or notes if general).",
    },
    summary: {
      type: "string",
      description: "High-impact 3-4 sentence overview distilling the core message of the notes.",
    },
    keyConcepts: {
      type: "array",
      items: { type: "string" },
      description: "6 to 10 crisp bullet takeaways extracted from the notes (each concise, under 22 words).",
    },
    explanation: {
      type: "string",
      description: "Clear step-by-step teaching walkthrough explaining every concept, diagram, formula, or command visible in the notes in plain student-friendly language with concrete AWS/Azure/GCP/Docker/Kubernetes/Terraform examples where relevant. Use short paragraphs and clear headings without markdown code fences.",
    },
    analogy: {
      type: "string",
      description: "One memorable real-world or Jujutsu-flavored analogy that locks the hardest concept in memory.",
    },
    gojoTip: {
      type: "string",
      description: "One sharp, playful, fiercely motivating 1-2 sentence study tip in Satoru Gojo's confident mentor spirit.",
    },
    flashcards: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string", description: "Active-recall question testing understanding." },
          answer: { type: "string", description: "Clear, exam-ready answer (1-3 sentences)." },
          hint: { type: "string", description: "Short memory cue." },
        },
        required: ["question", "answer", "hint"],
      },
      description: "6 to 8 high-yield study flashcards generated directly from the notes.",
    },
    quickQuiz: {
      type: "array",
      items: {
        type: "object",
        properties: {
          question: { type: "string" },
          options: {
            type: "array",
            items: { type: "string" },
            description: "Exactly 4 distinct multiple-choice options.",
          },
          correctIndex: { type: "integer", description: "0-based index of the correct option (0-3)." },
          explanation: { type: "string", description: "Brief explanation of why that answer is right." },
        },
        required: ["question", "options", "correctIndex", "explanation"],
      },
      description: "3 quick practice multiple-choice questions based on these notes.",
    },
  },
  required: [
    "title",
    "unitTag",
    "summary",
    "keyConcepts",
    "explanation",
    "analogy",
    "gojoTip",
    "flashcards",
    "quickQuiz",
  ],
};

app.post("/api/notes/analyze", async (req, res) => {
  try {
    const { images, textContext, targetUnit } = req.body as {
      images?: Array<{ mimeType: string; data: string }>;
      textContext?: string;
      targetUnit?: string;
    };

    const safeImages = Array.isArray(images) ? images.slice(0, 4) : [];
    const trimmedText = typeof textContext === "string" ? textContext.trim().slice(0, 12000) : "";

    if (safeImages.length === 0 && !trimmedText) {
      res.status(400).json({ error: "Please upload at least one class note photo or paste note text." });
      return;
    }

    const inputBlocks: Array<
      | { type: "image"; mime_type: string; data: string }
      | { type: "text"; text: string }
    > = [];

    for (const img of safeImages) {
      if (!img?.data || typeof img.data !== "string") continue;
      const mime = typeof img.mimeType === "string" && img.mimeType.startsWith("image/")
        ? img.mimeType
        : "image/jpeg";
      const cleanBase64 = img.data.includes(",") ? img.data.split(",")[1] : img.data;
      inputBlocks.push({
        type: "image",
        mime_type: mime,
        data: cleanBase64,
      });
    }

    const unitHint = targetUnit && targetUnit !== "auto" ? `Focus unit hint: ${targetUnit}.` : "";
    inputBlocks.push({
      type: "text",
      text: [
        "Analyze these class notes carefully (read handwritten text, whiteboard photos, slides, diagrams, commands, and definitions).",
        "Teach every concept clearly as if explaining to a university student preparing for Cloud Computing & DevOps exams.",
        "Generate high-yield flashcards and 3 practice multiple-choice questions strictly grounded in the uploaded material.",
        unitHint,
        trimmedText ? `Additional student text notes:\n${trimmedText}` : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
    });

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: inputBlocks,
      system_instruction:
        "You are an extraordinary Cloud Computing & DevOps tutor inspired by Satoru Gojo's effortless clarity, sharp analytical vision (Six Eyes), playful confidence, and uplifting encouragement. You never leave a student confused: you dissect messy class notes into crystal-clear explanations, exact definitions, exam traps, practical analogies, and active-recall flashcards. Keep technical accuracy 100% rigorous across AWS, Azure, GCP, virtualization, Docker, Kubernetes, DevOps CALMS, CI/CD, Terraform, CloudFormation, Ansible, Chef, CloudWatch, Azure Monitor, and serverless computing.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: NOTE_ANALYSIS_SCHEMA,
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: "No response text was returned by the model. Please try again with a clearer image." });
      return;
    }

    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to analyze class notes.";
    console.error("Note analysis error:", message);
    const status = message.includes("API_KEY") || message.includes("401") || message.includes("403") ? 500 : 502;
    res.status(status).json({ error: message });
  }
});

app.post("/api/tutor/ask", async (req, res) => {
  try {
    const { question, unitContext, noteContext } = req.body as {
      question?: string;
      unitContext?: string;
      noteContext?: string;
    };

    const q = typeof question === "string" ? question.trim().slice(0, 1500) : "";
    if (!q) {
      res.status(400).json({ error: "Please enter a question to ask." });
      return;
    }

    const prompt = [
      unitContext ? `Current Course Unit: ${unitContext}` : "",
      noteContext ? `Related Note Context:\n${noteContext.slice(0, 3000)}` : "",
      `Student Question: ${q}`,
      "Answer directly in 2-4 crisp, easy-to-memorize paragraphs with one practical example and a short encouraging Gojo-style closing line.",
    ]
      .filter(Boolean)
      .join("\n\n");

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input: prompt,
      system_instruction:
        "You are a confident, crystal-clear Cloud Computing & DevOps mentor inspired by Satoru Gojo. Explain technical concepts accurately and effortlessly without unnecessary fluff. Never use code-comment prefixes or fake jargon.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            answer: { type: "string", description: "Clear, structured answer with a concrete example." },
            examTakeaway: { type: "string", description: "One crisp sentence to remember for the exam." },
            motivationLine: { type: "string", description: "One short uplifting Gojo-style encouragement line." },
          },
          required: ["answer", "examTakeaway", "motivationLine"],
        },
      },
    });

    const rawText = interaction.output_text?.trim();
    if (!rawText) {
      res.status(502).json({ error: "Empty response received from the tutor." });
      return;
    }

    res.json(JSON.parse(rawText));
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to answer question.";
    console.error("Tutor ask error:", message);
    res.status(502).json({ error: message });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distPath, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Six Eyes Cloud & DevOps Academy running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
