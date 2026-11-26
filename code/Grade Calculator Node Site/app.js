/*
 * AI DISCLOSURE: Parts of this file were generated with the assistance of an AI tool
 * (Claude Opus 5.5 by Anthropic): the '/' redirect route and everything in the
 * "Course Grade Calculator" section (queries, queryAll/runQuery, buildCourse, and the
 * /courses and /api/delete_course routes). The rest is the original starter code.
 */

//Setup sqlite to manage db connection/query
const sqlite3 = require('sqlite3').verbose();

//Define function to connect to DB
const connectToDB = function() {
	return new sqlite3.Database('./todo-store.db', sqlite3.OPEN_READWRITE, 
									(err) => {
									  if (err){
										  console.error('Connection error:', err.message);
										  process.exit(1)
									  }
									  console.log('Connected to the SQLite database.');
									}
								);
}

//Define function to close DB
const closeDB = function(db) {
	db.close((err) => {
	  if (err) {
		  return console.error('Closure error:', err.message);
	  }
	  console.log('Database connection closed.');
	});
}


//setup express to handle routing and rendering
var express = require('express');
var app = express();
app.set('view engine', 'ejs');

//setup bodyparser to extra data from form posts
var bodyParser = require('body-parser');
app.use(bodyParser.urlencoded({ extended: true })); 

//setup static public directory (to link images from view pages)
app.use(express.static('public'))

// route to index page - launches to the course selection page (AI-generated)
app.get('/', function(req, res) {
	res.redirect('/courses');
});


//---------------- Course Grade Calculator (AI-generated) ----------------
const gradesDB = require('./database/db');
const Course = require('./model/Course');
const Subsection = require('./model/Subsection');
const Grade = require('./model/Grade');

const fetchCoursesQuery = 'SELECT id, name, course_id, semester FROM course ORDER BY name';
const fetchSubsectionsQuery = 'SELECT * FROM subsection WHERE course_id = ?';
const fetchCourseGradesQuery = 'SELECT g.* FROM grade g JOIN subsection s ON g.subsection_id = s.id WHERE s.course_id = ?';
const deleteCourseQuery = 'DELETE FROM course WHERE id = ?';

//Define generic promise wrappers for reading rows / running a statement
const queryAll = (db, sql, params) => new Promise((resolve, reject) => {
	db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows));
});
const runQuery = (db, sql, params) => new Promise((resolve, reject) => {
	db.run(sql, params, (err) => err ? reject(err) : resolve());
});

//Define function to load a course row's subsections and grades into a Course model (which calculates the grades)
const buildCourse = async (db, courseRow) => {
	const subsectionRows = await queryAll(db, fetchSubsectionsQuery, [courseRow.id]);
	const gradeRows = await queryAll(db, fetchCourseGradesQuery, [courseRow.id]);

	const subsections = subsectionRows.map((row) => {
		const subsection = new Subsection(row.name, row.weight, row.max_grade_count, row.dropped_grade_count);
		gradeRows
			.filter((gradeRow) => gradeRow.subsection_id === row.id)
			.forEach((gradeRow) => subsection.addGrade(new Grade(gradeRow.name, gradeRow.max_score, gradeRow.score)));
		return subsection;
	});

	return new Course(courseRow.name, courseRow.course_id, courseRow.semester, subsections);
};

// route to course selection page (?courseId=X selects a course)
app.get('/courses', async function(req, res) {
	const db = gradesDB.connectToDB();

	try {
		const courses = await queryAll(db, fetchCoursesQuery, []);
		const selectedId = Number(req.query.courseId);
		const selectedRow = courses.find((course) => course.id === selectedId);
		const selectedCourse = selectedRow ? await buildCourse(db, selectedRow) : null;
		res.render('page/CourseSelectionWindow', {courses: courses, selectedId: selectedId, selectedCourse: selectedCourse});
	} catch (err) {
		console.log(err);
		res.render('page/error');
	} finally {
		closeDB(db);
	}
});

// route to api call for deleting a course (subsections and grades cascade)
app.post('/api/delete_course', async function(req, res) {
	const db = gradesDB.connectToDB();

	try {
		await runQuery(db, deleteCourseQuery, [req.body.courseId]);
		res.redirect('/courses');
	} catch (err) {
		console.log(err);
		res.render('page/error');
	} finally {
		closeDB(db);
	}
});

//start the web app
app.listen(8080, function () {
	console.log('App listening on port 8080!');
});

