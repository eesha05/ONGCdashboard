const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { loadDatabase, saveDatabase } = require('./excelLoader');

const app = express();
const PORT = process.env.PORT || 8000;
const SECRET_KEY = process.env.JWT_SECRET || 'ongc_tims_secret_key_2026';

app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Demo users with bcrypt-hashed passcodes (never use real corporate credentials)
const DEMO_USERS = [
  {
    email: 'admin@ongc.co.in',
    passwordHash: bcrypt.hashSync('admin123', 10),
    role: 'admin',
    name: 'Training Administrator',
  },
  {
    email: 'user@ongc.co.in',
    passwordHash: bcrypt.hashSync('user123', 10),
    role: 'user',
    name: 'ONGC Employee',
  },
];

// Middleware: Verify JWT
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ detail: 'Authentication required' });
  }
  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ detail: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

// Middleware: Require Admin Role
function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ detail: 'Administrator privileges required' });
  }
  next();
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'ONGC Training Intelligence API' });
});

// Login endpoint
app.post('/api/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ detail: 'Corporate email and passcode are required' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = DEMO_USERS.find((u) => u.email === normalizedEmail);
  if (!user || !bcrypt.compareSync(String(password), user.passwordHash)) {
    return res.status(401).json({ detail: 'Invalid corporate email or passcode' });
  }

  const token = jwt.sign(
    { email: user.email, role: user.role, name: user.name },
    SECRET_KEY,
    { expiresIn: '24h' }
  );

  res.json({
    access_token: token,
    token_type: 'bearer',
    role: user.role,
    email: user.email,
    name: user.name,
  });
});

// Get all training tracks (Admin & User)
app.get('/api/trainings', authenticateToken, (req, res) => {
  const db = loadDatabase();
  res.json(db.trainings);
});

// Get aggregated participant analytics (Admin & User)
app.get('/api/analytics/participant', authenticateToken, (req, res) => {
  const db = loadDatabase();
  const nominations = db.nominations || [];

  const statusCounts = { Planned: 0, Attended: 0, Cancelled: 0 };
  const designationCounts = {};
  const regionCounts = {};

  for (const nom of nominations) {
    const st = nom.status || 'Planned';
    statusCounts[st] = (statusCounts[st] || 0) + 1;

    const desig = nom.designation && nom.designation !== 'N/A' ? nom.designation : 'Unspecified';
    designationCounts[desig] = (designationCounts[desig] || 0) + 1;

    const reg = nom.region && nom.region !== 'N/A' ? nom.region : 'Unspecified';
    regionCounts[reg] = (regionCounts[reg] || 0) + 1;
  }

  res.json({
    totalNominations: nominations.length,
    engagementStatus: Object.entries(statusCounts).map(([name, value]) => ({ name, value })),
    byDesignation: Object.entries(designationCounts).map(([name, value]) => ({ name, value })),
    byRegion: Object.entries(regionCounts).map(([name, value]) => ({ name, value })),
  });
});

// Get all employee nominations (Admin ONLY)
app.get('/api/nominations', authenticateToken, requireAdmin, (req, res) => {
  const db = loadDatabase();
  res.json(db.nominations || []);
});

// Add a single new training track (Admin ONLY)
app.post('/api/trainings', authenticateToken, requireAdmin, (req, res) => {
  const { track_id, course_name, vendor, method, venue, date_from } = req.body || {};

  if (!track_id || !course_name || !vendor || !method || !venue || !date_from) {
    return res.status(400).json({ detail: 'All fields are required: Track ID, Course Name, Vendor, Method, Venue, and Scheduled Date.' });
  }

  const cleanId = String(track_id).trim();
  const db = loadDatabase();

  if (db.trainings.some((t) => t.track_id.toLowerCase() === cleanId.toLowerCase())) {
    return res.status(409).json({ detail: `Duplicate Track ID: "${cleanId}" already exists in the Master Roster.` });
  }

  const newTrack = {
    track_id: cleanId,
    course_name: String(course_name).trim(),
    vendor: String(vendor).trim(),
    instructor: '',
    venue: String(venue).trim(),
    date_from: String(date_from).trim(),
    date_to: String(date_from).trim(),
    nod: 5,
    method: String(method).trim() === 'Online' ? 'Online' : 'Offline',
    raw_method: String(method).trim(),
    timings: '9:30AM - 5:30PM',
    source: 'manual',
  };

  db.trainings.unshift(newTrack);
  saveDatabase(db);

  res.status(201).json({ message: 'Training track added successfully', track: newTrack });
});

// Bulk import training tracks (Admin ONLY)
app.post('/api/trainings/bulk', authenticateToken, requireAdmin, (req, res) => {
  const { tracks } = req.body || {};
  if (!Array.isArray(tracks) || tracks.length === 0) {
    return res.status(400).json({ detail: 'No valid training tracks provided.' });
  }

  const db = loadDatabase();
  const existingIds = new Set(db.trainings.map((t) => t.track_id.toLowerCase()));
  let added = 0;
  let skipped = 0;

  for (const item of tracks) {
    const cleanId = String(item.track_id || '').trim();
    const courseName = String(item.course_name || '').trim();
    if (!cleanId || !courseName || existingIds.has(cleanId.toLowerCase())) {
      skipped++;
      continue;
    }
    existingIds.add(cleanId.toLowerCase());
    db.trainings.unshift({
      track_id: cleanId,
      course_name: courseName,
      vendor: String(item.vendor || 'Unknown').trim(),
      instructor: String(item.instructor || '').trim(),
      venue: String(item.venue || 'Unknown').trim(),
      date_from: String(item.date_from || '').trim(),
      date_to: String(item.date_to || item.date_from || '').trim(),
      nod: Number(item.nod) || 5,
      method: String(item.method || '').toLowerCase().includes('online') ? 'Online' : 'Offline',
      raw_method: String(item.method || 'Offline').trim(),
      timings: '9:30AM - 5:30PM',
      source: 'bulk_import',
    });
    added++;
  }

  saveDatabase(db);
  res.status(201).json({ message: `Imported ${added} tracks (${skipped} skipped/duplicates).`, added, skipped });
});

app.listen(PORT, () => {
  const db = loadDatabase();
  console.log(`ONGC TIMS Backend running on http://localhost:${PORT}`);
  console.log(`Loaded ${db.trainings.length} training tracks and ${db.nominations.length} nominations from Excel.`);
});
