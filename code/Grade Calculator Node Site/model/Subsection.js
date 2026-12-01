/*
 * AI DISCLOSURE: This class was converted from the Java class Subsection.java
 * (edu.westga.comp4420.course_grade_calculator.model.Subsection) to JavaScript
 * with the assistance of an AI tool (Claude by Anthropic). The logic mirrors the
 * original Java implementation, except averageGrade now drops grades by lowest
 * percentage instead of lowest raw score.
 */

const Grade = require('./Grade');

const INVALID_NAME_ERROR = 'Name cannot be null or empty';
const INVALID_WEIGHT_ERROR = 'Weight must be between 0 and 100';
const NEGATIVE_TOTAL_GRADES_ERROR = 'Total grades cannot be negative';
const NEGATIVE_DROPPED_GRADES_ERROR = 'Dropped grades cannot be negative';
const DROPPED_GRADES_GREATER_THAN_TOTAL_ERROR = 'Dropped grades cannot be greater than or equal to total grades';
const NULL_GRADE_ERROR = 'Grade cannot be null';
const TOO_MANY_GRADES_ERROR = 'Cannot add more grades than the total grade count';

const DEFAULT_MINIMUM_GRADE = 0.0;
const PERFECT_PERCENTAGE_GRADE = 100;

/**
 * Represents a subsection of a course (e.g. Homework, Exams) with a name,
 * weight, list of grades, maximum grade count, and dropped grade count.
 */
class Subsection {
    #name;
    #weight;
    #grades;
    #maxGradeCount;
    #droppedGradeCount;

    /**
     * Creates a Subsection with the given name, weight, total grades, and dropped grades.
     * Max grade count is the expected number of grades in the subsection; if it is zero there is no limit.
     * Dropped grade count is how many grades can be dropped; if it is zero no grades are dropped.
     *
     * @param {string} name The name of the subsection
     * @param {number} weight The weight of the subsection (integer 0-100)
     * @param {number} maxGradeCount The total number of grades in the subsection
     * @param {number} droppedGradeCount The number of grades that can be dropped from the subsection
     */
    constructor(name, weight, maxGradeCount, droppedGradeCount) {
        if (!Subsection.#isValidName(name)) {
            throw new Error(INVALID_NAME_ERROR);
        }
        if (!Subsection.#isValidWeight(weight)) {
            throw new Error(INVALID_WEIGHT_ERROR);
        }
        if (!Number.isInteger(maxGradeCount) || maxGradeCount < 0) {
            throw new Error(NEGATIVE_TOTAL_GRADES_ERROR);
        }
        if (!Number.isInteger(droppedGradeCount) || droppedGradeCount < 0) {
            throw new Error(NEGATIVE_DROPPED_GRADES_ERROR);
        }
        if (!Subsection.#isValidTotalGradeCount(maxGradeCount, droppedGradeCount)) {
            throw new Error(DROPPED_GRADES_GREATER_THAN_TOTAL_ERROR);
        }
        this.#name = name;
        this.#weight = weight;
        this.#grades = [];
        this.#maxGradeCount = maxGradeCount;
        this.#droppedGradeCount = droppedGradeCount;
    }

    //#region Getters

    /** @returns {string} The name of the subsection */
    get name() {
        return this.#name;
    }

    /** @returns {number} The weight of the subsection */
    get weight() {
        return this.#weight;
    }

    /** @returns {Grade[]} The grades of the subsection */
    get grades() {
        return this.#grades;
    }

    /** @returns {number} The number of grades currently in the subsection */
    get gradeCount() {
        return this.#grades.length;
    }

    /** @returns {number} The maximum number of grades in the subsection */
    get maxGradeCount() {
        return this.#maxGradeCount;
    }

    /** @returns {number} The number of grades that can be dropped */
    get droppedGradeCount() {
        return this.#droppedGradeCount;
    }

    /**
     * Calculates the average grade of the subsection, taking into account any dropped grades.
     *
     * @returns {number} The average grade, or 0 if there are no grades
     */
    get averageGrade() {
        if (this.#grades.length === 0) {
            return DEFAULT_MINIMUM_GRADE;
        }
        let total = DEFAULT_MINIMUM_GRADE;
        if (!this.#hasDroppedGrades()) {
            for (const grade of this.#grades) {
                total += Subsection.#percentageOf(grade);
            }
            total = total / this.#grades.length;
        } else if (this.#hasMoreGradesThanDropped()) {
            // Sort by percentage (not raw score) so the lowest grades are dropped
            // correctly when grades have different max scores.
            const sortedGrades = [...this.#grades].sort(
                (g1, g2) => Subsection.#percentageOf(g1) - Subsection.#percentageOf(g2)
            );
            total = Subsection.#sumPercentagesFrom(sortedGrades, this.#droppedGradeCount);
            total = total / (sortedGrades.length - this.#droppedGradeCount);
        } else {
            total = PERFECT_PERCENTAGE_GRADE;
        }
        return total;
    }

    /**
     * Calculates the weighted average grade of the subsection.
     *
     * @returns {number} The weighted average grade
     */
    get weightedAverageGrade() {
        return this.averageGrade * (this.#weight / 100.0);
    }

    /**
     * Calculates the end grade of the subsection, assuming any missing grades
     * (up to the max grade count) are perfect scores, and taking dropped grades into account.
     *
     * @returns {number} The end grade of the subsection
     */
    get endGrade() {
        if (this.#grades.length === 0) {
            return PERFECT_PERCENTAGE_GRADE;
        }
        if (this.#hasNoMaxGrades()) {
            return this.averageGrade;
        }
        if (!this.#hasDroppedGrades()) {
            return this.#noDroppedGradesEndGrade();
        }
        return this.#droppedGradesEndGrade();
    }

    /**
     * Calculates the weighted end grade of the subsection.
     *
     * @returns {number} The weighted end grade
     */
    get weightedEndGrade() {
        return this.endGrade * (this.#weight / 100.0);
    }

    //#endregion

    /**
     * Adds a grade to the subsection.
     *
     * @param {Grade} grade The grade to add
     */
    addGrade(grade) {
        if (grade === null || grade === undefined) {
            throw new Error(NULL_GRADE_ERROR);
        }
        if (this.#maxGradeCount > 0 && this.#grades.length >= this.#maxGradeCount) {
            throw new Error(TOO_MANY_GRADES_ERROR);
        }
        this.#grades.push(grade);
    }

    toString() {
        return `${this.#name} (Weight: ${this.#weight}%)`;
    }

    //#region Private Methods

    #droppedGradesEndGrade() {
        if (!this.#hasMoreGradesThanDropped()) {
            return PERFECT_PERCENTAGE_GRADE;
        }
        const sortedGrades = [...this.#grades].sort(
            (g1, g2) => Subsection.#percentageOf(g1) - Subsection.#percentageOf(g2)
        );
        let total = Subsection.#sumPercentagesFrom(sortedGrades, this.#droppedGradeCount);
        if (this.#hasLessGradesThanMax()) {
            total += (this.#maxGradeCount - this.#grades.length) * PERFECT_PERCENTAGE_GRADE;
            return total / (this.#maxGradeCount - this.#droppedGradeCount);
        }
        return total / (sortedGrades.length - this.#droppedGradeCount);
    }

    #noDroppedGradesEndGrade() {
        let total = Subsection.#sumPercentagesFrom(this.#grades, 0);
        if (this.#hasLessGradesThanMax()) {
            total += (this.#maxGradeCount - this.#grades.length) * PERFECT_PERCENTAGE_GRADE;
        }
        return total / this.#maxGradeCount;
    }

    #hasDroppedGrades() {
        return this.#droppedGradeCount > 0;
    }

    #hasMoreGradesThanDropped() {
        return this.#grades.length > this.#droppedGradeCount;
    }

    #hasLessGradesThanMax() {
        return this.#grades.length < this.#maxGradeCount;
    }

    #hasNoMaxGrades() {
        return this.#maxGradeCount === 0;
    }

    static #isValidName(name) {
        return typeof name === 'string' && name.trim() !== '';
    }

    static #isValidWeight(weight) {
        return Number.isInteger(weight) && weight >= 0 && weight <= 100;
    }

    static #isValidTotalGradeCount(maxGradeCount, droppedGradeCount) {
        if (maxGradeCount > 0) {
            return droppedGradeCount < maxGradeCount;
        }
        return true;
    }

    /**
     * Returns the percentage (0-100) a grade represents.
     * Equivalent to Grade.getPercentage() in the Java version.
     */
    static #percentageOf(grade) {
        return (grade.score / grade.maxScore) * 100;
    }

    static #sumPercentagesFrom(grades, startIndex) {
        let total = DEFAULT_MINIMUM_GRADE;
        for (let i = startIndex; i < grades.length; i++) {
            total += Subsection.#percentageOf(grades[i]);
        }
        return total;
    }

    //#endregion
}

module.exports = Subsection;
