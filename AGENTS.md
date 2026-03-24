# Introduction

This is a simple Web app to provide timer function.

## Features and Specifications

* RWD
* be able to Countup and Countdown
* Showing hours, minuts and seconds.
    * Range: -99:59:59 to 99:59:59
    * default time is 00:00:00
    * For each units, there are 2 small buttons below, be called knob_button.
        * knob buttons are "+" and "-", to add or subtract hour, minute or second.
* Radio buttons (be called mode_button) to switch mode
    * Countup
    * Countdown
        * 5 mins by default
* 3 buttons(be called action_buttons) to control
    * Start (▶ icon)
        * This button is enabled until timer is running.
    * Pause (⏸ icon)
        * This button is enabled timer is running, otherwise being disabled.
    * Reset (↺ icon)
        * Whenever this button is clicked, stop and reset timer to starting value.
* Additional zero reset button (⌀ icon) next to seconds display
    * Resets timer to 00:00:00 regardless of current mode
* mode buttons and knob buttons are disabled when timer is running.

## Development rules

* Single index.html file, inlined css.
* Single main.js that be used by index.html. Most of logic are inside main.js
* Another test.js file be used to test main.js
    * use node-js to run unit test.
* Any feature should be implemented gradually, focus on one small task in each git commit.
* Any change MUST has corresponding unit test.
* ONLY use vanilla JS and pure HTML5 features.
* DO NOT include any framework or use any 3rd-party library.
* No external resource or CDN are allowed.
* This app should be usable even offline.

## Architecture

* Use a model class to describe current state.
    * `mode`: countup or countdown
    * `starting_value`: seconds in int type.
    * `current_value`: seconds in int type.
    * `is_running`: the state of timer.
* Render UI base on the model class.
* Mode buttons changes the `mode` and `starting_value`
* Action buttons controls `state` of timer.
* Mode buttons change the `mode` as well as `starting_value`.
* A timer is running, change the `current_value` per second. Also render current value to display.

## Current Design State

### Language & Internationalization
* App uses English as primary language (`lang="en"`)
* All aria-labels are in English for accessibility
* Interface text uses English for better international accessibility

### Icon-Based Interface
* Action buttons use Unicode symbols instead of text for universal recognition:
  * Start: `▶` (U+25B6 BLACK RIGHT-POINTING TRIANGLE)
  * Pause: `⏸` (U+23F8 DOUBLE VERTICAL BAR)
  * Reset: `↺` (U+21BA ANTICLOCKWISE OPEN CIRCLE ARROW)
  * Zero Reset: `⌀` (U+2300 DIAMETER SIGN)
* Icons are chosen for universal recognition and offline compatibility
* Maintains accessibility through comprehensive aria-labels

### UI Design Principles Learned

#### Accessibility First
* All interactive elements have descriptive aria-labels
* Icon buttons maintain semantic meaning through ARIA attributes
* Focus management and keyboard navigation supported
* High contrast mode support in CSS

#### Responsive Design
* Mobile-first approach with progressive enhancement
* Flexible layout adapts from 320px to larger screens
* Touch-friendly button sizes (minimum 36px)
* Graceful degradation of animations for reduced-motion users

#### Visual Hierarchy
* Primary actions (Start) use green gradient
* Secondary actions (Pause) use orange gradient
* Tertiary actions (Reset) use subtle gray styling
* Destructive actions (Zero Reset) use red gradient
* Clear visual states for enabled/disabled buttons

#### Performance Considerations
* CSS animations use transform and opacity for GPU acceleration
* Smooth transitions enhance user experience without impacting performance
* Minimal DOM manipulation for timer updates
* Efficient event handling

### Technical Decisions Made

#### Icon Selection Criteria
* Unicode symbols to avoid external dependencies
* Universally recognized symbols across cultures
* Good rendering across different fonts and browsers
* Semantic meaning aligns with functionality

#### Color Scheme
* Professional gradient backgrounds
* Sufficient contrast ratios for accessibility
* Visual feedback for different button states
* Consistent with modern web design trends

#### Layout Approach
* CSS Grid and Flexbox for responsive layouts
* Centered content with appropriate spacing
* Visual grouping of related controls
* Scalable typography using rem units

### Development Lessons Learned

#### Incremental Development
* Small, focused commits make changes easier to track and review
* Each change should have a clear purpose and corresponding tests
* UI changes benefit from visual review in multiple screen sizes

#### Offline-First Design
* Unicode symbols work without internet connection
* Self-contained CSS and JavaScript files
* No external CDN dependencies ensure reliability

#### Accessibility Integration
* ARIA labels should be comprehensive but concise
* Visual design and accessibility can coexist effectively
* Consider screen reader users in icon-only interfaces

