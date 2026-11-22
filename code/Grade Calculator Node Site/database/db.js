// AI (Claude Opus 5.5) created this db.js file for the Course Grade Calculator project.

const sqlite3 = require('sqlite3');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'grades.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

/**
 * Opens the grades database, creating the file and tables if they don't exist yet.
 * Statements run on the returned connection are queued until setup has finished.
 *
 * @returns {sqlite3.Database} The open database connection
 */
const connectToDB = function() {
	fs.mkdirSync(DATA_DIR, { recursive: true }); // SQLite creates the file, not the folder

	const db = new sqlite3.Database(DB_PATH, sqlite3.OPEN_READWRITE | sqlite3.OPEN_CREATE,
		(err) => {
			if (err) {
				console.error('Connection error:', err.message);
				process.exit(1);
			}
			console.log('Connected to the SQLite database.');
		}
	);

	const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');

	// serialize() makes these run in order, before any queries you run afterwards.
	db.serialize(() => {
		// Must be set on every connection; without it ON DELETE CASCADE is ignored.
		db.run('PRAGMA foreign_keys = ON;');
		db.exec(schema, (err) => {
			if (err) {
				console.error('Schema error:', err.message);
				process.exit(1);
			}
		});
	});

	return db;
};

module.exports = { connectToDB };