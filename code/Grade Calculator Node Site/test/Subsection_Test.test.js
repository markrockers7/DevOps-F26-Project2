const Subsection = require('../model/Subsection');
const Grade = require('../model/Grade');

test('check valid Subsection', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    expect(subsection.name).toBe(name);
    expect(subsection.weight).toBe(weight);
    expect(subsection.maxGradeCount).toBe(maxGradeCount);
    expect(subsection.droppedGradeCount).toBe(droppedGradeCount);
    expect(subsection.gradeCount).toBe(0);
    expect(subsection.grades).toEqual([]);
    expect(subsection.toString()).toBe('Test (Weight: 50%)');
});

//#region Test Subsection Constructor
test('check empty Subsection Name', () => {
    var name = '';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    expect(() => {
        var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    }).toThrow('Name cannot be null or empty');
});

test('check empty space Subsection Name', () => {
    var name = ' ';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    expect(() => {
        var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    }).toThrow('Name cannot be null or empty');
});

test('check negative Subsection Weight', () => {
    var name = 'Test';
    var weight = -1;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    expect(() => {
        var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    }).toThrow('Weight must be between 0 and 100');
});

test('check Subsection Weight greater than 100', () => {
    var name = 'Test';
    var weight = 101;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    expect(() => {
        var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    }).toThrow('Weight must be between 0 and 100');
});

test('check Subsection Weight as a decimal', () => {
    var name = 'Test';
    var weight = 50.5;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    expect(() => {
        var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    }).toThrow('Weight must be between 0 and 100');
});

test('check Subsection Weight as 100', () => {
    var name = 'Test';
    var weight = 100;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    expect(subsection.name).toBe(name);
    expect(subsection.weight).toBe(weight);
    expect(subsection.maxGradeCount).toBe(maxGradeCount);
    expect(subsection.droppedGradeCount).toBe(droppedGradeCount);
    expect(subsection.gradeCount).toBe(0);
    expect(subsection.grades).toEqual([]);
});

test('check negative Subsection Max Grade Count', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = -1;
    var droppedGradeCount = 2;
    expect(() => {
        var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    }).toThrow('Total grades cannot be negative');
});

test('check negative Subsection Dropped Grade Count', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = -1;
    expect(() => {
        var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    }).toThrow('Dropped grades cannot be negative');
});

//#endregion

//#region Test Subsection Add Grade(s)
test('check adding a valid grade to Subsection', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var grade = new Grade('Test 1', 100, 80);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade);
    expect(subsection.gradeCount).toBe(1);
    expect(subsection.grades).toEqual([grade]);
});

test('check adding a null grade to Subsection', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    expect(() => {
        subsection.addGrade(null);
    }).toThrow('Grade cannot be null');
});
//#endregion

//#region Test Subsection Average Grade Calculation
test('check average grade calculation with no dropped grades and no grades added', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 0;
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    expect(subsection.averageGrade).toBe(0); // Average of 0 since there are no grades
});

test('check average grade calculation with no dropped grades and some grades added', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 0;
    var grade1 = new Grade('Test 1', 100, 80);
    var grade2 = new Grade('Test 2', 100, 90);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    expect(subsection.averageGrade).toBe(85); // Average of 80 and 90
});

test('check average grade calculation with no dropped grades and max grades added', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 0;
    var grade1 = new Grade('Test 1', 100, 80);
    var grade2 = new Grade('Test 2', 100, 90);
    var grade3 = new Grade('Test 3', 100, 70);
    var grade4 = new Grade('Test 4', 100, 85);
    var grade5 = new Grade('Test 5', 100, 95);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    subsection.addGrade(grade3);
    subsection.addGrade(grade4);
    subsection.addGrade(grade5);
    expect(subsection.averageGrade).toBe(84); // Average of 80, 90, 70, 85, and 95
});

test('check average grade calculation with dropped grades and no grades added', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    expect(subsection.averageGrade).toBe(0); // Average of 0 since there are no grades
});

test('check average grade calculation with dropped grades and equal number of grades to dropped', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var grade1 = new Grade('Test 1', 100, 80);
    var grade2 = new Grade('Test 2', 100, 90);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    expect(subsection.averageGrade).toBe(100); // Average of 100 since both grades are dropped
});

test('check average grade calculation with dropped grades and one more grade than dropped', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var grade1 = new Grade('Test 1', 100, 80);
    var grade2 = new Grade('Test 2', 100, 90);
    var grade3 = new Grade('Test 3', 100, 70);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    subsection.addGrade(grade3);
    expect(subsection.averageGrade).toBe(90); // Average of 90 since 80 and 70 are dropped
});

test('check average grade calculation with dropped grades and more grades than dropped', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var grade1 = new Grade('Test 1', 100, 80);
    var grade2 = new Grade('Test 2', 100, 90);
    var grade3 = new Grade('Test 3', 100, 70);
    var grade4 = new Grade('Test 4', 100, 85);
    var grade5 = new Grade('Test 5', 100, 95);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    subsection.addGrade(grade3);
    subsection.addGrade(grade4);
    subsection.addGrade(grade5);
    expect(subsection.averageGrade).toBe(90); // Average of 90, 85, and 95
});

test('check average grade calculation with grades having different max scores', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 0;
    var droppedGradeCount = 1;
    var grade1 = new Grade('Test 1', 10, 9); // 90%
    var grade2 = new Grade('Test 2', 200, 160); // 80%
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    expect(subsection.averageGrade).toBe(90);
});

//#endregion

//region Test Subsection End Grade Calculation
test('check end grade calculation with max amount of grades, no grades added, no dropped grades', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 0;
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    expect(subsection.endGrade).toBe(100);
});

test('check end grade calculation with max amount of grades, one grade added, no dropped grades', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 0;
    var grade1 = new Grade('Test 1', 100, 80);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    expect(subsection.endGrade).toBe(96); // Average of 80, 100, 100, 100, and 100
});

test('check end grade calculation with max amount of grades, some grades added, no dropped grades', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 0;
    var grade1 = new Grade('Test 1', 100, 80);
    var grade2 = new Grade('Test 2', 100, 90);
    var grade3 = new Grade('Test 3', 100, 70);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    subsection.addGrade(grade3);
    expect(subsection.endGrade).toBe(88); // Average of 80, 90, 70, 100, and 100
});

test('check end grade calculation with max amount of grades, all grades added, no dropped grades', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 0;
    var grade1 = new Grade('Test 1', 100, 80);
    var grade2 = new Grade('Test 2', 100, 90);
    var grade3 = new Grade('Test 3', 100, 70);
    var grade4 = new Grade('Test 4', 100, 85);
    var grade5 = new Grade('Test 5', 100, 95);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    subsection.addGrade(grade3);
    subsection.addGrade(grade4);
    subsection.addGrade(grade5);
    expect(subsection.endGrade).toBe(84); // Average of 80, 90, 70, 85, and 95
});

test('check end grade calculation with max amount of grades, no grades added, some dropped grades', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    expect(subsection.endGrade).toBe(100);
});

test('check end grade calculation with max amount of grades, one grade added, some dropped grades', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var grade1 = new Grade('Test 1', 100, 80);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);

    expect(subsection.endGrade).toBe(100);
});

test('check end grade calculation with max amount of grades, some grades added, some dropped grades', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var grade1 = new Grade('Test 1', 100, 80);
    var grade2 = new Grade('Test 2', 100, 90);
    var grade3 = new Grade('Test 3', 100, 70);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    subsection.addGrade(grade3);

    expect(subsection.endGrade).toBeCloseTo(96.67, 2); // Average of 90, 100, and 100
});

test('check end grade calculation with max amount of grades, all grades added, some dropped grades', () => {
    var name = 'Test';
    var weight = 50;
    var maxGradeCount = 5;
    var droppedGradeCount = 2;
    var grade1 = new Grade('Test 1', 100, 80);
    var grade2 = new Grade('Test 2', 100, 90);
    var grade3 = new Grade('Test 3', 100, 70);
    var grade4 = new Grade('Test 4', 100, 85);
    var grade5 = new Grade('Test 5', 100, 95);
    var subsection = new Subsection(name, weight, maxGradeCount, droppedGradeCount);
    subsection.addGrade(grade1);
    subsection.addGrade(grade2);
    subsection.addGrade(grade3);
    subsection.addGrade(grade4);
    subsection.addGrade(grade5);

    expect(subsection.endGrade).toBe(90); // Average of 95, 90, and 85
});
//#endregion