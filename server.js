const express = require('express');
const app = express();
const server = require('http').Server(app);
const io = require('socket.io')(server);
const { v4: uuidV4 } = require('uuid');

app.set('view engine', 'ejs');
app.use(express.static('public'));

app.get('/', (req, res) => {
  res.render('home', { prefillRoom: req.query.roomId || '' });
});

app.get('/create', (req, res) => {
  const roomId = uuidV4();
  const name = req.query.name || 'Host';
  res.redirect(`/${roomId}?name=${encodeURIComponent(name)}`);
});

app.get('/join', (req, res) => {
  const roomId = req.query.roomId;
  const name = req.query.name || 'Guest';
  if (!roomId) return res.redirect('/');
  res.redirect(`/${roomId}?name=${encodeURIComponent(name)}`);
});

app.get('/:room', (req, res) => {
  res.render('room', {
    roomId: req.params.room,
    userName: req.query.name || 'Participant'
  });
});

io.on('connection', socket => {
  socket.on('join-room', (roomId, userId, userName) => {
    socket.peerIdentifier = userId; // Store for name updates
    socket.join(roomId);
    socket.to(roomId).emit('user-connected', userId, userName);

    // messages
    socket.on('message', (message) => {
      // send message to the same room
      io.to(roomId).emit('createMessage', message, socket.peerIdentifier);
    }); 

    socket.on('name-change-request', (newName) => {
      io.to(roomId).emit('name-change-broadcast', socket.peerIdentifier, newName);
    });

    socket.on('disconnect', () => {
      if (socket.peerIdentifier) {
        socket.to(roomId).emit('user-disconnected', socket.peerIdentifier);
      }
    });
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
