const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey'; // Use env var in production

// Cloudinary config (replace with your credentials via .env)
cloudinary.config({
  cloud_name: 'dwsn2olit',
  api_key: '359593657979211',
  api_secret: 'elm26b0feSPUVlHisZnI11lYk8o'
});


app.use(cors());
app.use(express.json());

// SQLite DB setup
const db = new sqlite3.Database('./oralvis.db');

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS scans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patientName TEXT,
    patientId TEXT,
    scanType TEXT,
    region TEXT,
    imageUrl TEXT,
    uploadDate DATETIME
  )`);

  // Seed default users
  const hashedPass = bcrypt.hashSync('password123', 10);
  db.run(`INSERT OR IGNORE INTO users (email, password, role) VALUES ('tech@example.com', ?, 'Technician')`, [hashedPass]);
  db.run(`INSERT OR IGNORE INTO users (email, password, role) VALUES ('dentist@example.com', ?, 'Dentist')`, [hashedPass]);
});

// JWT verification middleware
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Login endpoint
app.post('/login', (req, res) => {
  const { email, password } = req.body;
  db.get(`SELECT * FROM users WHERE email = ?`, [email], (err, user) => {
    if (err || !user) return res.status(400).json({ message: 'User not found' });
    if (!bcrypt.compareSync(password, user.password)) return res.status(400).json({ message: 'Invalid password' });
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, role: user.role });
  });
});

// Upload endpoint (Technician only)
const upload = multer({ dest: 'uploads/' }); // Temp storage for uploads
app.post('/upload', verifyToken, upload.single('image'), (req, res) => {
  if (req.user.role !== 'Technician') return res.status(403).json({ message: 'Forbidden' });
  const { patientName, patientId, scanType, region } = req.body;
  const filePath = req.file.path;

  cloudinary.uploader.upload(filePath, (error, result) => {
    if (error) return res.status(500).json({ message: 'Upload failed' });
    const imageUrl = result.secure_url;
    const uploadDate = new Date().toISOString();
    db.run(`INSERT INTO scans (patientName, patientId, scanType, region, imageUrl, uploadDate) 
            VALUES (?, ?, ?, ?, ?, ?)`, [patientName, patientId, scanType, region, imageUrl, uploadDate], (err) => {
      if (err) return res.status(500).json({ message: 'DB error' });
      res.json({ message: 'Scan uploaded' });
    });
  });
});

// Get scans endpoint (Dentist only)
app.get('/scans', verifyToken, (req, res) => {
  if (req.user.role !== 'Dentist') return res.status(403).json({ message: 'Forbidden' });
  db.all(`SELECT * FROM scans`, [], (err, scans) => {
    if (err) return res.status(500).json({ message: 'DB error' });
    res.json(scans);
  });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));