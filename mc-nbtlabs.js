const express = require('express');
const fileUpload = require('express-fileupload');
const nbt = require('prismarine-nbt');
const zlib = require('zlib');
const app = express();

app.use(fileUpload());
app.use(express.json({ limit: '50mb' }));
app.use(express.static('public'));

app.post('/upload', async (req, res) => {
    try {
        if (!req.files || !req.files.nbtFile) return res.status(400).send('No file.');
        const { parsed } = await nbt.parse(req.files.nbtFile.data);
        res.json(parsed);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/download', async (req, res) => {
    try {
        const buffer = nbt.writeUncompressed(req.body);
        zlib.gzip(buffer, (err, gzipped) => {
            if (err) throw err;
            res.setHeader('Content-Disposition', 'attachment; filename=level.dat');
            res.send(gzipped);
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Premium NBT Lab running on port ${PORT}`));
