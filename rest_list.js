const http = require('http');
const fs = require('fs');
const path = require('path');

const port = process.argv[2] || 3000;
const filePath = path.join(__dirname, 'data.json');

const server = http.createServer((req, res) => {
  if (req.url === '/items' && req.method === 'GET') {
    fs.readFile(filePath, 'utf8', (err, data) => {
      if (err) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Internal Server Error' }));
        return;
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(data);
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not Found' }));
  }
});

server.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});