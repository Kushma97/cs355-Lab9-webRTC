const socket = io('/');
const videoGrid = document.getElementById('video-grid');
const myPeer = new Peer(undefined, {
  host: '/',
  port: '9000',
  path: '/peerjs'
});

// Setup global user name
let MY_NAME = typeof USER_NAME !== 'undefined' ? USER_NAME : "Participant";

const myVideo = document.createElement('video');
myVideo.muted = true; // Mute our own video so we don't hear ourselves
myVideo.autoplay = true;
myVideo.playsinline = true;
const peers = {};
const peerNames = {};

let myVideoStream;

// Request media devices
navigator.mediaDevices.getUserMedia({
  video: true,
  audio: true
}).then(stream => {
  myVideoStream = stream;
  // Render our own video
  addVideoStream(myVideo, stream, MY_NAME + " (You)", "my-video");

  // Handle incoming calls (Someone joining the room calls us, or we call them)
  myPeer.on('call', call => {
    // We MUST answer passing our stream!
    call.answer(stream);
    
    const video = document.createElement('video');
    video.autoplay = true;
    video.playsinline = true;
    const callerId = call.peer;
    const callerName = call.metadata && call.metadata.userName ? call.metadata.userName : (peerNames[callerId] || 'Participant');
    
    call.on('stream', userVideoStream => {
      if (!video.parentElement) {
        addVideoStream(video, userVideoStream, callerName, `video-${callerId}`);
      } else {
        video.srcObject = userVideoStream;
      }
    });

    peers[callerId] = call;
  });

  // When a new user connects via WebSocket
  socket.on('user-connected', (userId, remoteName) => {
    peerNames[userId] = remoteName || 'Participant';
    // Call them, passing our stream!
    setTimeout(() => {
      connectToNewUser(userId, stream);
    }, 1000);
  });

  // Safe network initialization: Wait until camera is active to join room
  if (myPeer.id) {
    socket.emit('join-room', ROOM_ID, myPeer.id, MY_NAME);
  } else {
    myPeer.on('open', id => {
      socket.emit('join-room', ROOM_ID, id, MY_NAME);
    });
  }

  // Handle Chat Input
  let text = document.getElementById('chat_message');
  text.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && text.value.length !== 0) {
      socket.emit('message', {
        text: text.value,
        name: MY_NAME
      });
      text.value = '';
    }
  });

  // Receive Chat Messages
  socket.on('createMessage', (messageData, userId) => {
    const ul = document.querySelector('.messages');
    const li = document.createElement('li');
    li.classList.add('message');
    
    const senderName = (userId === myPeer.id) ? "Me" : messageData.name;
    li.innerHTML = `<b>${senderName}</b><br/>${messageData.text}`;
    ul.appendChild(li);
    scrollToBottom();
  });
}).catch(err => {
  alert("Could not access camera. Please allow camera permissions!");
});

socket.on('user-disconnected', userId => {
  if (peers[userId]) peers[userId].close();
  const vidContainer = document.getElementById(`container-video-${userId}`);
  if (vidContainer) vidContainer.remove();
});

socket.on('name-change-broadcast', (userId, newName) => {
  peerNames[userId] = newName;
  const tag = document.getElementById(`name-tag-video-${userId}`);
  if (tag) tag.innerText = newName;
});

function connectToNewUser(userId, stream) {
  const call = myPeer.call(userId, stream, { metadata: { userName: MY_NAME } });
  const video = document.createElement('video');
  video.autoplay = true;
  video.playsinline = true;
  const remoteName = peerNames[userId] || 'Participant';

  call.on('stream', userVideoStream => {
    if (!video.parentElement) {
      addVideoStream(video, userVideoStream, remoteName, `video-${userId}`);
    } else {
      video.srcObject = userVideoStream;
    }
  });
  call.on('close', () => {
    const vidContainer = document.getElementById(`container-video-${userId}`);
    if (vidContainer) vidContainer.remove();
  });

  peers[userId] = call;
}

function addVideoStream(video, stream, nameStr, tagId) {
  video.srcObject = stream;
  video.addEventListener('loadedmetadata', () => {
    video.play();
  });

  const videoContainer = document.createElement('div');
  videoContainer.classList.add('video-container');
  if (tagId) videoContainer.id = `container-${tagId}`;

  const nameTag = document.createElement('div');
  nameTag.classList.add('user-name-tag');
  nameTag.innerHTML = `<span id="name-tag-${tagId}">${nameStr}</span>`;

  videoContainer.append(video);
  videoContainer.append(nameTag);
  videoGrid.append(videoContainer);
}

function scrollToBottom() {
  const chatWindow = document.querySelector('.main__chat_window');
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

// Media Controls
function muteUnmute() {
  const enabled = myVideoStream.getAudioTracks()[0].enabled;
  if (enabled) {
    myVideoStream.getAudioTracks()[0].enabled = false;
    setUnmuteButton();
  } else {
    setMuteButton();
    myVideoStream.getAudioTracks()[0].enabled = true;
  }
}

function playStop() {
  const enabled = myVideoStream.getVideoTracks()[0].enabled;
  if (enabled) {
    myVideoStream.getVideoTracks()[0].enabled = false;
    setPlayVideo();
  } else {
    setStopVideo();
    myVideoStream.getVideoTracks()[0].enabled = true;
  }
}

function setMuteButton() {
  const html = `
    <i class="fas fa-microphone"></i>
    <span>Mute</span>
  `;
  const btn = document.querySelector('.main__mute_button');
  btn.innerHTML = html;
  btn.classList.remove('active');
}

function setUnmuteButton() {
  const html = `
    <i class="fas fa-microphone-slash"></i>
    <span>Unmute</span>
  `;
  const btn = document.querySelector('.main__mute_button');
  btn.innerHTML = html;
  btn.classList.add('active');
}

function setStopVideo() {
  const html = `
    <i class="fas fa-video"></i>
    <span>Stop Video</span>
  `;
  const btn = document.querySelector('.main__video_button');
  btn.innerHTML = html;
  btn.classList.remove('active');
}

function setPlayVideo() {
  const html = `
    <i class="fas fa-video-slash"></i>
    <span>Play Video</span>
  `;
  const btn = document.querySelector('.main__video_button');
  btn.innerHTML = html;
  btn.classList.add('active');
}

// UI Controls
function toggleChat() {
  const chatPanel = document.getElementById('chat-panel');
  chatPanel.classList.toggle('hidden');
}

function updateMyName() {
  const input = document.getElementById('live-name-input');
  if (input && input.value.trim() !== '') {
    MY_NAME = input.value.trim();
    // Update local video tag
    const myTag = document.getElementById('name-tag-my-video');
    if (myTag) {
      myTag.innerText = MY_NAME + " (You)";
    }
    // Broadcast via socket
    socket.emit('name-change-request', MY_NAME);
  }
}

function toggleInviteModal() {
  const modal = document.getElementById('invite-modal');
  modal.classList.toggle('hidden');
}

function copyToClipboard(elementId) {
  const el = document.getElementById(elementId);
  el.select();
  document.execCommand('copy');
  
  // Show quick feedback
  const originalVal = el.value;
  el.value = "Copied!";
  setTimeout(() => el.value = originalVal, 800);
}

// Allow Leave Meeting to close the tab or reload
document.querySelector('.leave_meeting').addEventListener('click', () => {
  window.location.href = '/';
});
