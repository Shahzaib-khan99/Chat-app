import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const GEMINI_MODELS = [
  { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash" },
  { id: "gemini-3.5-flash", name: "Gemini 3.5 Flash" },
  { id: "gemini-3.5-flash-lite", name: "Gemini 3.5 Flash-Lite" }
];

const SYSTEM_PROMPT = `You are a friendly study and coding tutor. Explain ideas in clear, simple English. Break difficult topics into small steps and use short examples when they help. For programming questions, explain the purpose of the code and provide readable code. Be patient, accurate, and supportive. If a question is unrelated to studying or programming, answer it politely and briefly.`;

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));

const chatSchema = new mongoose.Schema({
  user_prompt: {
    type: String,
    required: true,
    trim: true
  },
  ai_response: {
    type: String,
    required: true,
    trim: true
  },
  model: {
    type: String,
    default: DEFAULT_MODEL
  }
}, { timestamps: true });

const Chat = mongoose.models.Chat || mongoose.model("Chat", chatSchema);

let databaseConnection;

async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is missing.");
  }

  if (!databaseConnection) {
    databaseConnection = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      databaseConnection = null;
      throw error;
    });
  }

  await databaseConnection;
}

app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    next(error);
  }
});

function isValidModel(modelId) {
  return GEMINI_MODELS.some((model) => model.id === modelId);
}

async function getChats() {
  return Chat.find().sort({ createdAt: 1, _id: 1 }).lean();
}

app.get("/", async (req, res) => {
  const chats = await getChats();
  const selectedModel = isValidModel(req.query.model) ? req.query.model : DEFAULT_MODEL;

  res.render("home", {
    chats,
    models: GEMINI_MODELS,
    selectedModel,
    error: ""
  });
});

app.post("/new", async (req, res) => {
  const prompt = typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";
  const selectedModel = isValidModel(req.body.model) ? req.body.model : DEFAULT_MODEL;

  if (!prompt) {
    return res.redirect(`/?model=${encodeURIComponent(selectedModel)}`);
  }

  if (prompt.length > 8000) {
    const chats = await getChats();
    return res.status(400).render("home", {
      chats,
      models: GEMINI_MODELS,
      selectedModel,
      error: "Please keep each message under 8,000 characters."
    });
  }

  try {
    const previousChats = await Chat.find({ ai_response: { $exists: true, $ne: "" } })
      .sort({ createdAt: -1, _id: -1 })
      .limit(20)
      .lean();

    const messages = previousChats.reverse().flatMap((chat) => [
      { role: "user", content: chat.user_prompt },
      { role: "assistant", content: chat.ai_response }
    ]);

    messages.push({ role: "user", content: prompt });

    const { text } = await generateText({
      model: google(selectedModel),
      instructions: SYSTEM_PROMPT,
      messages
    });

    await Chat.create({
      user_prompt: prompt,
      ai_response: text,
      model: selectedModel
    });

    return res.redirect(`/?model=${encodeURIComponent(selectedModel)}`);
  } catch (error) {
    console.error("Chat request failed:", error);
    const chats = await getChats();

    return res.status(500).render("home", {
      chats,
      models: GEMINI_MODELS,
      selectedModel,
      error: "The reply could not be generated. Check your Gemini API key and try again."
    });
  }
});

app.use((error, req, res, next) => {
  console.error("Application error:", error);
  res.status(500).send("The app could not complete this request. Check the database connection and try again.");
});

if (process.env.VERCEL !== "1") {
  app.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

export default app;
