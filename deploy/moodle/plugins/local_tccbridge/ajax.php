<?php
// Session-authenticated proctor telemetry bridge.
// An approved proctoring plugin's client posts normalized events here with sesskey;
// Moodle validates the session and enrollment, then forwards signed to TCC.
// No TCC service token is ever sent to the browser.
define('AJAX_SCRIPT', true);
require(__DIR__ . '/../../config.php');

require_sesskey();
require_login();

header('Content-Type: application/json; charset=utf-8');

if (!get_config('local_tccbridge', 'enabled')) {
    echo json_encode(['ok' => false, 'error' => 'bridge disabled']);
    exit;
}

$action = required_param('action', PARAM_ALPHAEXT);
if ($action !== 'proctor_event') {
    echo json_encode(['ok' => false, 'error' => 'unsupported action']);
    exit;
}

$attemptid = required_param('attemptid', PARAM_INT);
$eventtype = required_param('event_type', PARAM_ALPHANUMEXT);
$severity = optional_param('severity', 'info', PARAM_ALPHA);
$message = optional_param('message', '', PARAM_TEXT);

global $DB, $USER;
$attempt = $DB->get_record('quiz_attempts', ['id' => $attemptid]);
if (!$attempt || $attempt->userid != $USER->id) {
    echo json_encode(['ok' => false, 'error' => 'attempt not found for session']);
    exit;
}

require_capability('mod/quiz:attempt', context_course::instance($attempt->course));

$tccmember = \local_tccbridge\event_observer::member_id((int) $USER->id);
$payload = [
    'action' => 'record_proctor_event',
    'attempt_id' => $attemptid,
    'event_type' => substr($eventtype, 0, 80),
    'severity' => in_array($severity, ['info', 'low', 'medium', 'high'], true) ? $severity : 'info',
    'message' => substr($message, 0, 500),
    'occurred_at' => gmdate('c'),
];
if ($tccmember) {
    $payload['member_id'] = $tccmember;
}

$result = \local_tccbridge\sender::post((string) get_config('local_tccbridge', 'tcc_sync_url'), $payload);
echo json_encode([
    'ok' => $result['ok'],
    'forwarded' => (bool) $tccmember,
    'status' => $result['status'],
]);
exit;
