const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const PORT = 3000;
const announcements = [];

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Kirim riwayat pengumuman awal saat perangkat baru terhubung
  socket.emit('announcement:history', announcements);

  // ✅ DISINKRONKAN: Menerima event kiriman dari tombol Flutter
  socket.on('sendAnnouncement', (data) => {
    console.log(
      'New announcement from',
      data.senderName,
      ':',
      data.message
    );

    const announcement = {
      senderName: data.senderName,
      message: data.message,
      timestamp: data.timestamp || new Date().toISOString(), // Beri waktu otomatis jika kosong
    };

    announcements.push(announcement);

    // ✅ FIX UTAMA: Menggunakan io.emit (Bukan socket.broadcast.emit)
    // Agar pesan disiarkan ke SEMUA orang termasuk si pengirim sendiri bisa melihat hasilnya langsung
    io.emit('announcement:received', announcement);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

app.get('/', (req, res) => {
  res.send('Realtime Announcement Server is running.');
});

server.listen(PORT, () => {
  console.log('Server listening on port', PORT);
});