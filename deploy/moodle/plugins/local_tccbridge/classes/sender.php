<?php
// Signed server-to-server sender mirroring tcc-site/scripts/tcc-service-sign.cjs.
namespace local_tccbridge;

defined('MOODLE_INTERNAL') || die();

class sender {
    /**
     * POST a JSON payload to TCC with HMAC-SHA256 signature.
     * Signature = hex(HMAC_SHA256(token, METHOD \n PATH \n TIMESTAMP_MS \n SHA256(rawBody)))
     *
     * @param string $endpoint
     * @param array  $payload
     * @return array{ok:bool, status:int, body:string}
     */
    public static function post(string $endpoint, array $payload): array {
        $token = trim((string) get_config('local_tccbridge', 'service_token'));
        if ($token === '' || !get_config('local_tccbridge', 'enabled')) {
            return ['ok' => false, 'status' => 0, 'body' => 'bridge disabled or token missing'];
        }
        $raw = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        if ($raw === false) {
            return ['ok' => false, 'status' => 0, 'body' => 'json encode failed'];
        }
        $ts = (string) round(microtime(true) * 1000);
        $path = parse_url($endpoint, PHP_URL_PATH) ?: '/api/lms/sync';
        $bodyhash = hash('sha256', $raw);
        $message = "POST\n{$path}\n{$ts}\n{$bodyhash}";
        $signature = hash_hmac('sha256', $message, $token);

        $curl = new \curl();
        $curl->setopt([
            'CURLOPT_TIMEOUT' => 10,
            'CURLOPT_CONNECTTIMEOUT' => 5,
            'CURLOPT_HTTPHEADER' => [
                'Content-Type: application/json',
                'x-tcc-service-token: ' . $token,
                'x-tcc-timestamp: ' . $ts,
                'x-tcc-signature: ' . $signature,
            ],
        ]);
        $body = $curl->post($endpoint, $raw);
        $status = (int) $curl->get_info()['http_code'];
        return ['ok' => $status >= 200 && $status < 300, 'status' => $status, 'body' => (string) $body];
    }
}
