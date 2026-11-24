/*
 * AI DISCLOSURE: This class was converted from the Java class Course.java
 * (edu.westga.comp4420.course_grade_calculator.model.Course) to JavaScript
 * with the assistance of an AI tool (Claude by Anthropic). The logic mirrors the
 * original Java implementation.
 */

const Subsection = require('./Subsection');

const MANDATORY_WEIGHT = 100;

const INVALID_NAME_ERROR = 'Name cannot be null or empty';
const INVALID_COURSE_ID_ERROR = 'Course ID cannot be null or empty';
const INVALID_SEMESTER_ERROR = 'Semester cannot be null or empty';
const INVALID_SUBSECTION_NULL_ERROR = 'Subsections cannot be null';
const INVALID_SUBSECTION_WEIGHT_ERROR = `Total weight of subsections must equal ${MANDATORY_WEIGHT}`;

/**
 * Represents a course with a name, course ID, semester, and a list of
 * subsections whose weights must total 100.
 */
class Course {
    #name;
    #courseId;
    #semester;
    #subsections;

    /**
     * Creates a Course with the given name, course ID, semester, and subsections.
     *
     * @param {string} name The name of the course
     * @param {string} courseId The course ID of the course
     * @param {string} semester The semester of the course
     * @param {Subsection[]} subsections The subsections of the course (weights must total 100)
     */
    constructor(name, courseId, semester, subsections) {
        if (!Course.#isNonEmptyString(name)) {
            throw new Error(INVALID_NAME_ERROR);
        }
        if (!Course.#isNonEmptyString(courseId)) {
            throw new Error(INVALID_COURSE_ID_ERROR);
        }
        if (!Course.#isNonEmptyString(semester)) {
            throw new Error(INVALID_SEMESTER_ERROR);
        }
        if (!Array.isArray(subsections)) {
            throw new Error(INVALID_SUBSECTION_NULL_ERROR);
        }
        if (!Course.#isTotalWeightValid(subsections)) {
            throw new Error(INVALID_SUBSECTION_WEIGHT_ERROR);
        }
        this.#name = name;
        this.#courseId = courseId;
        this.#semester = semester;
        this.#subsections = subsections;
    }

    //#region Getters

    /** @returns {string} The name of the course */
    get name() {
        return this.#name;
    }

    /** @returns {string} The course ID of the course */
    get courseId() {
        return this.#courseId;
    }

    /** @returns {string} The semester of the course */
    get semester() {
        return this.#semester;
    }

    /** @returns {Subsection[]} The subsections of the course */
    get subsections() {
        return this.#subsections;
    }

    /**
     * Calculates the weighted average grade of the course.
     *
     * @returns {number} The weighted average grade of the course
     */
    get weightedAverageGrade() {
        let totalWeightedScore = 0;
        for (const subsection of this.#subsections) {
            totalWeightedScore += subsection.weightedAverageGrade;
        }
        return totalWeightedScore;
    }

    /**
     * Calculates the weighted end grade of the course.
     *
     * @returns {number} The weighted end grade of the course
     */
    get weightedEndGrade() {
        let totalWeightedScore = 0;
        for (const subsection of this.#subsections) {
            totalWeightedScore += subsection.weightedEndGrade;
        }
        return totalWeightedScore;
    }

    //#endregion

    toString() {
        return `${this.#name} (${this.#courseId}) - ${this.#semester}`;
    }

    //#region Private Methods

    static #isNonEmptyString(value) {
        return typeof value === 'string' && value.trim() !== '';
    }

    static #getTotalWeight(subsections) {
        let totalWeight = 0;
        for (const subsection of subsections) {
            totalWeight += subsection.weight;
        }
        return totalWeight;
    }

    static #isTotalWeightValid(subsections) {
        return Course.#getTotalWeight(subsections) === MANDATORY_WEIGHT;
    }

    //#endregion
}

module.exports = Course;
