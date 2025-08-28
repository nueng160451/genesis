// server.js
const express = require("express");
const fetch = require("node-fetch");
const app = express();
const PORT = 3000;

// LINE Messaging API Token (จาก LINE Developers)
const LINE_TOKEN = "dda5swQ++l/zQxZA8IcwroRCl9J0ddDjHDPfqJZv0hs879dHakKziGLN7zRRhwyvcWDrdrFoNvTJNfoMxBJLtbBFlI12URx7KTHSvBAM0yE9Acx9KLjyno4Tqa+YI0YZLlFUx4UH0ObEA/3/3Ll6pwdB04t89/1O/w1cDnyilFU=";

// API เรียกจากภายนอก เช่น จาก Postman หรือจาก ESP8266
app.get("/api/control", async (req, res) => {
  const cmd = req.query.cmd;

  let msg = "";
  if (cmd === "feed") {
    msg = "ให้อาหารสัตว์แล้ว 🍖";
    // TODO: ส่งคำสั่งไป ESP8266 เพื่อหมุน servo
  } else if (cmd === "water") {
    msg = "เติมน้ำให้สัตว์แล้ว 💧";
    // TODO: ส่งคำสั่งไป ESP8266 เพื่อเปิดปั๊มน้ำ
  } else if (cmd === "temp") {
    // ดึงค่าจาก sensor ผ่าน API ของ ESP8266
    const response = await fetch("http://ESP8266_IP/temp");
    const data = await response.json();
    msg = `อุณหภูมิในกล่องตอนนี้: ${data.temp}°C 🌡️`;
  } else {
    msg = "คำสั่งไม่ถูกต้อง ❌";
  }

  // ส่งข้อความเข้า LINE
  await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${LINE_TOKEN}`
    },
    body: JSON.stringify({
      to: "nueng160451", // ใส่ userId หรือ groupId
      messages: [{ type: "text", text: msg }]
    })
  });

  res.json({ message: msg });
});

// เริ่มรัน server
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
