const express = require('express');
const multer = require('multer');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static frontend files from current directory
app.use(express.static(__dirname));

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(__dirname, 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Setup Multer storage for structured user uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        // Get username or default to 'public'
        let username = req.body.username || req.query.username || 'general';
        // Sanitize username for folder safety
        username = username.replace(/[^a-zA-Z0-9_-]/g, '_');

        // Organize by user folder
        const userDir = path.join(UPLOADS_DIR, username);
        if (!fs.existsSync(userDir)) {
            fs.mkdirSync(userDir, { recursive: true });
        }
        cb(null, userDir);
    },
    filename: (req, file, cb) => {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const ext = path.extname(file.originalname);
        const basename = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
        cb(null, `${basename}_${timestamp}${ext}`);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
    fileFilter: (req, file, cb) => {
        if (file.originalname.match(/\.(xlsx|xls)$/i)) {
            cb(null, true);
        } else {
            cb(new Error('Hanya file Excel (.xlsx / .xls) yang diperbolehkan!'), false);
        }
    }
});

// Endpoint untuk upload file Excel dengan struktur folder per user
app.post('/api/upload', upload.single('excelFile'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'Tidak ada file yang diunggah.' });
        }

        const username = req.body.username || 'general';
        const relativePath = path.relative(__dirname, req.file.path);

        console.log(`[UPLOAD] User: ${username} | File: ${req.file.originalname} | Saved to: ${relativePath}`);

        res.json({
            success: true,
            message: 'File Excel berhasil diunggah dan disimpan dengan rapi!',
            data: {
                originalName: req.file.originalname,
                filename: req.file.filename,
                username: username,
                path: relativePath,
                size: req.file.size,
                uploadedAt: new Date().toISOString()
            }
        });
    } catch (err) {
        console.error('[UPLOAD ERROR]', err);
        res.status(500).json({ success: false, message: err.message });
    }
});

// Endpoint untuk list file yang diunggah (bisa difilter per user)
app.get('/api/files', (req, res) => {
    try {
        const result = [];
        if (fs.existsSync(UPLOADS_DIR)) {
            const users = fs.readdirSync(UPLOADS_DIR);
            users.forEach(user => {
                const userPath = path.join(UPLOADS_DIR, user);
                if (fs.statSync(userPath).isDirectory()) {
                    const files = fs.readdirSync(userPath);
                    files.forEach(file => {
                        const filePath = path.join(userPath, file);
                        const stats = fs.statSync(filePath);
                        result.push({
                            username: user,
                            filename: file,
                            path: path.relative(__dirname, filePath),
                            size: stats.size,
                            createdAt: stats.birthtime
                        });
                    });
                }
            });
        }
        res.json({ success: true, files: result });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

app.listen(PORT, () => {
    console.log(`============================================================`);
    console.log(`🚀 Dashboard Performance H23 running on http://localhost:${PORT}`);
    console.log(`📂 Database uploads organized at: ${UPLOADS_DIR}`);
    console.log(`============================================================`);
});
