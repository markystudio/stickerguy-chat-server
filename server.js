import { WebSocketServer } from "ws";

const PORT = process.env.PORT || 8080;

const wss = new WebSocketServer({ port: PORT });

console.log(`🧩 Sticker Guy chat server running on port ${PORT}`);

wss.on("connection", (ws) => {
  console.log("👤 New client connected");

  ws.on("message", (data) => {
    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch (e) {
      console.warn("⚠️ Invalid JSON from client", data.toString());
      return;
    }

    // Basic shape: { type, playerId, name, message }
    if (msg.type === "chat") {
      const payload = {
        type: "chat",
        playerId: msg.playerId,
        name: msg.name || "Unknown",
        message: msg.message?.slice(0, 300) || "",
        timestamp: Date.now()
      };

      // Broadcast to all connected clients
      wss.clients.forEach((client) => {
        if (client.readyState === ws.OPEN) {
          client.send(JSON.stringify(payload));
        }
      });
    }
  });

  ws.on("close", () => {
    console.log("👤 Client disconnected");
  });
});
