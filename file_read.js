const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = process.argv[2] || 3000;
const FILE_PATH = path.join(__dirname, 'data.json');

const server = http.createServer(async (req, res) => {
    if (req.method === 'GET' && req.url === '/data') {
        try {
            const fileContent = await fs.readFile(FILE_PATH, 'utf-8');
            const jsonData = JSON.parse(fileContent);

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(jsonData));
        } catch (error) {
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Bad Request: data.json cannot be parsed or found' }));
        }
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not Found' }));
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on http://127.0.0.1:${PORT}`);
});