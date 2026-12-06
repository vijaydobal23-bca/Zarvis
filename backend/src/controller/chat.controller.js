import {
  generateChatTitle,
  generateResponse,
} from "../services/ai.services.js";
import chatModel from "../models/chat.model.js";
import messageModel from "../models/message.model.js";
import { ingestPdf } from "../services/rag.service.js";

export async function sendMessage(req, res) {
  const { chat: chatId } = req.body;
  const file = req.file; // optional image / audio / PDF
  const message = req.body.message?.trim() || (file ? "Please analyze this file." : "");

  if (!message) {
    return res.status(400).json({ message: "Message or file is required" });
  }    

  // PDFs are also saved to Pinecone (RAG) so you can ask about them in later messages
  if (file?.mimetype === "application/pdf") {
    ingestPdf(file.buffer, { userId: req.user.id, fileName: file.originalname })
      .catch((err) => console.error("PDF indexing failed:", err.message));
  }
 
  let title = null,
    chat = null;

  if (!chatId) {
    title = await generateChatTitle(message);
    chat = await chatModel.create({
      user: req.user.id,
      title,
    });
  } else {
    chat = await chatModel.findById(chatId);
  }
  
  const userMessage = await messageModel.create({
    chat: chatId || chat._id,
    content: file ? `${message}
📎 ${file.originalname}` : message,
    role: "user",
  });

  const messages = await messageModel.find({ chat: chatId || chat._id });

  const result = await generateResponse(messages, req.user.id, file);
  const aiMessage = await messageModel.create({
    chat: chatId || chat._id,
    content: result,
    role: "ai",
  });

  res.status(201).json({
    userMessage,
    aiMessage,
    title,
    chat,
  });
}


export async function getChats(req ,res){
  const user = req.user;

  const chats = await chatModel.find({user:user.id});
  res.status(200).json({
    message:"Chats retrieved sucessfully",
    chats
  })
}

export async function getMessages(req ,res){
  const {chatId} = req.params;

  const chat = await chatModel.findOne({_id:chatId,
    user:req.user.id
  })

  if(!chat){
    return res.status(404).json({
      message:"Chat not found",
    })
  }

  const messages = await messageModel.find({
    chat:chatId
  });

  res.status(200).json({
    message:"Message retrieved sucessfully",
    messages
  })
}


export async function deleteChat(req ,res){
  const {chatId} = req.params;
  if(!chatId){
    return res.status(404).json({
      message:"Chat not found",
    })
  }

  const chat =  await chatModel.findOneAndDelete({
    _id:chatId,
    user:req.user.id,
  });

  await messageModel.deleteMany({
    _id:chatId,
    user:req.user.id
  });

  res.status(201).json({
    message:"The chat is deleted",
    seccess:true
  })
}



export async function uploadDocument(req, res) {
  if (!req.file) {
    return res.status(400).json({ message: "Please upload a PDF file" });
  }

  try {
    const result = await ingestPdf(req.file.buffer, {
      userId: req.user.id,
      fileName: req.file.originalname,
    });
    res.status(201).json({
      message: "Document uploaded and indexed successfully",
      ...result,
    });
  } catch (err) {
    console.error("Document ingest failed:", err);
    res.status(500).json({ message: err.message || "Failed to process document" });
  }
}
