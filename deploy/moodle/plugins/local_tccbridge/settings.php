<?php
// Server-side settings only. Never expose $CFG->local_tccbridge_token to JS.
defined('MOODLE_INTERNAL') || die();

if ($ADMIN->fulltree) {
    $settings->add(new admin_setting_configtext(
        'local_tccbridge/enabled',
        get_string('enabled', 'local_tccbridge'),
        'Enable forwarding of Moodle events to TCC.',
        0,
        PARAM_INT
    ));
    $settings->add(new admin_setting_configtext(
        'local_tccbridge/tcc_sync_url',
        'TCC sync endpoint',
        'Full URL of the TCC /api/lms/sync endpoint.',
        'https://thecodingcompany.io/api/lms/sync',
        PARAM_URL
    ));
    $settings->add(new admin_setting_configpasswordunmask(
        'local_tccbridge/service_token',
        'TCC service token',
        'Must match TCC_LMS_SERVICE_TOKEN on the Vercel server. Stored server-side only.',
        '',
        PARAM_RAW
    ));
    $settings->add(new admin_setting_configtext(
        'local_tccbridge/evidence_endpoint',
        'TCC evidence presign endpoint',
        'Full URL of /api/lms/evidence (optional; requires private R2 configuration).',
        'https://thecodingcompany.io/api/lms/evidence',
        PARAM_URL
    ));
}
