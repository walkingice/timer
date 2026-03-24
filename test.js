/**
 * Timer Web App - Unit Tests
 * Run with: node test.js
 */

// Import Timer class for Node.js environment
const Timer = require('./main.js');

// Simple test framework
class TestFramework {
    constructor() {
        this.tests = [];
        this.passed = 0;
        this.failed = 0;
    }

    test(description, testFunc) {
        this.tests.push({ description, testFunc });
    }

    assertEqual(actual, expected, message = '') {
        if (actual === expected) {
            return true;
        } else {
            throw new Error(`${message}\nExpected: ${expected}\nActual: ${actual}`);
        }
    }

    assertTrue(condition, message = '') {
        if (condition) {
            return true;
        } else {
            throw new Error(`${message}\nExpected: true\nActual: ${condition}`);
        }
    }

    assertFalse(condition, message = '') {
        if (!condition) {
            return true;
        } else {
            throw new Error(`${message}\nExpected: false\nActual: ${condition}`);
        }
    }

    run() {
        console.log('🧪 Timer App Unit Tests');
        console.log('========================\n');

        this.tests.forEach((test, index) => {
            try {
                test.testFunc.call(this);
                console.log(`✅ ${index + 1}. ${test.description}`);
                this.passed++;
            } catch (error) {
                console.log(`❌ ${index + 1}. ${test.description}`);
                console.log(`   Error: ${error.message}\n`);
                this.failed++;
            }
        });

        console.log('\n📊 Test Results');
        console.log('================');
        console.log(`Total tests: ${this.tests.length}`);
        console.log(`Passed: ${this.passed}`);
        console.log(`Failed: ${this.failed}`);
        console.log(`Success rate: ${((this.passed / this.tests.length) * 100).toFixed(1)}%`);

        return this.failed === 0;
    }
}

// Initialize test framework
const test = new TestFramework();

// Timer Model Tests
test.test('Timer constructor initializes with correct default values', function() {
    const timer = new Timer();

    this.assertEqual(timer.getMode(), 'countdown', 'Default mode should be countdown');
    this.assertEqual(timer.getStartingValue(), 300, 'Default starting value should be 300 seconds (5 minutes)');
    this.assertEqual(timer.getCurrentValue(), 300, 'Default current value should be 300 seconds');
    this.assertFalse(timer.isRunning(), 'Timer should not be running initially');
});

test.test('Timer mode can be changed to countup', function() {
    const timer = new Timer();

    timer.setMode('countup');

    this.assertEqual(timer.getMode(), 'countup', 'Mode should be changed to countup');
    this.assertEqual(timer.getStartingValue(), 0, 'Countup starting value should be 0');
    this.assertEqual(timer.getCurrentValue(), 0, 'Countup current value should be 0');
});

test.test('Timer mode validation throws error for invalid mode', function() {
    const timer = new Timer();

    try {
        timer.setMode('invalid');
        this.assertTrue(false, 'Should have thrown error for invalid mode');
    } catch (error) {
        this.assertTrue(error.message.includes('Invalid mode'), 'Should throw error for invalid mode');
    }
});

test.test('Timer starting value can be set and updates current value', function() {
    const timer = new Timer();

    timer.setStartingValue(600); // 10 minutes

    this.assertEqual(timer.getStartingValue(), 600, 'Starting value should be updated');
    this.assertEqual(timer.getCurrentValue(), 600, 'Current value should match starting value');
});

test.test('Timer starting value validation throws error for invalid input', function() {
    const timer = new Timer();

    try {
        timer.setStartingValue('invalid');
        this.assertTrue(false, 'Should have thrown error for invalid starting value');
    } catch (error) {
        this.assertTrue(error.message.includes('must be a number'), 'Should throw error for non-number input');
    }
});

test.test('Timer current value can be set directly', function() {
    const timer = new Timer();

    timer.setCurrentValue(150);

    this.assertEqual(timer.getCurrentValue(), 150, 'Current value should be updated');
    // Starting value should remain unchanged
    this.assertEqual(timer.getStartingValue(), 300, 'Starting value should remain unchanged');
});

test.test('Timer reset restores current value to starting value', function() {
    const timer = new Timer();

    timer.setCurrentValue(150);
    timer.reset();

    this.assertEqual(timer.getCurrentValue(), timer.getStartingValue(), 'Current value should equal starting value after reset');
    this.assertFalse(timer.isRunning(), 'Timer should not be running after reset');
});

test.test('Timer state can be retrieved as object', function() {
    const timer = new Timer();
    timer.setMode('countup');
    timer.setStartingValue(120);

    const state = timer.getState();

    this.assertEqual(state.mode, 'countup', 'State should contain correct mode');
    this.assertEqual(state.starting_value, 120, 'State should contain correct starting value');
    this.assertEqual(state.current_value, 120, 'State should contain correct current value');
    this.assertEqual(state.is_running, false, 'State should contain correct running status');
});

test.test('Timer start changes running state', function() {
    const timer = new Timer();

    timer.start();

    this.assertTrue(timer.isRunning(), 'Timer should be running after start');

    // Clean up
    timer.pause();
});

test.test('Timer pause stops running state', function() {
    const timer = new Timer();

    timer.start();
    timer.pause();

    this.assertFalse(timer.isRunning(), 'Timer should not be running after pause');
});

test.test('Timer callbacks can be set and are callable', function() {
    const timer = new Timer();
    let updateCalled = false;
    let completeCalled = false;

    timer.setCallback('onUpdate', () => { updateCalled = true; });
    timer.setCallback('onComplete', () => { completeCalled = true; });

    // Test that callbacks are set (we can't easily test execution without async)
    this.assertTrue(timer.callbacks.onUpdate !== null, 'Update callback should be set');
    this.assertTrue(timer.callbacks.onComplete !== null, 'Complete callback should be set');
});

// Run all tests
if (require.main === module) {
    const success = test.run();
    process.exit(success ? 0 : 1);
}