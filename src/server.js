const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

const projectRoot = path.resolve(__dirname, '..');
const publicPath = path.join(projectRoot, 'public');

app.use(express.static(publicPath));

app.get('*', (req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
});

app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('Сервер успешно запущен!');
    console.log('='.repeat(60));
    console.log(`Папка проекта: ${projectRoot}`);
    console.log(`Статические файлы: ${publicPath}`);
    console.log(`Откройте в браузере: http://localhost:${PORT}`);
    console.log('='.repeat(60));
    console.log('='.repeat(60));
});