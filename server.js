const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

app.use(express.static('public'));

// サーバー側で最新の state を保持しておく（再接続時に配信するため）
let latestState = null;

io.on('connection', (socket) => {
  // 接続直後に最新 state を送る
  if (latestState) {
    socket.emit('state:full', latestState);
  }

  // クライアントから state 全体が届いたら全員に配信
  socket.on('state:full', (data) => {
    latestState = data;
    socket.broadcast.emit('state:full', data);
  });

  // 軽量差分イベント（個別フィールド編集）
  socket.on('state:patch', (patch) => {
    socket.broadcast.emit('state:patch', patch);
  });
});

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`GTM Compass server running on port ${PORT}`);
});
