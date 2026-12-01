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
     * Creates a new Grade instance.
     * 
     * @precondition {typeof name === 'string' && name.trim() !== ''} The name must be a non-empty string.
     * @precondition {typeof maxScore === 'number' && maxScore > MIN_SCORE} The maximum score must be a positive number.
     * @precondition {this.#isValidScore(score, maxScore)} The score must be a valid number between 0 and the maximum score.
     * @postcondition {this.#name === name && this.#maxScore === maxScore && this.#score === score} The Grade instance is initialized with the provided values.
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
    
    //#region Getters
    /**
     * Gets the name of the Grade.
     * 
     * @returns {The name of the Grade} name
     */
    get name() {
        return this.#name;
    }

    /**
     * Gets the maximum score of the Grade.
     * 
     * @returns {The maximum score of the Grade} maxScore
     */
    get maxScore() {
        return this.#maxScore;
    }

    /**
     * Gets the score of the Grade.
     * 
     * @returns {The score of the Grade} score
     */
    get score() {
        return this.#score;
    }
    //#endregion

    //#region Setters
    /**
     * Sets the name of the Grade.
     * 
     * @precondition {typeof value === 'string' && value.trim() !== ''} The name must be a non-empty string.
     * @postcondition {this.#name === value} The name of the Grade is updated to the new value.
     * 
     * @param {The name of the Grade} value
     */
    set name(value) {
        if (typeof value !== 'string' || value.trim() === '') {
            throw new Error(NAME_ERROR);
        }
        this.#name = value;
    }
    
    /**
     * Sets the maximum score of the Grade.
     * 
     * @precondition {typeof value === 'number' && value > MIN_SCORE && value >= this.#score} The maximum score must be a positive number and greater than or equal to the current score.
     * @postcondition {this.#maxScore === value} The maximum score of the Grade is updated to the new value.
     * 
     * @param {The maximum score of the Grade} value
     */
    set maxScore(value) {
        if (typeof value !== 'number') {
            throw new Error(MAX_SCORE_ERROR);
            
        } else if (value <= MIN_SCORE || value < this.#score) {
            throw new Error(MAX_SCORE_LESS_THAN_SCORE_ERROR);
        }
        this.#maxScore = value;
    }
    
    /**
     * Sets the score of the Grade.
     * 
     * @precondition {this.#isValidScore(value, this.#maxScore)} The score must be a valid number between 0 and the maximum score.
     * @postcondition {this.#score === value} The score of the Grade is updated to the new value.
     * 
     * @param {The score of the Grade} value
     */
    set score(value) {
        if (!this.#isValidScore(value, this.#maxScore)) {
            throw new Error('Score must be a number between 0 and max score.');
        }
        this.#score = value;
    }
    //#endregion

    //#region Private Methods
    #isValidScore(score, maxScore) {
        return typeof score === 'number' && score >= 0 && score <= maxScore;
    }
    //#endregion
}

module.exports = Grade;