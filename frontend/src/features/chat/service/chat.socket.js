import {io} from"socket.io-client";

export const initilizeSocketConnection = ()=>{
  const socket = io("https://zarvis-tcj8.onrender.com",{
    withCredentials:true,
  })

  socket.on("connect" ,()=>{
    console.log("Connected to the  io server")
  });
}