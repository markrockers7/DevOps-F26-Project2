const Grade = require('../model/Grade');

test('check valid Grade', () => {
    var name = 'Test';
    var maxScore = 100;
    var score = 90;
    var grade = new Grade(name, maxScore, score);
    expect(grade.name).toBe(name);
    expect(grade.maxScore).toBe(maxScore);
    expect(grade.score).toBe(score);
});

//#region Test Grade Names
test('check empty Grade Name', () => {
    var name = '';
    var maxScore = 100;
    var score = 90;
    expect(() => {
        var grade = new Grade(name, maxScore, score);
    }).toThrow('Name must be a non-empty string.');
});

test('check empty space Grade Name', () => {
    var name = ' ';
    var maxScore = 100;
    var score = 90;
    expect(() => {
        var grade = new Grade(name, maxScore, score);
    }).toThrow('Name must be a non-empty string.');
});

test('check null Grade Name', () => {
    var name = null;
    var maxScore = 100;
    var score = 90;
    expect(() => {
        var grade = new Grade(name, maxScore, score);
    }).toThrow('Name must be a non-empty string.');
});

test('check numbered Grade Name', () => {
    var name = 123;
    var maxScore = 100;
    var score = 90;
    expect(() => {
        var grade = new Grade(name, maxScore, score);
    }).toThrow('Name must be a non-empty string.');
});
//#endregion

//#region Test Grade Max Score

test('check negative maxScore', () => {
    var name = 'Test';
    var maxScore = -1;
    var score = 90;
    expect(() => {
        var grade = new Grade(name, maxScore, score);
    }).toThrow('Max score must be a positive number.');
});

test('check zero maxScore', () => {
    var name = 'Test';
    var maxScore = 0;
    var score = 0;
    expect(() => {
        var grade = new Grade(name, maxScore, score);
    }).toThrow('Max score must be a positive number.');
});

test('check maxScore changed to less than score', () => {
    var name = 'Test';
    var maxScore = 100;
    var score = 90;
    var grade = new Grade(name, maxScore, score);
    expect(() => {
        grade.maxScore = 80;
    }).toThrow('Max score must be greater than or equal to the score.');
});
//#endregion

//#region Test Grade Score
test('check score greater than maxScore', () => {
    var name = 'Test';
    var maxScore = 100;
    var score = 101;
    expect(() => {
        var grade = new Grade(name, maxScore, score);
    }).toThrow('Score must be a number between 0 and max score.');
});

test('check negative score', () => {
    var name = 'Test';
    var maxScore = 100;
    var score = -1;
    expect(() => {
        var grade = new Grade(name, maxScore, score);
    }).toThrow('Score must be a number between 0 and max score.');
});

test('check score greater than maxScore after changing maxScore', () => {
    var name = 'Test';
    var maxScore = 100;
    var score = 100;
    var grade = new Grade(name, maxScore, score);
    expect(() => {
        grade.score = 101;
    }).toThrow('Score must be a number between 0 and max score.');
});
//#endregion