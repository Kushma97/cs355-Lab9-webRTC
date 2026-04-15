# 🎥 Zoom Clone

A high-performance, real-time video conferencing application inspired by Zoom. Built from scratch with a focus on premium aesthetics, seamless WebRTC peer-to-peer streaming, and a dynamic real-time networking backend.

## ✨ Features

- **P2P Video & Audio Calling**: Lightning-fast, low-latency video streaming powered by WebRTC and PeerJS.
- **Real-Time Group Chat**: Seamless text chat layered over Socket.io allowing instant communication between all room participants.
- **Premium Glassmorphic UI**: Beautiful, modern frontend designed with Vanilla CSS. Features a dynamic mesh gradient background, translucent "glass" panels, and smooth micro-animations.
- **Dynamic 16:9 Grid Layout**: Automatically scales and flexes video feeds perfectly as more participants join or leave the room to maintain optimal screen real estate.
- **Instant Invite Links**: Drop people directly into a lobby with a pre-filled Room ID using a dedicated Invitation URI.
- **Live Name Updating**: Secure Socket.io event hooks allow users to change their display name at any point and have it instantly broadcasted and updated across all peers' video overlays!
- **Media Toggles**: Integrated UI to completely disconnect/reconnect your raw media tracks (Mute Audio / Stop Video).

## 🛠️ Tech Stack

- **Backend**: Node.js, Express.js
- **Signaling Server**: Socket.io (for chat and realtime room logic), PeerJS (`ExpressPeerServer` running dedicated on port `9000`)
- **Frontend**: Vanilla HTML/JS powered by EJS Templating
- **Styling**: Vanilla CSS (CSS3 variables, flexbox, CSS grids, animations)

## 🚀 Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-repository-url>
   cd cs355-lab9-antigravity
   ```

2. **Install all dependencies:**
   ```bash
   npm install
   ```

### Running Locally

Because WebRTC relies on a separate handshake server for P2P connection details, this module runs two servers synchronously. 

1. **Start the Peer Server** (Open a new terminal tab):
   ```bash
   node peer-server.js
   ```
   *(This will run on port `9000`)*

2. **Start the Node Web Server** (Open another terminal tab):
   ```bash
   node server.js
   ```
   *(This will run on port `3000`)*

3. **Open the Application**:
   Navigate to `http://localhost:3000` in your web browser. Type your name, create a room, and share the resultant Link/ID with your friends!

## 📌 Usage & Testing note
Since browsers heavily restrict automated camera APIs, you **must explicitly allow** the Camera & Microphone permissions when the popup asks you in your browser, otherwise the WebRTC Promise will fail to distribute your feed. To test it out by yourself, simply copy the Invite link and open it inside a completely **new incognito window** or a secondary browser!
# cs355-Lab9-webRTC
