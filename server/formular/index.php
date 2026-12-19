<?php
/* Kontaktformular-Endpunkt für balkos-service.de.
   Die Website läuft statisch auf GitHub Pages und kann selbst keine Mails senden.
   Dieses Skript liegt deshalb auf dem one.com-Webspace unter
   https://formular.balkos-service.de/ und nimmt die Formulardaten aus
   js/forms.js per fetch() entgegen. Es antwortet immer mit JSON; forms.js wertet
   nur den HTTP-Status aus (2xx = Bestätigung, alles andere = Fehlerhinweis).
   Kein declare(strict_types=1): one.coms mail()-Hook übergibt den fünften Parameter
   als null an die native Funktion, was im strikten Modus einen TypeError auslöst. */

const RECIPIENT = 'radu.sighencea@gmail.com';
// Absender muss zur Domain gehören, damit SPF (include:_custspf.one.com) und DMARC passen.
const SENDER = 'noreply@balkos-service.de';
const SENDER_NAME = 'Balkos Website';
const ALLOWED_ORIGINS = ['https://balkos-service.de', 'https://www.balkos-service.de'];

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$originAllowed = in_array($origin, ALLOWED_ORIGINS, true);
if ($originAllowed) {
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Vary: Origin');
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  respond(405, 'method_not_allowed');
}
if (!$originAllowed) {
  respond(403, 'forbidden');
}

// Honeypot: Bots bekommen eine scheinbar erfolgreiche Antwort, damit sie nicht nachjustieren.
if (field('_gotcha', 10) !== '') {
  respond(200, '');
}

$name    = singleLine(field('name', 200));
$company = singleLine(field('company', 200));
$email   = singleLine(field('email', 254));
$phone   = singleLine(field('phone', 60));
$topic   = singleLine(field('topic', 100));
$message = multiLine(field('message', 10000));

if ($name === '' || $message === '' || filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
  respond(400, 'validation');
}

$subject = 'Neue Anfrage über balkos-service.de' . ($topic !== '' ? ': ' . $topic : '');

$body = "Neue Anfrage über das Kontaktformular auf balkos-service.de\n\n"
  . "Name:     " . $name . "\n"
  . "Firma:    " . ($company !== '' ? $company : '-') . "\n"
  . "E-Mail:   " . $email . "\n"
  . "Telefon:  " . ($phone !== '' ? $phone : '-') . "\n"
  . "Anliegen: " . ($topic !== '' ? $topic : '-') . "\n\n"
  . "Nachricht:\n" . $message . "\n\n"
  . "--\nGesendet am " . date('d.m.Y H:i') . " Uhr, IP " . ($_SERVER['REMOTE_ADDR'] ?? 'unbekannt') . "\n";

$headers = [
  'From: ' . mb_encode_mimeheader(SENDER_NAME, 'UTF-8') . ' <' . SENDER . '>',
  'Reply-To: ' . $email,
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: 8bit',
];

$encodedSubject = mb_encode_mimeheader($subject, 'UTF-8');
$headerString = implode("\r\n", $headers);

// Kein "-f": one.com überschreibt den fünften Parameter ohnehin und setzt den
// Envelope-Absender auf die im Panel hinterlegte "Outgoing Site Email" (= SENDER).
$sent = mail(RECIPIENT, $encodedSubject, $body, $headerString);

if (!$sent) {
  error_log('kontaktformular: mail() fehlgeschlagen für Anfrage von ' . $email);
  respond(500, 'mail_failed');
}

respond(200, '');

function field(string $key, int $max): string {
  $value = $_POST[$key] ?? '';
  if (!is_string($value)) {
    return '';
  }
  return mb_substr(trim($value), 0, $max, 'UTF-8');
}

// Einzeilige Felder landen teils in Mail-Headern: Zeilenumbrüche und Steuerzeichen entfernen (Header-Injection).
function singleLine(string $value): string {
  return trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value));
}

function multiLine(string $value): string {
  $value = str_replace(["\r\n", "\r"], "\n", $value);
  return trim((string) preg_replace('/[^\P{C}\n\t]+/u', '', $value));
}

function respond(int $status, string $error): void {
  http_response_code($status);
  echo json_encode($error === '' ? ['ok' => true] : ['ok' => false, 'error' => $error]);
  exit;
}
