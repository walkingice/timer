/**
 * Timer Web App - Main JavaScript File
 * A simple web app to provide timer function with countup and countdown modes
 */

class Timer {
    constructor() {
        // Core properties as specified in architecture
        this.mode = 'countdown';           // 'countup' or 'countdown'
        this.starting_value = 300;         // seconds (5 mins default for countdown)
        this.current_value = 300;          // current seconds
        this.is_running = false;           // timer state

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
            this.starting_value = 300;  // 5 minutes default
            this.current_value = 300;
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

        this.starting_value = seconds;
        this.current_value = seconds;
    }

    /**
     * Set current value directly
     * @param {number} seconds - value in seconds
     */
    setCurrentValue(seconds) {
        if (typeof seconds !== 'number' || isNaN(seconds)) {
            throw new Error('Current value must be a number');
        }

        this.current_value = seconds;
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

                // Check maximum limit (99:59:59 = 359999 seconds)
                if (this.current_value >= 359999) {
                    this.current_value = 359999;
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
}

// Export for Node.js testing environment
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Timer;
}