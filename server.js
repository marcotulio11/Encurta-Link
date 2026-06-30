const http = require('http');
const url = require('url');

const PORT = 3000;

const urlDatabase = {};

function generateShortCode() {
  return Math.random().toString(36).substring(2, 8);
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;

  if (path === '/' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>EncurtaLink - Encurtador de URLs</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            max-width: 800px;
            margin: 50px auto;
            padding: 20px;
            background-color: #f5f5f5;
          }
          .container {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          }
          h1 {
            color: #333;
            text-align: center;
          }
          input {
            width: 70%;
            padding: 12px;
            margin: 10px 0;
            border: 1px solid #ddd;
            border-radius: 5px;
            font-size: 16px;
          }
          button {
            width: 25%;
            padding: 12px;
            background-color: #007bff;
            color: white;
            border: none;
            border-radius: 5px;
            font-size: 16px;
            cursor: pointer;
          }
          button:hover {
            background-color: #0056b3;
          }
          .result {
            margin-top: 20px;
            padding: 15px;
            background-color: #e9ecef;
            border-radius: 5px;
            display: none;
          }
          .result a {
            color: #007bff;
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🔗 EncurtaLink</h1>
          <form id="urlForm">
            <input type="url" id="urlInput" placeholder="Cole sua URL longa aqui..." required>
            <button type="submit">Encurtar</button>
          </form>
          <div class="result" id="result">
            <p>Link curto: <a id="shortUrl" href=""></a></p>
          </div>
        </div>
        <script>
          document.getElementById('urlForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const url = document.getElementById('urlInput').value;
            
            const response = await fetch('/shorten', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url })
            });
            
            const data = await response.json();
            const resultDiv = document.getElementById('result');
            const shortUrlLink = document.getElementById('shortUrl');
            
            shortUrlLink.href = data.shortUrl;
            shortUrlLink.textContent = data.shortUrl;
            resultDiv.style.display = 'block';
          });
        </script>
      </body>
      </html>
    `);
  } else if (path === '/shorten' && req.method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      const { url: longUrl } = JSON.parse(body);
      let shortCode = generateShortCode();
      
      while (urlDatabase[shortCode]) {
        shortCode = generateShortCode();
      }
      
      urlDatabase[shortCode] = longUrl;
      const shortUrl = `http://localhost:${PORT}/${shortCode}`;
      
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ shortUrl, shortCode, originalUrl: longUrl }));
    });
  } else if (path.length > 1) {
    const shortCode = path.substring(1);
    const longUrl = urlDatabase[shortCode];
    
    if (longUrl) {
      res.writeHead(302, { Location: longUrl });
      res.end();
    } else {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Link não encontrado!');
    }
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Página não encontrada!');
  }
});

server.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
