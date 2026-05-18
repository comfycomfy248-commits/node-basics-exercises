const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = process.argv[2] || 3000;
const FILE_PATH = path.join(__dirname, 'data.json');

const server = http.createServer(async (req, res) => {
    // Регулярний вираз для отримання id з URL виду /data/:id
    const match = req.url.match(/^\/data\/([^\/]+)$/);

    if (req.method === 'DELETE' && match) {
        const targetId = match[1];

        // 1. Читання файлу data.json
        let fileContent;
        try {
            fileContent = await fs.readFile(FILE_PATH, 'utf-8');
        } catch (err) {
            // Якщо файл не знайдено (Missing file case -> 500)
            res.writeHead(500, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Internal Server Error: data.json does not exist' }));
        }

        // 2. Парсинг вмісту файлу та перевірка на валідність JSON
        let array;
        try {
            array = JSON.parse(fileContent);
            if (!Array.isArray(array)) {
                // Якщо всередині не масив, викидаємо помилку для перехоплення в catch
                throw new Error('Malformed');
            }
        } catch (err) {
            // Якщо JSON пошкоджено (Malformed data.json case -> 400)
            res.writeHead(400, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Malformed JSON in data.json' }));
        }

        // 3. Пошук елемента в масиві
        const itemExists = array.some(item => String(item.id) === String(targetId));

        if (!itemExists) {
            // Якщо об'єкта з таким ID немає (Not found case -> 404)
            res.writeHead(404, { 'Content-Type': 'application/json' });
            return res.end(JSON.stringify({ error: 'Not Found' }));
        }

        // 4. Видаляємо об'єкт (фільтруємо масив, залишаючи всі елементи, крім обраного)
        const updatedArray = array.filter(item => String(item.id) !== String(targetId));

        // 5. Записуємо оновлений масив назад у файл
        try {
            await fs.writeFile(FILE_PATH, JSON.stringify(updatedArray, null, 2), 'utf-8');
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ message: 'Deleted successfully' }));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Failed to write file' }));
        }
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not Found' }));
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on http://127.0.0.1:${PORT}`);
});