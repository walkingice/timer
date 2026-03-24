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
        this.mode = 'countup';                          // 'countup' or 'countdown'
        this.starting_value = 0;                        // seconds (0 default for countup)
        this.current_value = 0;                         // current seconds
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

                // Check minimum limit (-99:59:59)
                if (this.current_value <= TIMER_LIMITS.MIN_SECONDS) {
                    this.current_value = TIMER_LIMITS.MIN_SECONDS;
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

// UI Rendering System

/**
 * DOM element references for UI components
 */
let domElements = {};

/**
 * Initialize DOM element references
 * Should be called when DOM is ready (DOMContentLoaded)
 */
function initializeDOM() {
    // Skip if in Node.js environment (for testing)
    if (typeof document === 'undefined') {
        return;
    }

    domElements = {
        // Time display elements
        hoursDisplay: document.getElementById('hours'),
        minutesDisplay: document.getElementById('minutes'),
        secondsDisplay: document.getElementById('seconds'),

        // Mode selection
        modeCountup: document.getElementById('mode-countup'),
        modeCountdown: document.getElementById('mode-countdown'),

        // Action buttons
        startBtn: document.getElementById('start-btn'),
        pauseBtn: document.getElementById('pause-btn'),
        resetBtn: document.getElementById('reset-btn'),
        zeroResetBtn: document.getElementById('zero-reset-btn'),

        // Knob buttons
        hoursPlus: document.querySelector('[data-unit="hours"][data-action="plus"]'),
        hoursMinus: document.querySelector('[data-unit="hours"][data-action="minus"]'),
        minutesPlus: document.querySelector('[data-unit="minutes"][data-action="plus"]'),
        minutesMinus: document.querySelector('[data-unit="minutes"][data-action="minus"]'),
        secondsPlus: document.querySelector('[data-unit="seconds"][data-action="plus"]'),
        secondsMinus: document.querySelector('[data-unit="seconds"][data-action="minus"]'),

        // Container elements for state styling
        timerApp: document.querySelector('.timer-app'),
        timeValues: document.querySelectorAll('.time-value')
    };
}

/**
 * Render time display from timer current value
 * @param {number} totalSeconds - Time value in seconds
 */
function renderTimeDisplay(totalSeconds) {
    if (!domElements.hoursDisplay) return;

    const components = getTimeComponents(totalSeconds);

    // Update display values with proper formatting
    domElements.hoursDisplay.textContent = components.hours.toString().padStart(2, '0');
    domElements.minutesDisplay.textContent = components.minutes.toString().padStart(2, '0');
    domElements.secondsDisplay.textContent = components.seconds.toString().padStart(2, '0');

    // Apply negative styling if needed
    domElements.timeValues.forEach(element => {
        if (components.isNegative) {
            element.classList.add('negative');
        } else {
            element.classList.remove('negative');
        }
    });

    // Add update animation effect
    domElements.timeValues.forEach(element => {
        element.classList.add('updating');
        setTimeout(() => element.classList.remove('updating'), 300);
    });
}

/**
 * Render timer mode selection
 * @param {string} mode - Current timer mode ('countup' or 'countdown')
 */
function renderModeSelection(mode) {
    if (!domElements.modeCountup || !domElements.modeCountdown) return;

    domElements.modeCountup.checked = (mode === 'countup');
    domElements.modeCountdown.checked = (mode === 'countdown');
}

/**
 * Render button states based on timer status
 * @param {boolean} isRunning - Whether timer is currently running
 */
function renderButtonStates(isRunning) {
    if (!domElements.startBtn) return;

    // Action buttons state
    domElements.startBtn.disabled = isRunning;
    domElements.pauseBtn.disabled = !isRunning;
    domElements.resetBtn.disabled = false; // Always enabled
    if (domElements.zeroResetBtn) domElements.zeroResetBtn.disabled = false; // Always enabled

    // Knob buttons state (disabled when running)
    const knobButtons = [
        domElements.hoursPlus, domElements.hoursMinus,
        domElements.minutesPlus, domElements.minutesMinus,
        domElements.secondsPlus, domElements.secondsMinus
    ];

    knobButtons.forEach(button => {
        if (button) {
            button.disabled = isRunning;
        }
    });

    // Mode selection (disabled when running)
    if (domElements.modeCountup) domElements.modeCountup.disabled = isRunning;
    if (domElements.modeCountdown) domElements.modeCountdown.disabled = isRunning;

    // App container styling
    if (domElements.timerApp) {
        if (isRunning) {
            domElements.timerApp.classList.add('running');
        } else {
            domElements.timerApp.classList.remove('running');
        }
    }

    // Start button animation when running
    if (domElements.startBtn && isRunning) {
        domElements.startBtn.classList.add('running');
    } else if (domElements.startBtn) {
        domElements.startBtn.classList.remove('running');
    }
}

/**
 * Complete UI render from timer state
 * @param {Timer} timer - Timer instance to render
 */
function renderTimerState(timer) {
    if (!timer) return;

    const state = timer.getState();

    renderTimeDisplay(state.current_value);
    renderModeSelection(state.mode);
    renderButtonStates(state.is_running);
}

/**
 * Timer UI Controller Class
 * Manages the connection between Timer model and DOM
 */
class TimerUI {
    constructor() {
        this.timer = new Timer();
        this.isInitialized = false;
    }

    /**
     * Initialize the UI controller
     * Sets up DOM references and event listeners
     */
    initialize() {
        initializeDOM();

        if (!domElements.hoursDisplay) {
            console.warn('Timer UI: DOM elements not found. Make sure HTML is loaded.');
            return;
        }

        this.setupEventListeners();
        this.setupTimerCallbacks();
        this.render(); // Initial render

        this.isInitialized = true;
    }

    /**
     * Set up event listeners for UI interactions
     */
    setupEventListeners() {
        // Action buttons
        if (domElements.startBtn) {
            domElements.startBtn.addEventListener('click', () => this.start());
        }
        if (domElements.pauseBtn) {
            domElements.pauseBtn.addEventListener('click', () => this.pause());
        }
        if (domElements.resetBtn) {
            domElements.resetBtn.addEventListener('click', () => this.reset());
        }
        if (domElements.zeroResetBtn) {
            domElements.zeroResetBtn.addEventListener('click', () => this.zeroReset());
        }

        // Mode selection
        if (domElements.modeCountup) {
            domElements.modeCountup.addEventListener('change', () => {
                if (domElements.modeCountup.checked) {
                    this.setMode('countup');
                }
            });
        }
        if (domElements.modeCountdown) {
            domElements.modeCountdown.addEventListener('change', () => {
                if (domElements.modeCountdown.checked) {
                    this.setMode('countdown');
                }
            });
        }

        // Knob buttons - Hours
        if (domElements.hoursPlus) {
            domElements.hoursPlus.addEventListener('click', () => this.adjustTime('hours', 1));
        }
        if (domElements.hoursMinus) {
            domElements.hoursMinus.addEventListener('click', () => this.adjustTime('hours', -1));
        }

        // Knob buttons - Minutes
        if (domElements.minutesPlus) {
            domElements.minutesPlus.addEventListener('click', () => this.adjustTime('minutes', 1));
        }
        if (domElements.minutesMinus) {
            domElements.minutesMinus.addEventListener('click', () => this.adjustTime('minutes', -1));
        }

        // Knob buttons - Seconds
        if (domElements.secondsPlus) {
            domElements.secondsPlus.addEventListener('click', () => this.adjustTime('seconds', 1));
        }
        if (domElements.secondsMinus) {
            domElements.secondsMinus.addEventListener('click', () => this.adjustTime('seconds', -1));
        }
    }

    /**
     * Set up timer model callbacks
     */
    setupTimerCallbacks() {
        this.timer.setCallback('onUpdate', () => {
            this.render();
        });

        this.timer.setCallback('onModeChange', () => {
            this.render();
        });

        this.timer.setCallback('onComplete', () => {
            this.render();
            // Could add completion notification here
        });
    }

    /**
     * Render the complete UI from timer state
     */
    render() {
        renderTimerState(this.timer);
    }

    /**
     * Start the timer
     */
    start() {
        this.timer.start();
        this.render();
    }

    /**
     * Pause the timer
     */
    pause() {
        this.timer.pause();
        this.render();
    }

    /**
     * Reset the timer
     */
    reset() {
        this.timer.reset();
        this.render();
    }

    /**
     * Reset timer to zero regardless of mode
     */
    zeroReset() {
        this.timer.pause(); // Stop if running
        this.timer.setStartingValue(0); // Set both starting and current to 0
        this.render();
    }

    /**
     * Set timer mode
     * @param {string} mode - 'countup' or 'countdown'
     */
    setMode(mode) {
        this.timer.setMode(mode);
        this.render();
    }

    /**
     * Adjust time by specified unit and amount
     * @param {string} unit - 'hours', 'minutes', or 'seconds'
     * @param {number} amount - Amount to adjust (positive or negative)
     */
    adjustTime(unit, amount) {
        const currentSeconds = this.timer.getCurrentValue();
        let adjustmentSeconds = 0;

        switch (unit) {
            case 'hours':
                adjustmentSeconds = amount * 3600;
                break;
            case 'minutes':
                adjustmentSeconds = amount * 60;
                break;
            case 'seconds':
                adjustmentSeconds = amount;
                break;
        }

        const newValue = currentSeconds + adjustmentSeconds;
        this.timer.setStartingValue(newValue); // Also updates current value
        this.render();
    }

    /**
     * Get the timer instance
     * @returns {Timer} Timer instance
     */
    getTimer() {
        return this.timer;
    }
}

// Global timer UI instance (will be initialized when DOM is ready)
let timerUI = null;

// Initialize when DOM is loaded
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        timerUI = new TimerUI();
        timerUI.initialize();
    });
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
        TIMER_LIMITS,
        TimerUI,
        renderTimeDisplay,
        renderModeSelection,
        renderButtonStates,
        renderTimerState,
        initializeDOM
    };
}