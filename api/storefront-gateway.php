<?php
declare(strict_types=1);

const COOKIE = '__Host-hlebno_buyer';
const METHODS = ['session'=>'GET','catalog'=>'GET','orders'=>'GET','start'=>'POST','verify'=>'POST','logout'=>'POST','order'=>'POST'];

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: private, no-store');
header('X-Content-Type-Options: nosniff');

function stop_with(int $status, string $message): never {
    http_response_code($status);
    echo json_encode(['error'=>$message], JSON_UNESCAPED_UNICODE);
    exit;
}

$action = $_GET['action'] ?? null;
if (!is_string($action) || !isset(METHODS[$action])) stop_with(404, 'Не найдено');
$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method !== METHODS[$action]) {
    header('Allow: ' . METHODS[$action]);
    stop_with(405, 'Метод не поддерживается');
}

$disabled = 'Кабинет пока не подключён.';
// REG layout: ~/www/<domain>/api/storefront-gateway.php, configuration outside ~/www/. 
$configFile = dirname(__DIR__, 3) . '/.config/hlebno/storefront.php';
if (!is_file($configFile) || !is_readable($configFile) || !function_exists('curl_init')) stop_with(503, $disabled);
try { $conf = require $configFile; } catch (Throwable) { stop_with(503, $disabled); }
if (!is_array($conf) || ($conf['enabled'] ?? false) !== true) stop_with(503, $disabled);
$key = $conf['key'] ?? '';
$edge = $conf['upstream'] ?? '';
$origin = $conf['origin'] ?? '';
if (!is_string($key) || !preg_match('/^[A-Za-z0-9_-]{43}$/D', $key)
    || !is_string($edge) || !preg_match('~^https://[a-z0-9-]+\.vercel\.app$~D', $edge)
    || !is_string($origin) || !preg_match('~^https://[a-z0-9](?:[a-z0-9.-]*[a-z0-9])$~D', $origin)) stop_with(503, $disabled);

if (strtolower($_SERVER['HTTP_HOST'] ?? '') !== parse_url($origin, PHP_URL_HOST)) stop_with(404, 'Не найдено');
$headers = ['Accept: application/json', 'X-Hlebno-Storefront-Key: ' . $key];
$remote = $_SERVER['REMOTE_ADDR'] ?? '';
if (filter_var($remote, FILTER_VALIDATE_IP)) $headers[] = 'X-Hlebno-Client-IP: ' . $remote;
$buyer = $_COOKIE[COOKIE] ?? null;
if (is_string($buyer) && preg_match('/^[A-Za-z0-9_-]{32,128}$/D', $buyer)) {
    $headers[] = 'Cookie: ' . COOKIE . '=' . $buyer;
}
$input = null;
if ($method === 'POST') {
    $requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($requestOrigin !== $origin || ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? '') === 'cross-site') {
        stop_with(403, 'Запрос не с витрины');
    }
    if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '', 2)[0])) !== 'application/json') {
        stop_with(415, 'Ожидаются данные JSON');
    }
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 8192) stop_with(413, 'Запрос слишком велик');
    $input = file_get_contents('php://input', false, null, 0, 8193);
    if (!is_string($input) || strlen($input) > 8192) stop_with(413, 'Запрос слишком велик');
    if (!is_object(json_decode($input))) stop_with(400, 'Проверьте заполненные поля');
    $headers[] = 'Content-Type: application/json';
    $headers[] = 'Origin: ' . $requestOrigin;
}

$cookie = null;
$type = '';
$response = '';
$ch = curl_init($edge . '/api/storefront-account/' . $action);
curl_setopt_array($ch, [
    CURLOPT_HTTPHEADER => $headers, CURLOPT_CUSTOMREQUEST => $method,
    CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 15,
    CURLOPT_FOLLOWLOCATION => false, CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
    CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
    CURLOPT_HEADERFUNCTION => static function ($handle, string $line) use (&$cookie, &$type): int {
        // Never repeat unrelated Set-Cookie headers (staff or Vercel), Location, or upstream HTML.
        if (stripos($line, 'Set-Cookie:') === 0) {
            $v = trim(substr($line, 11));
            if (preg_match('/^__Host-hlebno_buyer=(?:[A-Za-z0-9_-]{32,128})?;/D', $v)
                && !preg_match('/(?:^|;)\s*domain\s*=/i', $v)
                && preg_match('/;\s*Path=\/(?:;|$)/i', $v)
                && preg_match('/;\s*Secure(?:;|$)/i', $v)
                && preg_match('/;\s*HttpOnly(?:;|$)/i', $v)
                && preg_match('/;\s*SameSite=Lax(?:;|$)/i', $v)) $cookie = $v;
        }
        if (stripos($line, 'Content-Type:') === 0) $type = strtolower(trim(explode(';', substr($line, 13), 2)[0]));
        return strlen($line);
    },
    CURLOPT_WRITEFUNCTION => static function ($handle, string $chunk) use (&$response): int {
        if (strlen($response) + strlen($chunk) > 524288) return 0;
        $response .= $chunk;
        return strlen($chunk);
    },
]);
if ($input !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, $input);
$ok = curl_exec($ch);
$status = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);
if ($ok === false || $type !== 'application/json' || !in_array($status,[200,201,400,401,403,404,409,413,429,503],true)
    || !is_object(json_decode($response))) stop_with(503, 'Кабинет временно недоступен.');
if ($cookie !== null && in_array($action,['verify','logout'],true) && $status === 200) header('Set-Cookie: ' . $cookie, false);
http_response_code($status);
echo $response;
