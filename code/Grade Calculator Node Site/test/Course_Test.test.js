/*
 * AI DISCLOSURE: These tests were written with the assistance of an AI tool
 * (Claude by Anthropic). They cover the preconditions of the Course constructor
 * and validate the weightedAverageGrade and weightedEndGrade getters.
 */

const Course = require('../model/Course');
const Subsection = require('../model/Subsection');
const Grade = require('../model/Grade');

/**
 * Creates a list of subsections whose weights total 100.
 */
function createValidSubsections() {
    return [
        new Subsection('Homework', 40, 0, 0),
        new Subsection('Exams', 60, 2, 0),
    ];
}

test('check valid Course', () => {
    var name = 'Algorithms';
    var courseId = 'CS4420';
    var semester = 'Fall 2026';
    var subsections = createValidSubsections();
    var course = new Course(name, courseId, semester, subsections);
    expect(course.name).toBe(name);
    expect(course.courseId).toBe(courseId);
    expect(course.semester).toBe(semester);
    expect(course.subsections).toBe(subsections);
    expect(course.toString()).toBe('Algorithms (CS4420) - Fall 2026');
});

//#region Test Course Constructor - Name
test('check empty Course Name', () => {
    expect(() => {
        var course = new Course('', 'CS4420', 'Fall 2026', createValidSubsections());
    }).toThrow('Name cannot be null or empty');
});

test('check empty space Course Name', () => {
    expect(() => {
        var course = new Course(' ', 'CS4420', 'Fall 2026', createValidSubsections());
    }).toThrow('Name cannot be null or empty');
});

test('check null Course Name', () => {
    expect(() => {
        var course = new Course(null, 'CS4420', 'Fall 2026', createValidSubsections());
    }).toThrow('Name cannot be null or empty');
});

test('check undefined Course Name', () => {
    expect(() => {
        var course = new Course(undefined, 'CS4420', 'Fall 2026', createValidSubsections());
    }).toThrow('Name cannot be null or empty');
});

test('check non-string Course Name', () => {
    expect(() => {
        var course = new Course(123, 'CS4420', 'Fall 2026', createValidSubsections());
    }).toThrow('Name cannot be null or empty');
});
//#endregion

//#region Test Course Constructor - Course ID
test('check empty Course ID', () => {
    expect(() => {
        var course = new Course('Algorithms', '', 'Fall 2026', createValidSubsections());
    }).toThrow('Course ID cannot be null or empty');
});

test('check empty space Course ID', () => {
    expect(() => {
        var course = new Course('Algorithms', ' ', 'Fall 2026', createValidSubsections());
    }).toThrow('Course ID cannot be null or empty');
});

test('check null Course ID', () => {
    expect(() => {
        var course = new Course('Algorithms', null, 'Fall 2026', createValidSubsections());
    }).toThrow('Course ID cannot be null or empty');
});

test('check undefined Course ID', () => {
    expect(() => {
        var course = new Course('Algorithms', undefined, 'Fall 2026', createValidSubsections());
    }).toThrow('Course ID cannot be null or empty');
});

test('check non-string Course ID', () => {
    expect(() => {
        var course = new Course('Algorithms', 4420, 'Fall 2026', createValidSubsections());
    }).toThrow('Course ID cannot be null or empty');
});
//#endregion

//#region Test Course Constructor - Semester
test('check empty Course Semester', () => {
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', '', createValidSubsections());
    }).toThrow('Semester cannot be null or empty');
});

test('check empty space Course Semester', () => {
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', ' ', createValidSubsections());
    }).toThrow('Semester cannot be null or empty');
});

test('check null Course Semester', () => {
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', null, createValidSubsections());
    }).toThrow('Semester cannot be null or empty');
});

test('check undefined Course Semester', () => {
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', undefined, createValidSubsections());
    }).toThrow('Semester cannot be null or empty');
});

test('check non-string Course Semester', () => {
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', 2026, createValidSubsections());
    }).toThrow('Semester cannot be null or empty');
});
//#endregion

//#region Test Course Constructor - Subsections
test('check null Course Subsections', () => {
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', 'Fall 2026', null);
    }).toThrow('Subsections cannot be null');
});

test('check undefined Course Subsections', () => {
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', 'Fall 2026', undefined);
    }).toThrow('Subsections cannot be null');
});

test('check non-array Course Subsections', () => {
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', 'Fall 2026', new Subsection('Homework', 100, 0, 0));
    }).toThrow('Subsections cannot be null');
});

test('check empty Course Subsections', () => {
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', 'Fall 2026', []);
    }).toThrow('Total weight of subsections must equal 100');
});

test('check Course Subsections weight less than 100', () => {
    var subsections = [
        new Subsection('Homework', 40, 0, 0),
        new Subsection('Exams', 59, 0, 0),
    ];
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', 'Fall 2026', subsections);
    }).toThrow('Total weight of subsections must equal 100');
});

test('check Course Subsections weight greater than 100', () => {
    var subsections = [
        new Subsection('Homework', 40, 0, 0),
        new Subsection('Exams', 61, 0, 0),
    ];
    expect(() => {
        var course = new Course('Algorithms', 'CS4420', 'Fall 2026', subsections);
    }).toThrow('Total weight of subsections must equal 100');
});

test('check Course with a single Subsection weighted 100', () => {
    var subsections = [new Subsection('Everything', 100, 0, 0)];
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', subsections);
    expect(course.subsections).toBe(subsections);
});

test('check Course with a zero weight Subsection totaling 100', () => {
    var subsections = [
        new Subsection('Extra Credit', 0, 0, 0),
        new Subsection('Homework', 30, 0, 0),
        new Subsection('Exams', 70, 0, 0),
    ];
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', subsections);
    expect(course.subsections.length).toBe(3);
});
//#endregion

//#region Test Course Weighted Average Grade
test('check Course weighted average grade with no grades', () => {
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', createValidSubsections());
    expect(course.weightedAverageGrade).toBe(0);
});

test('check Course weighted average grade with a single Subsection', () => {
    var homework = new Subsection('Homework', 100, 0, 0);
    homework.addGrade(new Grade('HW1', 10, 7));
    homework.addGrade(new Grade('HW2', 10, 9));
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', [homework]);
    expect(course.weightedAverageGrade).toBeCloseTo(80);
});

test('check Course weighted average grade with multiple Subsections', () => {
    var homework = new Subsection('Homework', 40, 0, 0);
    homework.addGrade(new Grade('HW1', 10, 8));
    homework.addGrade(new Grade('HW2', 10, 9));
    var exams = new Subsection('Exams', 60, 2, 0);
    exams.addGrade(new Grade('Exam1', 100, 90));
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', [homework, exams]);
    // Homework: 85 * 0.4 = 34, Exams: 90 * 0.6 = 54
    expect(course.weightedAverageGrade).toBeCloseTo(88);
});

test('check Course weighted average grade with dropped grades', () => {
    var quizzes = new Subsection('Quizzes', 50, 4, 1);
    quizzes.addGrade(new Grade('Quiz1', 10, 5));
    quizzes.addGrade(new Grade('Quiz2', 10, 8));
    quizzes.addGrade(new Grade('Quiz3', 20, 18));
    var final = new Subsection('Final', 50, 1, 0);
    final.addGrade(new Grade('Final Exam', 100, 70));
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', [quizzes, final]);
    // Quizzes: drop 50% -> (80 + 90) / 2 = 85 * 0.5 = 42.5, Final: 70 * 0.5 = 35
    expect(course.weightedAverageGrade).toBeCloseTo(77.5);
});

test('check Course weighted average grade with perfect grades', () => {
    var homework = new Subsection('Homework', 40, 0, 0);
    homework.addGrade(new Grade('HW1', 10, 10));
    var exams = new Subsection('Exams', 60, 0, 0);
    exams.addGrade(new Grade('Exam1', 100, 100));
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', [homework, exams]);
    expect(course.weightedAverageGrade).toBeCloseTo(100);
});
//#endregion

//#region Test Course Weighted End Grade
test('check Course weighted end grade with no grades', () => {
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', createValidSubsections());
    expect(course.weightedEndGrade).toBeCloseTo(100);
});

test('check Course weighted end grade with a single Subsection with no max grades', () => {
    var homework = new Subsection('Homework', 100, 0, 0);
    homework.addGrade(new Grade('HW1', 10, 7));
    homework.addGrade(new Grade('HW2', 10, 9));
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', [homework]);
    expect(course.weightedEndGrade).toBeCloseTo(80);
});

test('check Course weighted end grade with missing grades', () => {
    var homework = new Subsection('Homework', 40, 0, 0);
    homework.addGrade(new Grade('HW1', 10, 8));
    homework.addGrade(new Grade('HW2', 10, 9));
    var exams = new Subsection('Exams', 60, 2, 0);
    exams.addGrade(new Grade('Exam1', 100, 90));
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', [homework, exams]);
    // Homework: 85 * 0.4 = 34, Exams: (90 + 100) / 2 = 95 * 0.6 = 57
    expect(course.weightedEndGrade).toBeCloseTo(91);
});

test('check Course weighted end grade with all grades entered', () => {
    var homework = new Subsection('Homework', 40, 2, 0);
    homework.addGrade(new Grade('HW1', 10, 8));
    homework.addGrade(new Grade('HW2', 10, 9));
    var exams = new Subsection('Exams', 60, 2, 0);
    exams.addGrade(new Grade('Exam1', 100, 90));
    exams.addGrade(new Grade('Exam2', 100, 80));
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', [homework, exams]);
    // Homework: 85 * 0.4 = 34, Exams: 85 * 0.6 = 51
    expect(course.weightedEndGrade).toBeCloseTo(85);
    expect(course.weightedEndGrade).toBeCloseTo(course.weightedAverageGrade);
});

test('check Course weighted end grade with dropped grades', () => {
    var quizzes = new Subsection('Quizzes', 50, 4, 1);
    quizzes.addGrade(new Grade('Quiz1', 10, 5));
    quizzes.addGrade(new Grade('Quiz2', 10, 8));
    quizzes.addGrade(new Grade('Quiz3', 20, 18));
    var final = new Subsection('Final', 50, 1, 0);
    final.addGrade(new Grade('Final Exam', 100, 70));
    var course = new Course('Algorithms', 'CS4420', 'Fall 2026', [quizzes, final]);
    // Quizzes: drop 50% -> (80 + 90 + 100) / 3 = 90 * 0.5 = 45, Final: 70 * 0.5 = 35
    expect(course.weightedEndGrade).toBeCloseTo(80);
});
//#endregion
