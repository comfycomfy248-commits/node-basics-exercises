const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = process.argv[2] || 3000;
const FILE_PATH = path.join(__dirname, 'data.json');

const server = http.createServer(async (req, res) => {
    // Регулярний вираз для перевірки урла виду /data/:id (наприклад /data/2 або /data/12)
    const match = req.url.match(/^\/data\/([^\/]+)$/);

    if (req.method === 'PUT' && match) {
        const targetId = match[1]; // Отримуємо ID з рядка запиту
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', async () => {
            // 1. Перевірка на невалідний вхідний JSON (Malformed JSON)
            let updateData;
            try {
                updateData = JSON.parse(body);
            } catch (err) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Malformed JSON' }));
            }

            // 2. Читання файлу data.json
            let fileContent;
            try {
                fileContent = await fs.readFile(FILE_PATH, 'utf-8');
            } catch (err) {
                // Якщо файл не знайдено або інша системна помилка
                res.writeHead(500, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Internal Server Error: data.json does not exist' }));
            }

            // Парсимо вміст файлу (масив об'єктів)
            let array;
            try {
                array = JSON.parse(fileContent);
                if (!Array.isArray(array)) array = [];
            } catch (err) {
                array = [];
            }

            // 3. Пошук потрібного об'єкта за id
            // Перевіряємо id як рядок і як число (на випадок різних типів у data.json)
            const targetIndex = array.findIndex(item => String(item.id) === String(targetId));

            if (targetIndex === -1) {
                // Якщо об'єкт із таким id не знайдено
                res.writeHead(404, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'Not Found' }));
            }

            // 4. Оновлюємо знайдений об'єкт, зберігаючи його id, але змінюючи інші поля
            array[targetIndex] = { ...array[targetIndex], ...updateData, id: array[targetIndex].id };

            // 5. Записуємо оновлений масив назад у файл
            try {
                await fs.writeFile(FILE_PATH, JSON.stringify(array, null, 2), 'utf-8');
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(array[targetIndex]));
            } catch (err) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Failed to write file' }));
            }
        });
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not Found' }));
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on http://127.0.0.1:${PORT}`);
});
