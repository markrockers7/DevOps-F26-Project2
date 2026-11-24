const NAME_ERROR = 'Name must be a non-empty string.';
const MAX_SCORE_ERROR = 'Max score must be a positive number.';
const MAX_SCORE_LESS_THAN_SCORE_ERROR = 'Max score must be greater than or equal to the score.';
const MIN_SCORE = 0;
/**
 * Represents a grade with a name, maximum score, and actual score.
 */
class Grade {
    #name;
    #maxScore;
    #score;
    /**
     * 
     * @param {The name of the Grade} name 
     * @param {The Maximum Score you can get for the grade} maxScore 
     * @param {The score you got for the Grade} score 
     */
    constructor(name, maxScore, score) {
        if (typeof name !== 'string' || name.trim() === '') {
            throw new Error(NAME_ERROR);
        }
        if (typeof maxScore !== 'number' || maxScore <= MIN_SCORE) {
            throw new Error(MAX_SCORE_ERROR);
        }
        if (!this.#isValidScore(score, maxScore)) {
            throw new Error('Score must be a number between 0 and max score.');
        }
        this.#name = name;
        this.#maxScore = maxScore;
        this.#score = score;
    }
    #isValidScore(score, maxScore) {
        return typeof score === 'number' && score >= 0 && score <= maxScore;
    }
    get name() {
        return this.#name;
    }
    set name(value) {
        if (typeof value !== 'string' || value.trim() === '') {
            throw new Error(NAME_ERROR);
        }
        this.#name = value;
    }
    get maxScore() {
        return this.#maxScore;
    }
    set maxScore(value) {
        if (typeof value !== 'number') {
            throw new Error(MAX_SCORE_ERROR);
            
        } else if (value <= MIN_SCORE || value < this.#score) {
            throw new Error(MAX_SCORE_LESS_THAN_SCORE_ERROR);
        }
        this.#maxScore = value;
    }
    get score() {
        return this.#score;
    }
    set score(value) {
        if (!this.#isValidScore(value, this.#maxScore)) {
            throw new Error('Score must be a number between 0 and max score.');
        }
        this.#score = value;
    }
}

module.exports = Grade;