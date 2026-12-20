# Chat App

A simple chatbot built from the Session-4 `ai-app` starter project. The chatbot works as a study and coding tutor, remembers recent conversations saved in MongoDB, and lets the user select a Gemini model.

## Features

- A study and coding tutor system prompt.
- Conversation memory built from the latest 20 saved chats in MongoDB.
- A dropdown to choose a Gemini model for each new message.
- Saved questions, answers, and selected model names.
- Markdown formatting for AI answers.
- Responsive layout using the original cadet-blue and dark-cyan color scheme.

## Tech Stack

- Node.js
- Express.js
- EJS
- MongoDB Atlas
- Mongoose
- Vercel AI SDK
- Google Gemini provider
- HTML and CSS

## Environment Variables

I Create a `.env` file in the project root. The required variable names are:

- `GOOGLE_GENERATIVE_AI_API_KEY`
- `MONGO_URI`
- `PORT` (optional; defaults to `3000`)

 I Do not upload  `.env` file or API key to GitHub.

## Run Locally

1. Install Node.js.
2. Open this project folder in a terminal.
3. Install packages:

   ```bash
   npm install
   ```

4. I Create a `.env` file and add the environment variables listed above.
5. Start the application:

   ```bash
   npm run dev
   ```

6.  then I Open `http://localhost:3000` in my browser.

## Deployment
https://chat-app-ten-cyan-59.vercel.app/

 I Create a new GitHub repository named `chat-app`, push this project, and import that repository into Vercel. Add `GOOGLE_GENERATIVE_AI_API_KEY` and `MONGO_URI` to the Vercel project environment variables before deploying. `PORT` is optional on Vercel.

## Live Link
https://chat-app-ten-cyan-59.vercel.app/


