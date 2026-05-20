const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static(path.join(__dirname, 'public')));

let sharedState = null;

wss.on('connection', (ws) => {
  console.log('Client connected. Total:', wss.clients.size);

  if (sharedState) {
    ws.send(JSON.stringify({ type: 'init', data: sharedState }));
  }

  ws.on('message', (message) => {
    try {
      const msg = JSON.parse(message);
      if (msg.type === 'update') {
        sharedState = msg.data;
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({ type: 'update', data: sharedState }));
          }
        });
      }
    } catch (e) {
      console.error('Parse error:', e);
    }
  });

  ws.on('close', () => {
    console.log('Client disconnected. Total:', wss.clients.size);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Camping sync server running on port ${PORT}`);
});
