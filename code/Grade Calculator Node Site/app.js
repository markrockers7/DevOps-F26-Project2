/*
 * AI DISCLOSURE: Parts of this file were generated with the assistance of an AI tool
 * (Claude Opus 5.5 by Anthropic): the '/' redirect route and everything in the
 * "Course Grade Calculator" section (queries, queryAll/runQuery, buildSubsection/buildCourse,
 * and the /courses and /api/delete_course routes), the "Create Course" section (form reading,
 * validation, insert, and the /courses/create routes), and the "Add Grade" section (page data,
 * grade validation, and the /courses/:courseId/grades routes). The rest is the original starter code.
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
	// function() (not =>) so `this` is the statement, which holds lastID for inserts
	db.run(sql, params, function(err) { err ? reject(err) : resolve(this); });
});

//Define function to turn a subsection row and its grade rows into a Subsection model
const buildSubsection = (subsectionRow, gradeRows) => {
	const subsection = new Subsection(subsectionRow.name, subsectionRow.weight, subsectionRow.max_grade_count, subsectionRow.dropped_grade_count);
	gradeRows.forEach((gradeRow) => subsection.addGrade(new Grade(gradeRow.name, gradeRow.max_score, gradeRow.score)));
	return subsection;
};

//Define function to load a course row's subsections and grades into a Course model (which calculates the grades)
const buildCourse = async (db, courseRow) => {
	const subsectionRows = await queryAll(db, fetchSubsectionsQuery, [courseRow.id]);
	const gradeRows = await queryAll(db, fetchCourseGradesQuery, [courseRow.id]);

	const subsections = subsectionRows.map((row) =>
		buildSubsection(row, gradeRows.filter((gradeRow) => gradeRow.subsection_id === row.id)));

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

//---------------- Create Course (AI-generated) ----------------
const MAX_COURSE_NAME_LENGTH = 100;
const COURSE_ID_PATTERN = /^[A-Za-z0-9 -]{1,20}$/;
const MAX_SEMESTER_LENGTH = 50;
const MAX_SUBSECTION_NAME_LENGTH = 50;
const MAX_GRADE_COUNT = 1000;
const REQUIRED_TOTAL_WEIGHT = 100;

const findDuplicateCourseQuery = 'SELECT id FROM course WHERE course_id = ? COLLATE NOCASE AND semester = ? COLLATE NOCASE';
const insertCourseQuery = 'INSERT INTO course (name, course_id, semester) VALUES (?, ?, ?)';
const insertSubsectionQuery = 'INSERT INTO subsection (course_id, name, weight, max_grade_count, dropped_grade_count) VALUES (?, ?, ?, ?, ?)';

//Define helpers for reading form values
const toTrimmedString = (value) => (value === undefined ? '' : String(value).trim());
const toArray = (value) => (value === undefined ? [] : [].concat(value));
//Returns the number for a whole-number string like "30", or null for anything else ("", "-1", "1.5", "abc")
const parseWholeNumber = (value) => (/^\d+$/.test(value) ? Number(value) : null);
const sumWeights = (subsections) => subsections.reduce((total, subsection) => total + (parseWholeNumber(subsection.weight) || 0), 0);
const emptySubsection = () => ({name: '', weight: '', maxGrades: '', droppedGrades: ''});

//Define function to read the create course form (course fields, pending subsections, new subsection fields)
const readCreateCourseForm = (body) => {
	const names = toArray(body.subsectionNames);
	const weights = toArray(body.subsectionWeights);
	const maxGrades = toArray(body.subsectionMaxGrades);
	const droppedGrades = toArray(body.subsectionDroppedGrades);

	return {
		course: {
			name: toTrimmedString(body.courseName),
			courseId: toTrimmedString(body.courseId),
			semester: toTrimmedString(body.semester)
		},
		subsections: names.map((name, i) => ({
			name: toTrimmedString(name),
			weight: toTrimmedString(weights[i]),
			maxGrades: toTrimmedString(maxGrades[i]),
			droppedGrades: toTrimmedString(droppedGrades[i])
		})),
		newSubsection: {
			name: toTrimmedString(body.subsectionName),
			weight: toTrimmedString(body.subsectionWeight),
			maxGrades: toTrimmedString(body.maxGrades),
			droppedGrades: toTrimmedString(body.droppedGrades)
		}
	};
};

//Define function to validate the course fields - returns every error found
const validateCourseFields = (course) => {
	const errors = [];
	if (course.name === '') {
		errors.push('Course Name is required.');
	} else if (course.name.length > MAX_COURSE_NAME_LENGTH) {
		errors.push(`Course Name must be ${MAX_COURSE_NAME_LENGTH} characters or fewer.`);
	}
	if (course.courseId === '') {
		errors.push('Course ID is required.');
	} else if (!COURSE_ID_PATTERN.test(course.courseId)) {
		errors.push('Course ID can only contain letters, numbers, spaces, and hyphens, and must be 20 characters or fewer.');
	}
	if (course.semester === '') {
		errors.push('Semester is required.');
	} else if (course.semester.length > MAX_SEMESTER_LENGTH) {
		errors.push(`Semester must be ${MAX_SEMESTER_LENGTH} characters or fewer.`);
	}
	return errors;
};

//Define function to validate one subsection against the subsections already added - returns every error found
//(mirrors the Subsection model's rules, plus unique names and a 100% total weight cap)
const validateSubsection = (subsection, otherSubsections) => {
	const errors = [];
	const weight = parseWholeNumber(subsection.weight);
	const maxGrades = parseWholeNumber(subsection.maxGrades);
	const droppedGrades = parseWholeNumber(subsection.droppedGrades);

	if (subsection.name === '') {
		errors.push('Subsection Name is required.');
	} else if (subsection.name.length > MAX_SUBSECTION_NAME_LENGTH) {
		errors.push(`Subsection Name must be ${MAX_SUBSECTION_NAME_LENGTH} characters or fewer.`);
	} else if (otherSubsections.some((other) => other.name.toLowerCase() === subsection.name.toLowerCase())) {
		errors.push(`A subsection named "${subsection.name}" has already been added.`);
	}

	if (weight === null || weight > REQUIRED_TOTAL_WEIGHT) {
		errors.push('Subsection Weight must be a whole number from 0 to 100.');
	} else {
		const newTotal = sumWeights(otherSubsections) + weight;
		if (newTotal > REQUIRED_TOTAL_WEIGHT) {
			errors.push(`A weight of ${weight}% would bring the total weight to ${newTotal}%, which is over 100%.`);
		}
	}

	if (maxGrades === null || maxGrades > MAX_GRADE_COUNT) {
		errors.push(`Max Grades must be a whole number from 0 to ${MAX_GRADE_COUNT} (0 means no limit).`);
	}
	if (droppedGrades === null || droppedGrades > MAX_GRADE_COUNT) {
		errors.push(`Dropped Grades must be a whole number from 0 to ${MAX_GRADE_COUNT} (0 means none).`);
	} else if (maxGrades !== null && maxGrades > 0 && droppedGrades >= maxGrades) {
		errors.push('Dropped Grades must be less than Max Grades.');
	}
	return errors;
};

//Define function to validate the whole course before saving - returns every error found
const validateNewCourse = async (db, form) => {
	const errors = validateCourseFields(form.course);

	if (form.course.courseId !== '' && form.course.semester !== '') {
		const duplicates = await queryAll(db, findDuplicateCourseQuery, [form.course.courseId, form.course.semester]);
		if (duplicates.length > 0) {
			errors.push(`A course with Course ID "${form.course.courseId}" already exists for ${form.course.semester}.`);
		}
	}

	if (form.subsections.length === 0) {
		errors.push('Add at least one subsection.');
	} else {
		// The pending subsections come back from the browser, so check them again before saving
		form.subsections.forEach((subsection, i) => {
			validateSubsection(subsection, form.subsections.slice(0, i))
				.forEach((error) => errors.push(`Subsection ${i + 1} (${subsection.name || 'unnamed'}): ${error}`));
		});
		const totalWeight = sumWeights(form.subsections);
		if (totalWeight !== REQUIRED_TOTAL_WEIGHT) {
			errors.push(`Subsection weights must add up to exactly 100% (currently ${totalWeight}%).`);
		}
	}

	// Final check: the form checks passed, so build the real model objects. The models have the last
	// word on what a valid course is, so if they reject it (e.g. a model rule changed), nothing is saved.
	if (errors.length === 0) {
		try {
			const subsections = form.subsections.map((subsection) => new Subsection(subsection.name,
				Number(subsection.weight), Number(subsection.maxGrades), Number(subsection.droppedGrades)));
			new Course(form.course.name, form.course.courseId, form.course.semester, subsections);
		} catch (err) {
			errors.push(err.message);
		}
	}
	return errors;
};

//Define function to insert the course and its subsections together - returns the new course's id
const insertCourse = async (db, form) => {
	await runQuery(db, 'BEGIN TRANSACTION', []);
	try {
		const result = await runQuery(db, insertCourseQuery, [form.course.name, form.course.courseId, form.course.semester]);
		for (const subsection of form.subsections) {
			await runQuery(db, insertSubsectionQuery, [result.lastID, subsection.name, Number(subsection.weight),
				Number(subsection.maxGrades), Number(subsection.droppedGrades)]);
		}
		await runQuery(db, 'COMMIT', []);
		return result.lastID;
	} catch (err) {
		await runQuery(db, 'ROLLBACK', []).catch(() => {});
		throw err;
	}
};

const renderCreateCourse = (res, form, errors) => {
	res.render('page/CreateCourseWindow', {form: form, errors: errors, totalWeight: sumWeights(form.subsections)});
};

// route to create course page
app.get('/courses/create', function(req, res) {
	renderCreateCourse(res, readCreateCourseForm({}), []);
});

// route for every button on the create course page (action = addSubsection, deleteSubsection, or addCourse)
app.post('/courses/create', async function(req, res) {
	const form = readCreateCourseForm(req.body);

	if (req.body.action === 'addSubsection') {
		const errors = validateSubsection(form.newSubsection, form.subsections);
		if (errors.length === 0) {
			form.subsections.push(form.newSubsection);
			form.newSubsection = emptySubsection();
		}
		return renderCreateCourse(res, form, errors);
	}

	if (req.body.action === 'deleteSubsection') {
		const index = parseWholeNumber(toTrimmedString(req.body.selectedSubsection));
		if (index === null || index >= form.subsections.length) {
			return renderCreateCourse(res, form, ['Select a subsection to delete.']);
		}
		form.subsections.splice(index, 1);
		return renderCreateCourse(res, form, []);
	}

	// action === 'addCourse' (also what pressing Enter in a field does)
	const db = gradesDB.connectToDB();
	try {
		const errors = await validateNewCourse(db, form);
		if (errors.length > 0) {
			return renderCreateCourse(res, form, errors);
		}
		const newCourseId = await insertCourse(db, form);
		res.redirect('/courses?courseId=' + newCourseId);
	} catch (err) {
		console.log(err);
		res.render('page/error');
	} finally {
		closeDB(db);
	}
});

//---------------- Add Grade (AI-generated) ----------------
const MAX_GRADE_NAME_LENGTH = 50;
const MAX_POINTS = 10000;

const fetchCourseQuery = 'SELECT id, name, course_id, semester FROM course WHERE id = ?';
const insertGradeQuery = 'INSERT INTO grade (subsection_id, name, max_score, score) VALUES (?, ?, ?, ?)';
// The subquery makes sure the grade belongs to this course, so a changed id can't delete another course's grade
const deleteGradeQuery = 'DELETE FROM grade WHERE id = ? AND subsection_id IN (SELECT id FROM subsection WHERE course_id = ?)';

//Returns the number for a string like "8", "8.5", or "8.75" (0 or more, up to 2 decimal places), or null for anything else
const parsePoints = (value) => (/^\d+(\.\d{1,2})?$/.test(value) ? Number(value) : null);
const emptyGrade = () => ({name: '', maxPoints: '', actualPoints: ''});
const gradePageUrl = (courseId, subsectionId) => `/courses/${courseId}/grades` + (subsectionId ? `?subsectionId=${subsectionId}` : '');

//Define function to load everything the add grade page shows - returns null if the course doesn't exist
const loadGradePageData = async (db, courseId, subsectionId) => {
	const courseRows = await queryAll(db, fetchCourseQuery, [courseId]);
	if (courseRows.length === 0) {
		return null;
	}
	const subsectionRows = await queryAll(db, fetchSubsectionsQuery, [courseId]);
	const gradeRows = await queryAll(db, fetchCourseGradesQuery, [courseId]);

	// Each subsection row gets its own grade rows attached
	const subsections = subsectionRows.map((row) => ({...row, grades: gradeRows.filter((gradeRow) => gradeRow.subsection_id === row.id)}));
	const selectedSubsection = subsections.find((subsection) => subsection.id === subsectionId) || null;
	return {course: courseRows[0], subsections: subsections, selectedSubsection: selectedSubsection};
};

//Define function to validate a new grade for the selected subsection - returns every error found
const validateGrade = (grade, subsection) => {
	const errors = [];
	const maxPoints = parseWholeNumber(grade.maxPoints);
	const actualPoints = parsePoints(grade.actualPoints);
	const isMaxPointsValid = maxPoints !== null && maxPoints >= 1 && maxPoints <= MAX_POINTS;

	if (subsection === null) {
		errors.push('Select a subsection to add the grade to.');
	} else if (subsection.max_grade_count > 0 && subsection.grades.length >= subsection.max_grade_count) {
		const gradeWord = subsection.max_grade_count === 1 ? 'grade' : 'grades';
		errors.push(`${subsection.name} already has its maximum of ${subsection.max_grade_count} ${gradeWord}. Delete one to add another.`);
	}

	if (grade.name === '') {
		errors.push('Grade Name is required.');
	} else if (grade.name.length > MAX_GRADE_NAME_LENGTH) {
		errors.push(`Grade Name must be ${MAX_GRADE_NAME_LENGTH} characters or fewer.`);
	} else if (subsection !== null && subsection.grades.some((other) => other.name.toLowerCase() === grade.name.toLowerCase())) {
		errors.push(`${subsection.name} already has a grade named "${grade.name}".`);
	}

	if (!isMaxPointsValid) {
		errors.push(`Max Points must be a whole number from 1 to ${MAX_POINTS}.`);
	}
	if (actualPoints === null) {
		errors.push('Actual Points must be a number 0 or greater, with up to 2 decimal places.');
	} else if (isMaxPointsValid && actualPoints > maxPoints) {
		errors.push(`Actual Points (${actualPoints}) cannot be more than Max Points (${maxPoints}).`);
	}

	// Final check: build the real Subsection (with its saved grades) and add the new Grade to it.
	// Grade checks the name and points, and Subsection.addGrade checks the max grade count.
	if (errors.length === 0) {
		try {
			buildSubsection(subsection, subsection.grades).addGrade(new Grade(grade.name, maxPoints, actualPoints));
		} catch (err) {
			errors.push(err.message);
		}
	}
	return errors;
};

const renderAddGrade = (res, data, grade, errors) => {
	res.render('page/AddGradeWindow', {course: data.course, subsections: data.subsections,
		selectedSubsection: data.selectedSubsection, grade: grade, errors: errors});
};

// route to add grade page (?subsectionId=X selects a subsection)
app.get('/courses/:courseId/grades', async function(req, res) {
	const db = gradesDB.connectToDB();

	try {
		const data = await loadGradePageData(db, Number(req.params.courseId), Number(req.query.subsectionId));
		if (data === null) {
			return res.redirect('/courses');
		}
		renderAddGrade(res, data, emptyGrade(), []);
	} catch (err) {
		console.log(err);
		res.render('page/error');
	} finally {
		closeDB(db);
	}
});

// route for the add grade page's buttons (action = addGrade or deleteGrade); both save right away
app.post('/courses/:courseId/grades', async function(req, res) {
	const courseId = Number(req.params.courseId);
	const subsectionId = Number(req.body.subsectionId);
	const grade = {
		name: toTrimmedString(req.body.gradeName),
		maxPoints: toTrimmedString(req.body.maxPoints),
		actualPoints: toTrimmedString(req.body.actualPoints)
	};
	const db = gradesDB.connectToDB();

	try {
		const data = await loadGradePageData(db, courseId, subsectionId);
		if (data === null) {
			return res.redirect('/courses');
		}

		if (req.body.action === 'deleteGrade') {
			const gradeId = parseWholeNumber(toTrimmedString(req.body.selectedGrade));
			const result = gradeId === null ? null : await runQuery(db, deleteGradeQuery, [gradeId, courseId]);
			if (result === null || result.changes === 0) {
				return renderAddGrade(res, data, emptyGrade(), ['Select a grade to delete.']);
			}
			return res.redirect(gradePageUrl(courseId, subsectionId));
		}

		// action === 'addGrade' (also what pressing Enter in a grade field does)
		const errors = validateGrade(grade, data.selectedSubsection);
		if (errors.length > 0) {
			return renderAddGrade(res, data, grade, errors);
		}
		await runQuery(db, insertGradeQuery, [data.selectedSubsection.id, grade.name, Number(grade.maxPoints), Number(grade.actualPoints)]);
		res.redirect(gradePageUrl(courseId, subsectionId));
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

