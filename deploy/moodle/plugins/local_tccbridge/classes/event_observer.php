<?php
// Forwards Moodle quiz/enrolment events to TCC via signed server-to-server calls.
// Do NOT forward exam answers or personal evidence payloads.
namespace local_tccbridge;

defined('MOODLE_INTERNAL') || die();

class event_observer {
    public static function attempt_submitted($event) {
        if (!get_config('local_tccbridge', 'enabled')) {
            return;
        }
        global $DB;
        $data = $event->get_data();
        $attemptid = $data['objectid'] ?? 0;
        $courseid = $data['courseid'] ?? 0;
        $userid = $data['relateduserid'] ?? ($data['userid'] ?? 0);
        if (!$attemptid) {
            return;
        }
        $attempt = $DB->get_record('quiz_attempts', ['id' => $attemptid]);
        $quiz = $attempt ? $DB->get_record('quiz', ['id' => $attempt->quiz]) : null;
        $user = $userid ? $DB->get_record('user', ['id' => $userid]) : null;
        $course = $courseid ? $DB->get_record('course', ['id' => $courseid]) : null;
        if (!$attempt || !$quiz) {
            return;
        }

        $tccmember = self::member_id($userid);
        if (!$tccmember) {
            // Only synced TCC members with an explicit mapping are forwarded.
            return;
        }
        $slug = strtolower(trim(preg_replace('/[^a-z0-9-]+/i', '-', $course->shortname ?? ''), '-'))
            ?: 'course-' . $courseid;
        $payload = [
            'action' => 'upsert_exam_attempt',
            'exam_id' => (int) $quiz->id,
            'course_slug' => $slug,
            'member_id' => $tccmember,
            'moodle_attempt_id' => (string) $attemptid,
            'score' => (float) ($attempt->sumgrades ?? 0),
            'max_score' => (float) $DB->get_field('quiz', 'sumgrades', ['id' => $quiz->id]),
            'passed' => (bool) !empty($attempt->passed),
            'status' => 'submitted',
            'integrity_status' => 'pending',
            'submitted_at' => gmdate('c', $data['timecreated'] ?? time()),
        ];
        sender::post((string) get_config('local_tccbridge', 'tcc_sync_url'), $payload);
    }

    public static function user_enrolment_created($event) {
        if (!get_config('local_tccbridge', 'enabled')) {
            return;
        }
        global $DB;
        $data = $event->get_data();
        $userid = $data['relateduserid'] ?? 0;
        $courseid = $data['courseid'] ?? 0;
        $tccmember = self::member_id($userid);
        if (!$tccmember || !$courseid) {
            return;
        }
        $course = $DB->get_record('course', ['id' => $courseid]);
        if (!$course) {
            return;
        }
        $slug = strtolower(trim(preg_replace('/[^a-z0-9-]+/i', '-', $course->shortname ?? ''), '-'))
            ?: 'course-' . $courseid;
        sender::post((string) get_config('local_tccbridge', 'tcc_sync_url'), [
            'action' => 'upsert_enrolment',
            'member_id' => $tccmember,
            'course_slug' => $slug,
            'status' => 'active',
            'source' => 'moodle',
        ]);
    }

    /** Reads explicit TCC member ID from the Moodle user custom profile field. */
    public static function member_id(int $userid): ?int {
        global $DB;
        if (!$userid) {
            return null;
        }
        $field = $DB->get_record('user_info_field', ['shortname' => 'tcc_member_id']);
        if (!$field) {
            return null;
        }
        $value = $DB->get_field('user_info_data', 'data', ['userid' => $userid, 'fieldid' => $field->id]);
        $id = (int) $value;
        return $id > 0 ? $id : null;
    }
}
