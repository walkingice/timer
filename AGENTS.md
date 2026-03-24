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
    * Start
        * This button is enabled until timer is running.
    * Pause
        * This button is enabled timer is running, otherwise being disabled.
    * Reset
        * Whenever this button is clicked, stop and reset timer to starting value.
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

