import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { nanoid } from 'nanoid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function ensureDataFile() {
	if (!fs.existsSync(DATA_DIR)) {
		fs.mkdirSync(DATA_DIR, { recursive: true });
	}
	if (!fs.existsSync(DB_PATH)) {
		fs.writeFileSync(DB_PATH, JSON.stringify({ tasks: [] }, null, 2), 'utf-8');
	}
}

function readDb() {
	ensureDataFile();
	try {
		const raw = fs.readFileSync(DB_PATH, 'utf-8');
		return JSON.parse(raw);
	} catch (e) {
		// Reset file on parse error to avoid crash
		const fallback = { tasks: [] };
		fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf-8');
		return fallback;
	}
}

function writeDb(db) {
	fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// GET all tasks
app.get('/api/tasks', (req, res) => {
	const db = readDb();
	res.json(db.tasks);
});

// POST create task
app.post('/api/tasks', (req, res) => {
	const { text } = req.body || {};
	if (typeof text !== 'string' || !text.trim()) {
		return res.status(400).json({ error: 'Text is required' });
	}
	const db = readDb();
	const task = {
		id: nanoid(),
		text: text.trim(),
		completed: false,
		updatedAt: new Date().toISOString()
	};
	db.tasks.push(task);
	writeDb(db);
	res.status(201).json(task);
});

// PUT update task
app.put('/api/tasks/:id', (req, res) => {
	const { id } = req.params;
	const { text, completed } = req.body || {};
	const db = readDb();
	const idx = db.tasks.findIndex(t => t.id === id);
	if (idx === -1) {
		return res.status(404).json({ error: 'Not found' });
	}
	if (typeof text === 'string') {
		db.tasks[idx].text = text.trim();
	}
	if (typeof completed === 'boolean') {
		db.tasks[idx].completed = completed;
	}
	db.tasks[idx].updatedAt = new Date().toISOString();
	writeDb(db);
	res.json(db.tasks[idx]);
});

// DELETE single task
app.delete('/api/tasks/:id', (req, res) => {
	const { id } = req.params;
	const db = readDb();
	const before = db.tasks.length;
	db.tasks = db.tasks.filter(t => t.id !== id);
	if (db.tasks.length === before) {
		return res.status(404).json({ error: 'Not found' });
	}
	writeDb(db);
	res.status(204).send();
});

// DELETE all completed tasks
app.delete('/api/tasks', (req, res) => {
	const { completed } = req.query;
	if (String(completed) !== 'true') {
		return res.status(400).json({ error: 'Specify ?completed=true to bulk delete completed tasks' });
	}
	const db = readDb();
	const before = db.tasks.length;
	db.tasks = db.tasks.filter(t => !t.completed);
	const removed = before - db.tasks.length;
	writeDb(db);
	res.json({ removed });
});

app.listen(PORT, () => {
	console.log(`Todo app running at http://localhost:${PORT}`);
});


