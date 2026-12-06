import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import {
  HumanMessage,
  SystemMessage,
  AIMessage,
  tool,
  createAgent,
} from "langchain";

import * as z from "zod";
import { seatchInternet } from "./internet.service.js";
import { searchDocuments } from "./rag.service.js";

const gemniModel = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash-lite",
  apiKey: process.env.GEMINI_API_KEY,
}); 

const searchInternetTool = tool(
  async ({ query }) => {
    return await seatchInternet(query);
  },
  {
    name: "search-internet",
    description:
      "Use this tool to serach internet for relevant information  to answer users question",
    schema: z.object({
      query: z.string().describe("The seatch query to look up on the internet"),
    }),
  }
);
// RAG tool: built per user so it only searches that user's uploaded documents
const createSearchDocumentsTool = (userId) =>
  tool(
    async ({ query }) => {
      const results = await searchDocuments(query, userId);
      if (!results.length) return "No relevant content found in the user's documents.";
      return results
        .map((r, i) => `[${i + 1}] (source: ${r.fileName})\n${r.text}`)
        .join("\n\n");
    },
    {
      name: "search-documents",
      description:
        "Search the PDF documents the user has uploaded. Use this whenever the question may be about the user's own files, notes or documents.",
      schema: z.object({
        query: z.string().describe("What to look for in the user's documents"),
      }),
    }
  ); 

// file = { buffer, mimetype } from multer (image, audio or PDF), optional
export async function generateResponse(messages, userId, file) {
  const agent = createAgent({
    model: gemniModel,
    tools: [searchInternetTool, createSearchDocumentsTool(userId)],
  });

  const response = await agent.invoke({
    messages: [
      new SystemMessage(
        `You are a helpful AI assistant named Zarvis for answering questions. If you don't know, say "I don't know".
If the question may be about the user's uploaded documents, use the search-documents tool first and answer from what it returns, mentioning the source file.
If the question requires up-to-date information, use the search-internet tool to get the latest information.
If the user attaches an image, audio or PDF file, read it carefully and answer about it (describe images, transcribe/summarize audio, analyze PDFs).`
      ),
      ...messages.map((msg, i) => {
        if (msg.role === "ai") return new AIMessage(msg.content);

        // Attach the file to the latest user message so Gemini can see/hear/read it
        const isLast = i === messages.length - 1;
        if (file && isLast) {
          return new HumanMessage({
            content: [
              { type: "text", text: msg.content },
              { type: "media", mimeType: file.mimetype, data: file.buffer.toString("base64") },
            ],
          });
        }
        return new HumanMessage(msg.content);
      }),
    ],
  });
 
  const lastMessage = response.messages[response.messages.length - 1];
  return lastMessage.text || lastMessage.content;
} 

// Uses Gemini (the Mistral key is rate-limited). If anything fails, fall back to "New Chat"
// so the user's message is never blocked by the title.
export async function generateChatTitle(message) {
  try {
    const response = await gemniModel.invoke([
    new SystemMessage(`You are an AI assistant that generates concise chat titles.
    Analyze the conversation and identify its primary topic.
    Create a clear, descriptive title between 3 and 8 words.
    Focus on the user's main intent or discussion theme.
    Return only the title without quotes, punctuation, or explanations.
`),
    new HumanMessage(
      `Generate a title for  that conversation base on the following first message : ${message} `,
    ),
  ]);
    return response.text?.trim() || "New Chat";
  } catch (err) {
    console.error("Title generation failed:", err.message);
    return "New Chat";
  }
}
 