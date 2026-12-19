import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

// const result = await generateText({
//   model: google("gemini-3.5-flash-lite"),
//   prompt: "How to remove npm pkg? list only cmds.",
// });

// // console.log(result);
// console.log(result.text)
// console.log(result.content);
// console.log(result.toolCalls);

const app = express();

const availableModels = [
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite" },
  { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash" },
  { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
  { id: "gemini-3.1-flash-lite", label: "Gemini 3.1 Flash-Lite (Free tier)" },
  { id: "gemini-3.6-flash", label: "Gemini 3.6 Flash (Free tier)" },
  { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (Free tier)" },
];

// configs
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({
    extended: true
}));

// chatSchema
const chatSchema = new mongoose.Schema({
    user_prompt: {
        type: String, 
        required: true,
        trim: true
    },
    ai_response: {
        type: String,
        trim: true
    }
}, {timestamps: true});

const Chat = mongoose.model("chat", chatSchema);

let databaseConnection;
async function connectToDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI environment variable is not set");
  }

  if (!databaseConnection) {
    databaseConnection = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      databaseConnection = undefined;
      throw error;
    });
  }

  await databaseConnection;
}

app.use(async (req, res, next) => {
  try {
    await connectToDatabase();
    next();
  } catch (error) {
    console.error("Database connection failed:", error);
    res.status(503).send("The database is temporarily unavailable. Please try again shortly.");
  }
});

// const chats = [
//   {
//     user_prompt: "lorem ipsum dollar amit...",
//     ai_response:
//       "lorem ipsum dollar amit... lorem ipsum dollar amit... lorem ipsum dollar amit... lorem ipsum dollar amit... lorem ipsum dollar amit...",
//   }
// ];



// api endpoints
app.get("/", async (req, res)=>{
    const chats = await Chat.find().sort({createdAt: 1});
    res.render("home", {chats, availableModels});
});

app.post("/new", async (req, res) => {
  console.log(req.body);
  const prompt = typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt) {
    return res.redirect("/");
  }

  const selectedModel = availableModels.some(({id}) => id === req.body.model)
    ? req.body.model
    : "gemini-3.5-flash-lite";

  const previousChats = await Chat.find().sort({createdAt: 1});
  const messages = previousChats.flatMap(chat => [
    { role: "user", content: chat.user_prompt },
    { role: "assistant", content: chat.ai_response },
  ]);
  messages.push({ role: "user", content: prompt });

  const instructions = `You are a helpful study buddy. Follow these rules:
- Only answer questions related to studying, learning, school, or academic work. If asked about anything unrelated, briefly say you can only help with study-related topics and invite a study question.
- Explain concepts clearly and supportively, adapting to the student's level.
- Help the student understand the material; show steps for problems instead of giving only the final answer.
- Format mathematical expressions with LaTeX delimiters: use $...$ for inline math and $$...$$ on separate lines for displayed equations. Do not put math delimiters inside code blocks.`;

  const {text} = await generateText({
    model: google(selectedModel),
    system: instructions,
    messages,
  });

  await Chat.insertOne({user_prompt: prompt, ai_response: text});

  res.redirect("/");
})

export default app;

if (!process.env.VERCEL) {
  const port = process.env.PORT || 4000;
  app.listen(port, () => console.log(`Server is running at: http://localhost:${port}`));
}
