// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;

const users = new Map();

io.on("connection", (socket) => {
  const username = "User_" + Math.floor(Math.random() * 10000);
  users.set(socket.id, username);

  socket.emit("yourInfo", { username });
  socket.broadcast.emit("systemMessage", {
    message: `${username} joined the chat 👋`,
    timestamp: new Date().toISOString(),
  });

  io.emit("onlineUsers", Array.from(users.values()));

  socket.on("chatMessage", (msg) => {
    const trimmed = String(msg || "").trim();
    if (!trimmed) return;

    const payload = {
      username: users.get(socket.id),
      message: trimmed,
      timestamp: new Date().toISOString(),
    };
    io.emit("chatMessage", payload);
  });

  socket.on("typing", () => {
    socket.broadcast.emit("typing", users.get(socket.id));
  });

  socket.on("stopTyping", () => {
    socket.broadcast.emit("stopTyping", users.get(socket.id));
  });

  socket.on("disconnect", () => {
    const name = users.get(socket.id);
    users.delete(socket.id);
    io.emit("systemMessage", {
      message: `${name} left the chat 👋`,
      timestamp: new Date().toISOString(),
    });
    io.emit("onlineUsers", Array.from(users.values()));
  });
});

server.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
