const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const qrcode = require("qrcode");
const ip = require("ip");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static("public"));

const PORT = 3000;
const localIp = ip.address();
const paymentUrl = `http://${localIp}:${PORT}/pay`;

// 1. Send QR Image to index.html
app.get("/get-qr", async (req, res) => {
  const qrImage = await qrcode.toDataURL(paymentUrl);
  res.json({ qr: qrImage });
});

// 2. Routes for the 3 HTML files
app.get("/", (req, res) =>
  res.sendFile(path.join(__dirname, "public/index.html")),
);
app.get("/pay", (req, res) =>
  res.sendFile(path.join(__dirname, "public/pay.html")),
);
app.get("/home", (req, res) =>
  res.sendFile(path.join(__dirname, "public/home.html")),
);

io.on("connection", (socket) => {
  socket.on("make_payment", (data, acknowledge) => {
    // Broadcast payment to index.html so it can redirect to home.html
    io.emit("payment_received", data);
    if (typeof acknowledge === "function") acknowledge();
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`
    ✅ Server Started!
    💻 PC/Merchant: http://localhost:${PORT}
    📱 Phone/Payer: ${paymentUrl}
    `);
});
