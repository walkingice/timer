/**
 * Timer Web App - Main JavaScript File
 * A simple web app to provide timer function with countup and countdown modes
 */

// Time formatting and validation utilities

/**
 * Timer range constants
 */
const TIMER_LIMITS = {
    MAX_SECONDS: 359999,    // 99:59:59 in seconds
    MIN_SECONDS: -359999,   // -99:59:59 in seconds
    DEFAULT_COUNTDOWN: 300  // 5 minutes default
};

/**
 * Convert seconds to HH:MM:SS format with support for negative values
 * @param {number} totalSeconds - The time value in seconds
 * @returns {string} Formatted time string (e.g., "01:30:45", "-02:15:30")
 */
function formatTime(totalSeconds) {
    if (typeof totalSeconds !== 'number' || isNaN(totalSeconds)) {
        throw new Error('Input must be a valid number');
    }

    // Handle negative values
    const isNegative = totalSeconds < 0;
    const absSeconds = Math.abs(totalSeconds);

    // Calculate hours, minutes, and seconds
    const hours = Math.floor(absSeconds / 3600);
    const minutes = Math.floor((absSeconds % 3600) / 60);
    const seconds = Math.floor(absSeconds % 60);

    // Format with leading zeros
    const formatComponent = (value) => value.toString().padStart(2, '0');

    const formattedTime = `${formatComponent(hours)}:${formatComponent(minutes)}:${formatComponent(seconds)}`;

    // Add negative sign if needed
    return isNegative ? `-${formattedTime}` : formattedTime;
}

/**
 * Parse HH:MM:SS format string to seconds with support for negative values
 * @param {string} timeString - Time string in HH:MM:SS format (e.g., "01:30:45", "-02:15:30")
 * @returns {number} Total seconds
 */
function parseTimeString(timeString) {
    if (typeof timeString !== 'string') {
        throw new Error('Input must be a string');
    }

    // Check for negative sign
    const isNegative = timeString.startsWith('-');
    const cleanTimeString = isNegative ? timeString.slice(1) : timeString;

    // Validate format with regex (HH:MM:SS)
    const timeRegex = /^(\d{1,2}):(\d{2}):(\d{2})$/;
    const match = cleanTimeString.match(timeRegex);

    if (!match) {
        throw new Error('Invalid time format. Expected HH:MM:SS');
    }

    const hours = parseInt(match[1], 10);
    const minutes = parseInt(match[2], 10);
    const seconds = parseInt(match[3], 10);

    // Validate ranges
    if (hours > 99) {
        throw new Error('Hours cannot exceed 99');
    }
    if (minutes > 59) {
        throw new Error('Minutes cannot exceed 59');
    }
    if (seconds > 59) {
        throw new Error('Seconds cannot exceed 59');
    }

    // Convert to total seconds
    const totalSeconds = hours * 3600 + minutes * 60 + seconds;

    return isNegative ? -totalSeconds : totalSeconds;
}

/**
 * Check if a time value is within the valid range (-99:59:59 to 99:59:59)
 * @param {number} seconds - Time value in seconds
 * @returns {boolean} True if within valid range
 */
function isValidTimeRange(seconds) {
    if (typeof seconds !== 'number' || isNaN(seconds)) {
        return false;
    }

    return seconds >= TIMER_LIMITS.MIN_SECONDS && seconds <= TIMER_LIMITS.MAX_SECONDS;
}

/**
 * Validate and clamp time value to valid range
 * @param {number} seconds - Time value in seconds
 * @returns {number} Clamped time value within valid range
 */
function validateTimeRange(seconds) {
    if (typeof seconds !== 'number' || isNaN(seconds)) {
        throw new Error('Input must be a valid number');
    }

    // Clamp to valid range
    if (seconds > TIMER_LIMITS.MAX_SECONDS) {
        return TIMER_LIMITS.MAX_SECONDS;
    }
    if (seconds < TIMER_LIMITS.MIN_SECONDS) {
        return TIMER_LIMITS.MIN_SECONDS;
    }

    return seconds;
}

/**
 * Get formatted time display components
 * @param {number} totalSeconds - Time value in seconds
 * @returns {object} Object with hours, minutes, seconds, isNegative properties
 */
function getTimeComponents(totalSeconds) {
    if (typeof totalSeconds !== 'number' || isNaN(totalSeconds)) {
        throw new Error('Input must be a valid number');
    }

    const isNegative = totalSeconds < 0;
    const absSeconds = Math.abs(totalSeconds);

    const hours = Math.floor(absSeconds / 3600);
    const minutes = Math.floor((absSeconds % 3600) / 60);
    const seconds = Math.floor(absSeconds % 60);

    return {
        hours,
        minutes,
        seconds,
        isNegative,
        formatted: formatTime(totalSeconds)
    };
}

class Timer {
    constructor() {
        // Core properties as specified in architecture
        this.mode = 'countdown';                        // 'countup' or 'countdown'
        this.starting_value = TIMER_LIMITS.DEFAULT_COUNTDOWN;  // seconds (5 mins default for countdown)
        this.current_value = TIMER_LIMITS.DEFAULT_COUNTDOWN;   // current seconds
        this.is_running = false;                        // timer state

        // Additional properties for functionality
        this.interval_id = null;           // for setInterval reference
        this.callbacks = {                 // event callbacks
            onUpdate: null,
            onComplete: null,
            onModeChange: null
        };
    }

    /**
     * Get current mode
     * @returns {string} 'countup' or 'countdown'
     */
    getMode() {
        return this.mode;
    }

    /**
     * Get starting value in seconds
     * @returns {number} starting value
     */
    getStartingValue() {
        return this.starting_value;
    }

    /**
     * Get current value in seconds
     * @returns {number} current value
     */
    getCurrentValue() {
        return this.current_value;
    }

    /**
     * Check if timer is running
     * @returns {boolean} running state
     */
    isRunning() {
        return this.is_running;
    }

    /**
     * Set timer mode and update default values
     * @param {string} mode - 'countup' or 'countdown'
     */
    setMode(mode) {
        if (mode !== 'countup' && mode !== 'countdown') {
            throw new Error('Invalid mode. Must be "countup" or "countdown"');
        }

        this.mode = mode;

        // Set default starting values based on mode
        if (mode === 'countdown') {
            this.starting_value = TIMER_LIMITS.DEFAULT_COUNTDOWN;  // 5 minutes default
            this.current_value = TIMER_LIMITS.DEFAULT_COUNTDOWN;
        } else {
            this.starting_value = 0;    // start from zero for countup
            this.current_value = 0;
        }

        // Trigger callback if set
        if (this.callbacks.onModeChange) {
            this.callbacks.onModeChange(mode);
        }
    }

    /**
     * Set starting value and current value
     * @param {number} seconds - value in seconds
     */
    setStartingValue(seconds) {
        if (typeof seconds !== 'number' || isNaN(seconds)) {
            throw new Error('Starting value must be a number');
        }

        // Validate and clamp to valid range
        const validatedSeconds = validateTimeRange(seconds);

        this.starting_value = validatedSeconds;
        this.current_value = validatedSeconds;
    }

    /**
     * Set current value directly
     * @param {number} seconds - value in seconds
     */
    setCurrentValue(seconds) {
        if (typeof seconds !== 'number' || isNaN(seconds)) {
            throw new Error('Current value must be a number');
        }

        // Validate and clamp to valid range
        this.current_value = validateTimeRange(seconds);
    }

    /**
     * Reset timer to starting value and stop if running
     */
    reset() {
        this.stop();
        this.current_value = this.starting_value;

        // Trigger update callback
        if (this.callbacks.onUpdate) {
            this.callbacks.onUpdate(this.current_value);
        }
    }

    /**
     * Start the timer
     */
    start() {
        if (this.is_running) {
            return; // Already running
        }

        this.is_running = true;

        this.interval_id = setInterval(() => {
            if (this.mode === 'countdown') {
                this.current_value--;

                // Check if countdown reached zero
                if (this.current_value <= 0) {
                    this.current_value = 0;
                    this.stop();

                    if (this.callbacks.onComplete) {
                        this.callbacks.onComplete();
                    }
                }
            } else {
                // countup mode
                this.current_value++;

                // Check maximum limit (99:59:59)
                if (this.current_value >= TIMER_LIMITS.MAX_SECONDS) {
                    this.current_value = TIMER_LIMITS.MAX_SECONDS;
                    this.stop();

                    if (this.callbacks.onComplete) {
                        this.callbacks.onComplete();
                    }
                }
            }

            // Trigger update callback
            if (this.callbacks.onUpdate) {
                this.callbacks.onUpdate(this.current_value);
            }
        }, 1000);
    }

    /**
     * Pause/stop the timer
     */
    pause() {
        this.stop();
    }

    /**
     * Stop the timer (internal method)
     */
    stop() {
        if (this.interval_id) {
            clearInterval(this.interval_id);
            this.interval_id = null;
        }
        this.is_running = false;
    }

    /**
     * Set callback functions for events
     * @param {string} event - 'onUpdate', 'onComplete', or 'onModeChange'
     * @param {function} callback - callback function
     */
    setCallback(event, callback) {
        if (this.callbacks.hasOwnProperty(event)) {
            this.callbacks[event] = callback;
        }
    }

    /**
     * Get timer state as object
     * @returns {object} current timer state
     */
    getState() {
        return {
            mode: this.mode,
            starting_value: this.starting_value,
            current_value: this.current_value,
            is_running: this.is_running
        };
    }

    /**
     * Get formatted current time as HH:MM:SS string
     * @returns {string} Formatted time string
     */
    getFormattedTime() {
        return formatTime(this.current_value);
    }

    /**
     * Get time components for display
     * @returns {object} Object with hours, minutes, seconds, isNegative properties
     */
    getTimeComponents() {
        return getTimeComponents(this.current_value);
    }

    /**
     * Set time from HH:MM:SS formatted string
     * @param {string} timeString - Time string in HH:MM:SS format
     */
    setTimeFromString(timeString) {
        const seconds = parseTimeString(timeString);
        this.setStartingValue(seconds);
    }
}

// Export for Node.js testing environment
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Timer,
        formatTime,
        parseTimeString,
        isValidTimeRange,
        validateTimeRange,
        getTimeComponents,
        TIMER_LIMITS
    };
}