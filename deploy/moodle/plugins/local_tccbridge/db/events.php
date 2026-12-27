<?php
defined('MOODLE_INTERNAL') || die();

$observers = [
    [
        'eventname' => '\mod_quiz\event\attempt_submitted',
        'callback'  => '\local_tccbridge\event_observer::attempt_submitted',
    ],
    [
        'eventname' => '\core\event\user_enrolment_created',
        'callback'  => '\local_tccbridge\event_observer::user_enrolment_created',
    ],
];
