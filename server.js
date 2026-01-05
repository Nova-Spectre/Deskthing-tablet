require('dotenv').config();
const express = require('express');
const { YTMusic } = require('ytmusic-api');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 10000;

// YouTube Music instance
const ytmusic = new YTMusic();
let isInitialized = false;

// Initialize YouTube Music
async function initYTMusic() {
  if (!isInitialized) {
    try {
      await ytmusic.initialize();
      isInitialized = true;
      console.log('✅ YouTube Music initialized');
    } catch (error) {
      console.error('❌ YTMusic init failed:', error.message);
    }
  }
}

app.use(cors());
app.use(express.json());

// Serve main dashboard
app.get('/', (req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DeskThing Dashboard</title>
    <style>
        :root {
            --theme-bg-1: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            --theme-bg-2: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            --theme-bg-3: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
            --theme-bg-4: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
            --theme-bg-5: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
            --theme-bg-6: linear-gradient(135deg, #30cfd0 0%, #330867 100%);
        }
        
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            background: var(--theme-bg-1);
            color: white;
            min-height: 100vh;
            padding: 20px;
            transition: background 0.5s ease;
        }
        
        .loading-screen {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.95);
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            z-index: 9999;
        }
        
        .animation-container {
            position: relative;
            width: 200px;
            height: 200px;
            margin-bottom: 30px;
        }
        
        .wave {
            position: absolute;
            width: 200px;
            height: 200px;
            border-radius: 50%;
            border: 4px solid rgba(255,255,255,0.3);
            animation: pulse 2s ease-out infinite;
        }
        
        .wave:nth-child(2) { animation-delay: 0.3s; }
        .wave:nth-child(3) { animation-delay: 0.6s; }
        
        @keyframes pulse {
            0% { transform: scale(0.5); opacity: 1; }
            100% { transform: scale(1.5); opacity: 0; }
        }
        
        .loading-text {
            font-size: 24px;
            font-weight: 500;
            margin-bottom: 10px;
        }
        
        .loading-subtext {
            font-size: 14px;
            opacity: 0.7;
            margin-bottom: 20px;
        }
        
        .tip-text {
            font-size: 16px;
            padding: 15px 30px;
            background: rgba(255,255,255,0.1);
            border-radius: 25px;
            max-width: 90%;
            text-align: center;
        }
        
        .container { 
            max-width: 1400px; 
            margin: 0 auto; 
            opacity: 0;
        }
        
        .container.loaded { 
            animation: fadeIn 0.5s ease forwards; 
        }
        
        @keyframes fadeIn {
            to { opacity: 1; }
        }
        
        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 20px;
            flex-wrap: wrap;
            gap: 15px;
        }
        
        .theme-selector {
            display: flex;
            gap: 10px;
        }
        
        .theme-btn {
            width: 40px;
            height: 40px;
            border: 3px solid white;
            border-radius: 50%;
            cursor: pointer;
            transition: transform 0.2s;
        }
        
        .theme-btn:active { transform: scale(0.9); }
        .theme-btn.active { 
            border-width: 4px; 
            box-shadow: 0 0 20px rgba(255,255,255,0.5); 
        }
        
        .theme-1 { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
        .theme-2 { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
        .theme-3 { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
        .theme-4 { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }
        .theme-5 { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }
        .theme-6 { background: linear-gradient(135deg, #30cfd0 0%, #330867 100%); }
        
        .clock-section {
            text-align: center;
            margin: 40px 0;
            padding: 30px;
            background: rgba(255,255,255,0.1);
            backdrop-filter: blur(10px);
            border-radius: 30px;
        }
        
        #clock {
            font-size: clamp(60px, 15vw, 140px);
            font-weight: 200;
            text-shadow: 3px 3px 10px rgba(0,0,0,0.3);
            letter-spacing: 3px;
        }
        
        #date {
            font-size: clamp(18px, 4vw, 32px);
            margin-top: 15px;
            opacity: 0.9;
        }
        
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
            gap: 25px;
            margin-top: 40px;
        }
        
        .card {
            background: rgba(255, 255, 255, 0.15);
            backdrop-filter: blur(15px);
            border-radius: 25px;
            padding: 30px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.2);
            border: 1px solid rgba(255,255,255,0.2);
        }
        
        .card h2 {
            font-size: 28px;
            margin-bottom: 25px;
            display: flex;
            align-items: center;
            gap: 12px;
        }
        
        button {
            background: rgba(255,255,255,0.25);
            border: 2px solid rgba(255,255,255,0.4);
            padding: 16px 28px;
            border-radius: 15px;
            color: white;
            font-size: 17px;
            font-weight: 500;
            cursor: pointer;
            margin: 8px 5px;
            transition: all 0.3s;
            min-width: 120px;
        }
        
        button:active {
            transform: scale(0.95);
            background: rgba(255,255,255,0.4);
        }
        
        .music-info {
            background: rgba(0,0,0,0.3);
            padding: 20px;
            border-radius: 15px;
            margin: 20px 0;
            min-height: 100px;
        }
        
        .track-name {
            font-size: 20px;
            font-weight: 600;
            margin-bottom: 8px;
        }
        
        .artist-name {
            font-size: 16px;
            opacity: 0.85;
        }
        
        .search-box {
            width: 100%;
            padding: 15px;
            border-radius: 12px;
            border: 2px solid rgba(255,255,255,0.3);
            background: rgba(255,255,255,0.2);
            color: white;
            font-size: 16px;
            margin-bottom: 15px;
        }
        
        .search-box::placeholder { color: rgba(255,255,255,0.7); }
        
        .controls-row {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            justify-content: center;
        }
        
        .color-picker-container {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(60px, 1fr));
            gap: 12px;
            margin: 20px 0;
        }
        
        .color-btn {
            width: 100%;
            aspect-ratio: 1;
            border-radius: 12px;
            border: 3px solid rgba(255,255,255,0.3);
            cursor: pointer;
            transition: all 0.2s;
        }
        
        .color-btn:active {
            transform: scale(0.9);
            border-color: white;
        }
        
        .brightness-slider {
            width: 100%;
            height: 40px;
            margin: 20px 0;
        }
        
        @media (max-width: 768px) {
            button { min-width: 100px; padding: 14px 20px; font-size: 15px; }
            .grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="loading-screen" id="loadingScreen">
        <div class="animation-container">
            <div class="wave"></div>
            <div class="wave"></div>
            <div class="wave"></div>
        </div>
        <div class="loading-text">☕ Waking up your dashboard...</div>
        <div class="loading-subtext">First load takes ~50 seconds on free tier</div>
        <div class="tip-text">💡 Tip: Keep the tab open to avoid cold starts</div>
    </div>

    <div class="container" id="mainContainer">
        <div class="header">
            <h1>🎯 DeskThing</h1>
            <div class="theme-selector">
                <div class="theme-btn theme-1 active" onclick="changeTheme(1)"></div>
                <div class="theme-btn theme-2" onclick="changeTheme(2)"></div>
                <div class="theme-btn theme-3" onclick="changeTheme(3)"></div>
                <div class="theme-btn theme-4" onclick="changeTheme(4)"></div>
                <div class="theme-btn theme-5" onclick="changeTheme(5)"></div>
                <div class="theme-btn theme-6" onclick="changeTheme(6)"></div>
            </div>
        </div>
        
        <div class="clock-section">
            <div id="clock">00:00:00</div>
            <div id="date">Loading...</div>
        </div>
        
        <div class="grid">
            <!-- YouTube Music Card -->
            <div class="card">
                <h2>🎵 YouTube Music</h2>
                <input type="text" class="search-box" id="searchBox" 
                       placeholder="Search for songs..." 
                       onkeypress="if(event.key==='Enter') searchMusic()">
                <button onclick="searchMusic()">🔍 Search</button>
                
                <div class="music-info" id="musicInfo">
                    <div class="track-name">Search for music</div>
                    <div class="artist-name">Enter song name above</div>
                </div>
                
                <div class="controls-row">
                    <button onclick="musicControl('play')">▶️ Play</button>
                    <button onclick="musicControl('pause')">⏸️ Pause</button>
                </div>
            </div>
            
            <!-- Smart Lights Card -->
            <div class="card">
                <h2>💡 Smart Lights</h2>
                
                <div class="controls-row">
                    <button onclick="sendLightCommand('on')">💡 On</button>
                    <button onclick="sendLightCommand('off')">🌙 Off</button>
                </div>
                
                <h3 style="margin: 20px 0 10px 0; font-size: 18px;">Colors</h3>
                <div class="color-picker-container">
                    <div class="color-btn" style="background: #FF0000;" onclick="setColor('red')"></div>
                    <div class="color-btn" style="background: #00FF00;" onclick="setColor('green')"></div>
                    <div class="color-btn" style="background: #0000FF;" onclick="setColor('blue')"></div>
                    <div class="color-btn" style="background: #FFFF00;" onclick="setColor('yellow')"></div>
                    <div class="color-btn" style="background: #FF00FF;" onclick="setColor('magenta')"></div>
                    <div class="color-btn" style="background: #00FFFF;" onclick="setColor('cyan')"></div>
                    <div class="color-btn" style="background: #FFA500;" onclick="setColor('orange')"></div>
                    <div class="color-btn" style="background: #800080;" onclick="setColor('purple')"></div>
                    <div class="color-btn" style="background: #FFC0CB;" onclick="setColor('pink')"></div>
                    <div class="color-btn" style="background: #FFFFFF; border-color: #666;" onclick="setColor('white')"></div>
                </div>
                
                <h3 style="margin: 20px 0 10px 0; font-size: 18px;">Brightness</h3>
                <input type="range" class="brightness-slider" min="0" max="100" value="100" 
                       oninput="setBrightness(this.value)">
            </div>
        </div>
    </div>
    
    <script>
        setTimeout(() => {
            document.getElementById('loadingScreen').style.display = 'none';
            document.getElementById('mainContainer').classList.add('loaded');
        }, 1000);
        
        function updateClock() {
            const now = new Date();
            const options = { timeZone: 'Asia/Kolkata', hour12: false };
            document.getElementById('clock').textContent = 
                now.toLocaleTimeString('en-IN', options);
            document.getElementById('date').textContent = 
                now.toLocaleDateString('en-IN', {
                    timeZone: 'Asia/Kolkata',
                    weekday: 'long', year: 'numeric',
                    month: 'long', day: 'numeric'
                });
        }
        setInterval(updateClock, 1000);
        updateClock();
        
        function changeTheme(num) {
            document.body.style.background = \`var(--theme-bg-\${num})\`;
            document.querySelectorAll('.theme-btn').forEach(btn => btn.classList.remove('active'));
            document.querySelector(\`.theme-\${num}\`).classList.add('active');
            localStorage.setItem('theme', num);
        }
        
        const savedTheme = localStorage.getItem('theme') || 1;
        changeTheme(savedTheme);
        
        let currentVideoId = null;
        
        async function searchMusic() {
            const query = document.getElementById('searchBox').value;
            if (!query) return;
            
            try {
                const response = await fetch('/api/music/search', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ query })
                });
                const data = await response.json();
                
                if (data.results && data.results.length > 0) {
                    const song = data.results[0];
                    currentVideoId = song.videoId;
                    document.getElementById('musicInfo').innerHTML = \`
                        <div class="track-name">\${song.name}</div>
                        <div class="artist-name">\${song.artist?.name || 'Unknown Artist'}</div>
                    \`;
                }
            } catch (error) {
                console.error('Search error:', error);
            }
        }
        
        function musicControl(action) {
            if (!currentVideoId && action === 'play') {
                alert('Please search and select a song first');
                return;
            }
            
            if (action === 'play' && currentVideoId) {
                window.open(\`https://music.youtube.com/watch?v=\${currentVideoId}\`, '_blank');
            }
        }
        
        function sendLightCommand(command) {
            fetch(\`/api/lights/\${command}\`, {
                method: 'POST'
            }).then(response => response.json())
              .then(data => {
                  event.target.style.background = 'rgba(0,255,0,0.4)';
                  setTimeout(() => event.target.style.background = '', 300);
              });
        }
        
        function setColor(color) {
            fetch('/api/lights/color', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ color })
            }).then(() => {
                event.target.style.transform = 'scale(0.9)';
                setTimeout(() => event.target.style.transform = '', 200);
            });
        }
        
        function setBrightness(value) {
            fetch('/api/lights/brightness', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ brightness: parseInt(value) })
            });
        }
    </script>
</body>
</html>
  `);
});

// YouTube Music API
app.post('/api/music/search', async (req, res) => {
  try {
    await initYTMusic();
    const { query } = req.body;
    const results = await ytmusic.searchSongs(query);
    res.json({ results: results.slice(0, 5) });
  } catch (error) {
    res.json({ error: error.message, results: [] });
  }
});

// Lights API
app.post('/api/lights/:action', (req, res) => {
  const { action } = req.params;
  console.log(`Light action: ${action}`);
  res.json({ success: true, action });
});

app.post('/api/lights/color', (req, res) => {
  const { color } = req.body;
  console.log(`Light color: ${color}`);
  res.json({ success: true, color });
});

app.post('/api/lights/brightness', (req, res) => {
  const { brightness } = req.body;
  console.log(`Light brightness: ${brightness}`);
  res.json({ success: true, brightness });
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', initialized: isInitialized });
});

app.listen(PORT, '0.0.0.0', async () => {
  console.log(`✅ Server running on port ${PORT}`);
  await initYTMusic();
});