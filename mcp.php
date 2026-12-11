<?php
/*
 * Servidor MCP da DevUp: https://devupsolutions.com.br/mcp (transporte Streamable HTTP, sem sessão).
 *
 * Só leitura. As ferramentas devolvem dados públicos do site ou montam um link do WhatsApp; nada é
 * enviado, salvo ou registrado. Definições e textos vêm do mcp-data.json, gerado no build a partir de
 * src/mcp.ts (as mesmas ferramentas do WebMCP em src/client/webmcp.ts).
 */
declare(strict_types=1);

const MAX_BODY = 16384;
const MAX_TEXT = 500;

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, MCP-Protocol-Version, Mcp-Session-Id');
header('Access-Control-Max-Age: 86400');
header('X-Robots-Tag: noindex');

/** Envia a resposta e encerra. $payload null = sem corpo. */
function send(int $status, ?array $payload = null): void
{
    http_response_code($status);
    if ($payload !== null) {
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    }
    exit;
}

/** Resposta de erro JSON-RPC. */
function fail(int $status, $id, int $code, string $message): void
{
    send($status, ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $message]]);
}

/** Resultado de ferramenta com um bloco de texto. */
function text_result(string $text, bool $isError = false): array
{
    return ['content' => [['type' => 'text', 'text' => $text]], 'isError' => $isError];
}

/** Texto vindo do agente: só string, espaços colapsados e no máximo MAX_TEXT caracteres (igual ao WebMCP). */
function clean($value): string
{
    if (!is_string($value)) {
        return '';
    }
    $value = trim((string) preg_replace('/[\s\p{Z}\x{FEFF}]+/u', ' ', $value));
    return preg_match('/^.{0,' . MAX_TEXT . '}/su', $value, $m) === 1 ? $m[0] : '';
}

/** Mesmo resultado de encodeURIComponent no JavaScript. */
function encode_uri_component(string $value): string
{
    return strtr(rawurlencode($value), ['%21' => '!', '%2A' => '*', '%27' => "'", '%28' => '(', '%29' => ')']);
}

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') {
    send(204);
}
if ($method !== 'POST') {
    // Sem stream SSE (GET) nem sessão (DELETE): o servidor só responde a POST.
    header('Allow: POST, OPTIONS');
    fail(405, null, -32000, 'Use POST com uma mensagem JSON-RPC. Server Card: /.well-known/mcp/server-card.json');
}

$raw = file_get_contents('php://input', false, null, 0, MAX_BODY + 1);
if ($raw === false || strlen($raw) > MAX_BODY) {
    fail(413, null, -32600, 'Requisição grande demais.');
}

$message = json_decode($raw, false, 32);
if (json_last_error() !== JSON_ERROR_NONE) {
    fail(400, null, -32700, 'JSON inválido.');
}
if (!($message instanceof stdClass)) {
    fail(400, null, -32600, 'Envie uma única mensagem JSON-RPC (lotes não são aceitos).');
}

$hasId = property_exists($message, 'id');
$id = $hasId ? $message->id : null;
if ($hasId && !is_string($id) && !is_int($id)) {
    fail(400, null, -32600, 'O id precisa ser texto ou número.');
}
if (($message->jsonrpc ?? null) !== '2.0' || !isset($message->method) || !is_string($message->method)) {
    fail(400, $id, -32600, 'Mensagem JSON-RPC inválida.');
}

// Notificações (sem id) e respostas não pedem resposta.
if (!$hasId) {
    send(202);
}

$data = json_decode((string) @file_get_contents(__DIR__ . '/mcp-data.json'), false, 64);
if (!($data instanceof stdClass)) {
    fail(500, $id, -32603, 'Servidor indisponível.');
}

$params = (isset($message->params) && $message->params instanceof stdClass) ? $message->params : new stdClass();

switch ($message->method) {
    case 'initialize':
        $requested = $params->protocolVersion ?? null;
        $versions = $data->protocolVersions;
        $result = [
            'protocolVersion' => in_array($requested, $versions, true) ? $requested : $versions[0],
            'capabilities' => $data->capabilities,
            'serverInfo' => $data->serverInfo,
            'instructions' => $data->instructions,
        ];
        break;

    case 'ping':
        $result = new stdClass();
        break;

    case 'tools/list':
        $result = ['tools' => $data->tools];
        break;

    case 'tools/call':
        $name = $params->name ?? null;
        $args = (isset($params->arguments) && $params->arguments instanceof stdClass) ? $params->arguments : new stdClass();

        if (is_string($name) && isset($data->results->{$name})) {
            $result = text_result((string) $data->results->{$name});
        } elseif ($name === 'link_orcamento_whatsapp') {
            $need = clean($args->necessidade ?? null);
            $who = clean($args->nome ?? null);
            if ($need === '') {
                $result = text_result("Informe em 'necessidade' o que a pessoa precisa.", true);
                break;
            }
            $text = 'Olá! ' . ($who !== '' ? "Sou {$who}. " : '') . "Gostaria de um orçamento: {$need}";
            $link = 'https://wa.me/' . $data->whatsappNumber . '?text=' . encode_uri_component($text);
            $result = text_result((string) json_encode(
                ['link' => $link, 'mensagem' => $text],
                JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE
            ));
        } else {
            fail(200, $id, -32602, 'Ferramenta desconhecida.');
        }
        break;

    default:
        fail(200, $id, -32601, 'Método não suportado.');
}

send(200, ['jsonrpc' => '2.0', 'id' => $id, 'result' => $result]);
