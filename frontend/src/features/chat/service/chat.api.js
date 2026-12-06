import axios from "axios";
const api = axios.create({
  baseURL:"https://zarvis-tcj8.onrender.com",
  withCredentials:true,
});


// Sends text + optional file (image / audio / PDF) as form data
export const sendMessage = async({message,chatId,file})=>{
   const formData = new FormData();
   formData.append("message", message || "");
   if (chatId) formData.append("chat", chatId);
   if (file) formData.append("file", file);
   const response = await api.post("api/chats/message", formData)
   return response.data;
}

export const getChats = async()=>{
  const response = await api.get("api/chats")
  return response.data;
}

export const getMessages = async(chatId)=>{
  const response = await api.get(`api/chats/${chatId}/messages`);
  return response.data;
}

export const uploadDocument = async(file)=>{
  const formData = new FormData();
  formData.append("file", file);
  const response = await api.post("api/chats/upload", formData);
  return response.data;
}

export const deleteChat = async(chatId)=>{
  const response = await api.get(`api/chats/delete/${chatId}`);
  return response.data;
}
