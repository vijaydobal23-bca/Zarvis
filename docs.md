# LinkedIn Post: Zarvis AI

> Copy everything between the two lines below and paste it into LinkedIn.
> (LinkedIn doesn't render Markdown, so the post uses plain text, emojis and line breaks only.)

---

🚀 I built Zarvis AI, a full-stack AI assistant that can chat, search the web, read your PDFs, look at images and listen to audio.

It started as a simple chatbot. It ended up as a project where I learned how real AI apps are put together: agents, tools, RAG, vector databases and multimodal input. Here's what I built 👇

🧠 AI agent (LangChain + Google Gemini)
• Zarvis runs on Gemini 2.5 Flash-Lite through a LangChain agent
• The agent chooses its own tools: it decides when to search the internet and when to search your documents
• Live web search with Tavily for questions that need up-to-date information
• Gemini also generates a short title for every new chat automatically

📄 RAG (Retrieval-Augmented Generation)
• Upload a PDF and Zarvis indexes it: pdf-parse extracts the text, then LangChain's RecursiveCharacterTextSplitter breaks it into chunks
• Every chunk is turned into a vector with Mistral AI embeddings (mistral-embed)
• The vectors are stored in a Pinecone vector database
• When you ask a question, the agent runs a semantic search over your documents and answers from the most relevant chunks, citing the source file
• Each user's documents go in their own Pinecone namespace, so nobody can see anyone else's data

🖼️ Multimodal: images, audio and PDFs
• Attach a file 📎 to any message
• Images: Zarvis describes and analyzes them
• Audio: Zarvis transcribes and summarizes it
• PDFs: Zarvis analyzes them directly, and also saves them to the RAG index so you can ask follow-up questions later

💬 Chat history
• Every chat and message is saved in MongoDB
• The full conversation is sent to the AI each time, so Zarvis remembers what you talked about earlier
• Open any old chat from the sidebar, continue it, or delete it

🔐 Authentication
• Register and log in with JWT tokens stored in HTTP-only cookies
• Passwords hashed with bcrypt
• Email verification sent with Nodemailer
• Input validation with express-validator, and protected routes on both the backend and the frontend

⚡ Tech stack
Frontend: React 19, Redux Toolkit, React Router, Tailwind CSS, GSAP, Axios, Socket.io client
Backend: Node.js, Express 5, MongoDB + Mongoose, Socket.io, Multer
AI: LangChain, Google Gemini, Mistral AI embeddings, Pinecone, Tavily

🐛 A bug that taught me something
At one point every message hung in a "pending" state with no error at all. The cause was that the Mistral API was rate-limiting me (HTTP 429), and LangChain kept retrying quietly in the background. I moved chat titles to Gemini, added a fallback so a failed title can never block a message, and made the retries fail fast. Lesson: always plan for an external API being slow or down.

📚 What I learned
• How an agent decides which tool to use
• How embeddings, chunking and vector search make RAG work
• How to send images, audio and PDFs to an LLM
• How to keep each user's data separate in a multi-user AI app

This is my favourite project so far, and I'm still adding to it. Feedback and suggestions are welcome! 🙌

🔗 GitHub: https://github.com/vijaydobal23-bca/Zarvis

#AI #GenerativeAI #LangChain #RAG #Gemini #MistralAI #Pinecone #VectorDatabase #MERN #NodeJS #ReactJS #MongoDB #FullStackDevelopment #WebDevelopment #BuildInPublic #LearningInPublic

---
