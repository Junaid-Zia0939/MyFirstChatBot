# Hanbal Chatbot, Your AI Study Buddy

An AI chat app that helps with studying and learning. The chatbot acts as a supportive study buddy and stays focused on study-related topics.

## Features

- You can ask questions about studying, learning, school, and academic work.
- You will receive clear, supportive educational responses, usually 3–6 lines long.
- You can choose a Gemini model from the chat form for each response, including free-tier Gemini 3.1 Flash-Lite, 3.6 Flash, and 3.8 Flash options.
- It keeps the history of chat prompts and responses in MongoDB and send that history with each new prompt so the AI can follow the conversation.
- It actually populates the model dropdown from the server's model catalog and validate submitted model IDs against that catalog.
- It shows questions and AI responses in separate, color-coded cards within a responsive chat layout, with a distinct prompt composer and a contrasting navigation bar.
- It renders inline and block LaTeX notation in AI responses using KaTeX, normalizing escaped delimiters and equation environments before display.
- It automatically shows the newest exchange at the bottom of the conversation after load or submission.
- It redirects unrelated requests back to study topics.

## Tech stack

- Node.js (ES modules)
- Express 5
- EJS
- MongoDB with Mongoose
- Vercel AI SDK with Google Gemini

## Environment variables

- `MONGO_URI`
- `GOOGLE_GENERATIVE_AI_API_KEY`

## Run locally

1. Install dependencies:

   ```sh
   npm install
   ```

2. Create a `.env` file in the project root and set `MONGO_URI` and `GOOGLE_GENERATIVE_AI_API_KEY`.

3. Start the development server:

   ```sh
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000).

## Live link

No live link is configured yet.

