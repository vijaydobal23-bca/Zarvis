import {Router} from "express";
const chatRouter = Router();
import multer from "multer";
import { sendMessage , getChats ,getMessages, deleteChat, uploadDocument} from "../controller/chat.controller.js";
import { authUser } from "../middlewares/auth.middleware.js";

// Files stay in memory (max 15 MB). Allowed: images, audio, PDF
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ok =
      file.mimetype.startsWith("image/") ||
      file.mimetype.startsWith("audio/") ||
      file.mimetype === "application/pdf";
    cb(null, ok);
  },
});


chatRouter.post("/message",authUser,upload.single("file"),sendMessage);
chatRouter.post("/upload",authUser,upload.single("file"),uploadDocument);
chatRouter.get("/" , authUser,getChats);
chatRouter.get("/:chatId/messages",authUser,getMessages);
chatRouter.get("/delete/:chatId" ,authUser, deleteChat);

export default chatRouter;