<?php
declare(strict_types=1);

require_once __DIR__ . '/bootstrap.php';
send_no_store_headers();

const MAX_IMAGE_SIZE = 2097152;
const MAX_JSON_SIZE = 524288;

function json_response(int $status, ?array $payload = null): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    if ($payload !== null) {
        echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    }
    exit;
}

function current_user_id(): ?int
{
    return isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;
}

function log_app_error(string $category, int $status, string $reason, ?array $context = null): void
{
    $userId = current_user_id();
    try {
        $database = app_database();
        $statement = $database->prepare(
            'INSERT INTO error_logs (user_id, error_category, http_status, reason, context_json)
             VALUES (:user_id, :category, :status, :reason, :context)'
        );
        $statement->execute([
            ':user_id' => $userId,
            ':category' => $category,
            ':status' => $status,
            ':reason' => mb_substr($reason, 0, 4000),
            ':context' => $context === null ? null : json_encode($context, JSON_INVALID_UTF8_SUBSTITUTE),
        ]);
    } catch (Throwable $error) {
        error_log('ThreadCraft error log unavailable: ' . $error->getMessage() . ' | ' . $reason);
    }
}

function api_error(int $status, string $message, string $category = 'API', ?string $reason = null): void
{
    log_app_error($category, $status, $reason ?? $message);
    json_response($status, ['error' => $message]);
}

function request_json(): array
{
    $length = (int)($_SERVER['CONTENT_LENGTH'] ?? 0);
    if ($length > MAX_JSON_SIZE) {
        api_error(413, 'The request is too large.');
    }

    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '', true);
    if (!is_array($data)) {
        api_error(400, 'Please provide valid request data.');
    }
    return $data;
}

function require_login(): int
{
    $userId = current_user_id();
    if ($userId === null) {
        api_error(401, 'Please log in to continue.');
    }
    return $userId;
}

function validate_design(array $data): array
{
    $productType = $data['productType'] ?? null;
    $size = $data['size'] ?? null;
    $color = $data['color'] ?? null;
    $allowedSizes = ['S', 'M', 'L', 'XL', '2XL'];
    $allowedColors = ['white', 'black', 'red', 'blue', 'green', 'yellow', 'purple', 'pink', 'orange', 'navy', 'gray', 'brown', 'beige'];
    if (!in_array($productType, ['tshirt', 'hoodie'], true)
        || !in_array($size, $allowedSizes, true)
        || !in_array($color, $allowedColors, true)) {
        api_error(400, 'The selected apparel, size, or color is invalid.');
    }

    $customization = $data['customization'] ?? [];
    if (!is_array($customization)) {
        api_error(400, 'The design customization is invalid.');
    }
    $text = $customization['text'] ?? '';
    $position = $customization['position'] ?? 'center';
    $backText = $customization['backText'] ?? '';
    $backPosition = $customization['backPosition'] ?? 'center';
    $graphicPosition = $customization['graphicPosition'] ?? 'center';
    $graphic = $customization['graphic'] ?? '';
    $textColor = $customization['textColor'] ?? '#1e232a';
    $textSize = $customization['textSize'] ?? 28;
    if (!is_string($text) || mb_strlen($text) > 30
        || !is_string($backText) || mb_strlen($backText) > 30
        || !in_array($position, ['center', 'top', 'bottom'], true)
        || !in_array($backPosition, ['center', 'top', 'bottom'], true)
        || !in_array($graphicPosition, ['center', 'top', 'bottom'], true)
        || !in_array($graphic, ['', 'design_1', 'design_2', 'design_3'], true)
        || !is_string($textColor) || !preg_match('/^#[0-9a-fA-F]{6}$/', $textColor)
        || !is_numeric($textSize) || (float)$textSize !== (float)(int)$textSize
        || (int)$textSize < 14 || (int)$textSize > 48) {
        api_error(400, 'The design customization is invalid.');
    }
    $textColor = strtolower($textColor);
    $textSize = (int)$textSize;

    $elementIds = ['text', 'textBack', 'graphic', 'picture', 'drawing'];
    $elementPositions = $customization['elementPositions'] ?? [];
    if (!is_array($elementPositions)) {
        api_error(400, 'The design element positions are invalid.');
    }
    $validatedElementPositions = [];
    foreach ($elementPositions as $elementId => $elementPosition) {
        if (!in_array($elementId, $elementIds, true) || !is_array($elementPosition)
            || !is_numeric($elementPosition['x'] ?? null) || !is_numeric($elementPosition['y'] ?? null)) {
            api_error(400, 'The design element positions are invalid.');
        }
        $x = (float)$elementPosition['x'];
        $y = (float)$elementPosition['y'];
        if (!is_finite($x) || !is_finite($y) || $x < 0 || $x > 1 || $y < 0 || $y > 1) {
            api_error(400, 'The design element positions are invalid.');
        }
        $validatedElementPositions[$elementId] = ['x' => $x, 'y' => $y];
    }

    $surfacePositions = $customization['surfacePositions'] ?? [];
    if (!is_array($surfacePositions)) {
        api_error(400, 'The 3D design positions are invalid.');
    }
    $validatedSurfacePositions = [];
    foreach ($surfacePositions as $product => $productPositions) {
        if (!in_array($product, ['tshirt', 'hoodie'], true) || !is_array($productPositions)) {
            api_error(400, 'The 3D design positions are invalid.');
        }
        foreach ($productPositions as $elementId => $surfacePosition) {
            if (!in_array($elementId, $elementIds, true) || !is_array($surfacePosition)) {
                api_error(400, 'The 3D design positions are invalid.');
            }
            $vectors = [];
            foreach (['position', 'normal'] as $vectorName) {
                $vector = $surfacePosition[$vectorName] ?? null;
                if (!is_array($vector) || !is_numeric($vector['x'] ?? null)
                    || !is_numeric($vector['y'] ?? null) || !is_numeric($vector['z'] ?? null)) {
                    api_error(400, 'The 3D design positions are invalid.');
                }
                $limit = $vectorName === 'position' ? 10 : 1.01;
                foreach (['x', 'y', 'z'] as $axis) {
                    $value = (float)$vector[$axis];
                    if (!is_finite($value) || abs($value) > $limit) {
                        api_error(400, 'The 3D design positions are invalid.');
                    }
                    $vectors[$vectorName][$axis] = $value;
                }
            }
            $validatedSurfacePositions[$product][$elementId] = $vectors;
        }
    }

    $customPicture = $customization['customPicture'] ?? null;
    $uploadId = null;
    if ($customPicture !== null) {
        if (!is_array($customPicture) || !is_string($customPicture['src'] ?? null)
            || !preg_match('~^/?api/images/([1-9][0-9]*)$~', $customPicture['src'], $matches)) {
            api_error(400, 'The selected picture is invalid.');
        }
        $uploadId = (int)$matches[1];
        $customization['customPicture'] = ['src' => 'api/images/' . $uploadId];
    }

    $drawing = $data['drawingData'] ?? $data['drawingDataUrl'] ?? '';
    if (!is_string($drawing) || strlen($drawing) > 350000
        || ($drawing !== '' && !preg_match('~^data:image/png;base64,[A-Za-z0-9+/]+={0,2}$~', $drawing))) {
        api_error(400, 'The drawing data is invalid.');
    }

    $basePrices = ['tshirt' => 350, 'hoodie' => 650];
    $sizePrices = ['S' => 0, 'M' => 15, 'L' => 25, 'XL' => 30, '2XL' => 50];
    $colorPrices = [
        'white' => 0, 'black' => 0, 'red' => 15, 'blue' => 15, 'green' => 15,
        'yellow' => 20, 'purple' => 20, 'pink' => 15, 'orange' => 15,
        'navy' => 15, 'gray' => 15, 'brown' => 15, 'beige' => 15,
    ];
    $totalPrice = $basePrices[$productType] + $sizePrices[$size] + $colorPrices[$color]
        + (trim($text) === '' && trim($backText) === '' ? 0 : 50) + ($graphic === '' ? 0 : 75);
    $formattedPrice = '₱' . number_format($totalPrice, 2, '.', '');

    $graphicPaths = [
        'design_1' => ['image/graphic/graphic_design_1.png'],
        'design_2' => ['image/graphic/graphic_design_2.png'],
        'design_3' => ['image/graphic/graphic_design_3.png', 'image/graphic/Futuristic Sneakers.png'],
    ];
    $graphicSrc = '';
    if ($graphic !== '') {
        $graphicSrc = $customization['graphicSrc'] ?? $graphicPaths[$graphic][0];
        if (!is_string($graphicSrc) || !in_array($graphicSrc, $graphicPaths[$graphic], true)) {
            api_error(400, 'The selected graphic is invalid.');
        }
    }

    $customization = [
        'text' => $text,
        'position' => $position,
        'backText' => $backText,
        'backPosition' => $backPosition,
        'graphicPosition' => $graphicPosition,
        'graphic' => $graphic,
        'graphicSrc' => $graphicSrc,
        'customPicture' => $customization['customPicture'] ?? null,
        'textColor' => $textColor,
        'textSize' => $textSize,
        'elementPositions' => $validatedElementPositions,
        'surfacePositions' => $validatedSurfacePositions,
    ];

    return [
        'productType' => $productType,
        'size' => $size,
        'color' => $color,
        'price' => $formattedPrice,
        'totalPrice' => $formattedPrice,
        'customization' => $customization,
        'drawingData' => $drawing,
        'previewUploadId' => $uploadId,
    ];
}

function design_row_to_payload(array $row): array
{
    $design = json_decode($row['design_json'], true);
    if (!is_array($design)) {
        $design = [];
    }
    return [
        'id' => (string)$row['id'],
        'productType' => $design['productType'] ?? 'tshirt',
        'size' => $design['size'] ?? 'S',
        'color' => $design['color'] ?? 'white',
        'price' => $design['price'] ?? '',
        'totalPrice' => $design['totalPrice'] ?? '',
        'customization' => $design['customization'] ?? [],
        'drawingData' => $design['drawingData'] ?? '',
        'drawingDataUrl' => $design['drawingData'] ?? '',
        'createdAt' => $row['created_at'],
        'favorite' => (bool)$row['is_favorite'],
    ];
}

function handle_signup(): void
{
    $data = request_json();
    $fullName = trim(is_string($data['fullname'] ?? null) ? $data['fullname'] : '');
    $email = strtolower(trim(is_string($data['email'] ?? null) ? $data['email'] : ''));
    $password = is_string($data['password'] ?? null) ? $data['password'] : '';
    if ($fullName === '' || mb_strlen($fullName) > 120 || strlen($email) > 190 || !filter_var($email, FILTER_VALIDATE_EMAIL)
        || strlen($password) < 8 || strlen($password) > 128) {
        api_error(400, 'Enter a valid name, email, and password (8 to 128 characters).');
    }

    try {
        $statement = app_database()->prepare(
            'INSERT INTO users (full_name, email, password_hash) VALUES (:name, :email, :password_hash)'
        );
        $statement->execute([
            ':name' => $fullName,
            ':email' => $email,
            ':password_hash' => password_hash($password, PASSWORD_DEFAULT),
        ]);
    } catch (PDOException $error) {
        if ($error->getCode() === '23000') {
            api_error(409, 'This email is already registered.');
        }
        throw $error;
    }
    json_response(201, ['message' => 'Account created. Please log in.']);
}

function handle_login(): void
{
    $data = request_json();
    $email = strtolower(trim(is_string($data['email'] ?? null) ? $data['email'] : ''));
    $password = is_string($data['password'] ?? null) ? $data['password'] : '';
    $statement = app_database()->prepare(
        'SELECT id, full_name, email, password_hash, is_active FROM users WHERE email = :email LIMIT 1'
    );
    $statement->execute([':email' => $email]);
    $user = $statement->fetch();
    if (!$user || !(bool)$user['is_active'] || $password === '' || strlen($password) > 128
        || !password_verify($password, $user['password_hash'])) {
        api_error(401, 'Invalid email or password.', 'AUTH', 'Login rejected.');
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = (int)$user['id'];
    $_SESSION['user'] = [
        'id' => (int)$user['id'],
        'fullname' => $user['full_name'],
        'email' => $user['email'],
    ];
    $_SESSION['last_activity'] = time();
    json_response(200, $_SESSION['user']);
}

function handle_upload(): void
{
    $userId = require_login();
    if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > MAX_IMAGE_SIZE + 65536) {
        api_error(413, 'File is too large. Maximum size is 2 MB.', 'UPLOAD', 'Upload exceeded the 2 MB application limit.');
    }
    $file = $_FILES['picture'] ?? null;
    if ($file === null || !isset($file['error'])) {
        api_error(400, 'Choose a JPG or PNG image.', 'UPLOAD', 'No picture was submitted.');
    }
    if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) {
        api_error(413, 'File is too large. Maximum size is 2 MB.', 'UPLOAD', 'Upload exceeded the server file-size limit.');
    }
    if ($file['error'] !== UPLOAD_ERR_OK || !is_uploaded_file($file['tmp_name'])) {
        api_error(400, 'Unable to read the selected image.', 'UPLOAD', 'The upload was incomplete or invalid.');
    }
    if ((int)$file['size'] < 1) {
        api_error(400, 'The selected file is empty.', 'UPLOAD', 'An empty image was submitted.');
    }
    if ((int)$file['size'] > MAX_IMAGE_SIZE) {
        api_error(413, 'File is too large. Maximum size is 2 MB.', 'UPLOAD', 'Upload exceeded the 2 MB application limit.');
    }

    $imageInfo = @getimagesize($file['tmp_name']);
    $mime = (new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    $extensions = ['image/jpeg' => 'jpg', 'image/png' => 'png'];
    $name = basename((string)$file['name']);
    $extension = strtolower(pathinfo($name, PATHINFO_EXTENSION));
    if (!$imageInfo || !isset($extensions[$mime])
        || !in_array($extension, $mime === 'image/jpeg' ? ['jpg', 'jpeg'] : ['png'], true)
        || $imageInfo['mime'] !== $mime) {
        api_error(415, 'Only valid JPG and PNG image files are allowed.', 'UPLOAD', 'The upload MIME type or image content was not allowed.');
    }
    if ($imageInfo[0] < 1 || $imageInfo[1] < 1 || $imageInfo[0] * $imageInfo[1] > 40000000) {
        api_error(400, 'The image dimensions are too large to process.', 'UPLOAD', 'The upload exceeded the supported pixel dimensions.');
    }

    $uploadRoot = getenv('THREADCRAFT_UPLOAD_DIR') ?: __DIR__ . '/.threadcraft-data/uploads';
    $userDirectory = $uploadRoot . DIRECTORY_SEPARATOR . $userId;
    if (!is_dir($userDirectory) && !mkdir($userDirectory, 0700, true) && !is_dir($userDirectory)) {
        api_error(500, 'Unable to save your image right now.', 'UPLOAD', 'Could not create the private upload directory.');
    }
    $storedFilename = bin2hex(random_bytes(16)) . '.' . $extensions[$mime];
    $absolutePath = $userDirectory . DIRECTORY_SEPARATOR . $storedFilename;
    if (!move_uploaded_file($file['tmp_name'], $absolutePath)) {
        api_error(500, 'Unable to save your image right now.', 'UPLOAD', 'Could not move the validated upload into private storage.');
    }

    try {
        $statement = app_database()->prepare(
            'INSERT INTO uploads (user_id, original_name, stored_filename, file_path, mime_type, file_size_bytes)
             VALUES (:user_id, :original_name, :stored_filename, :file_path, :mime_type, :file_size)'
        );
        $relativePath = $userId . '/' . $storedFilename;
        $statement->execute([
            ':user_id' => $userId,
            ':original_name' => mb_substr($name, 0, 255),
            ':stored_filename' => $storedFilename,
            ':file_path' => $relativePath,
            ':mime_type' => $mime,
            ':file_size' => filesize($absolutePath),
        ]);
    } catch (Throwable $error) {
        @unlink($absolutePath);
        if ($error instanceof PDOException) {
            api_error(500, 'Unable to save your image right now.', 'UPLOAD', 'Could not save upload metadata to the database.');
        }
        throw $error;
    }

    $uploadId = (int)app_database()->lastInsertId();
    json_response(201, [
        'id' => $uploadId,
        'url' => 'api/images/' . $uploadId,
        'width' => (int)$imageInfo[0],
        'height' => (int)$imageInfo[1],
    ]);
}

function handle_get_image(int $uploadId): void
{
    $userId = require_login();
    $statement = app_database()->prepare(
        'SELECT file_path, mime_type FROM uploads WHERE id = :id AND user_id = :user_id LIMIT 1'
    );
    $statement->execute([':id' => $uploadId, ':user_id' => $userId]);
    $upload = $statement->fetch();
    if (!$upload || !in_array($upload['mime_type'], ['image/jpeg', 'image/png'], true)) {
        api_error(404, 'This image could not be found.');
    }

    $uploadRoot = getenv('THREADCRAFT_UPLOAD_DIR') ?: __DIR__ . '/.threadcraft-data/uploads';
    $path = realpath($uploadRoot . DIRECTORY_SEPARATOR . $upload['file_path']);
    $root = realpath($uploadRoot);
    if ($path === false || $root === false || !str_starts_with($path, $root . DIRECTORY_SEPARATOR) || !is_file($path)) {
        api_error(404, 'This image could not be found.');
    }
    header('Content-Type: ' . $upload['mime_type']);
    header('Content-Length: ' . (string)filesize($path));
    header('Cache-Control: private, no-store');
    readfile($path);
    exit;
}

function handle_designs(): void
{
    $userId = require_login();
    $method = $_SERVER['REQUEST_METHOD'];
    $database = app_database();

    if ($method === 'GET') {
        $favoritesOnly = ($_GET['tab'] ?? '') === 'favorites';
        $query = 'SELECT d.id, d.design_json, d.created_at,
                    EXISTS(SELECT 1 FROM favorites f WHERE f.user_id = d.user_id AND f.design_id = d.id) AS is_favorite
                  FROM designs d WHERE d.user_id = :user_id';
        if ($favoritesOnly) {
            $query .= ' AND EXISTS(SELECT 1 FROM favorites f WHERE f.user_id = d.user_id AND f.design_id = d.id)';
        }
        $query .= ' ORDER BY d.updated_at DESC, d.id DESC';
        $statement = $database->prepare($query);
        $statement->execute([':user_id' => $userId]);
        json_response(200, ['designs' => array_map('design_row_to_payload', $statement->fetchAll())]);
    }

    if ($method === 'POST') {
        $design = validate_design(request_json());
        $uploadId = $design['previewUploadId'];
        if ($uploadId !== null) {
            $check = $database->prepare('SELECT id FROM uploads WHERE id = :id AND user_id = :user_id');
            $check->execute([':id' => $uploadId, ':user_id' => $userId]);
            if (!$check->fetch()) {
                api_error(403, 'You cannot use that uploaded image.');
            }
        }

        $typeName = $design['productType'] === 'hoodie' ? 'Pullover Hoodie' : 'Classic T-Shirt';
        $json = json_encode($design, JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
        $database->beginTransaction();
        try {
            $insert = $database->prepare(
                'INSERT INTO designs (user_id, title, custom_text, design_json, preview_upload_id)
                 VALUES (:user_id, :title, :custom_text, :design_json, :upload_id)'
            );
            $insert->execute([
                ':user_id' => $userId,
                ':title' => $typeName,
                ':custom_text' => $design['customization']['text'],
                ':design_json' => $json,
                ':upload_id' => $uploadId,
            ]);
            $designId = (int)$database->lastInsertId();
            $history = $database->prepare(
                'INSERT INTO history_logs (user_id, design_id, action_type, details)
                 VALUES (:user_id, :design_id, :action_type, :details)'
            );
            $history->execute([
                ':user_id' => $userId,
                ':design_id' => $designId,
                ':action_type' => 'CREATED',
                ':details' => 'Saved ' . $typeName,
            ]);
            $database->commit();
        } catch (Throwable $error) {
            $database->rollBack();
            throw $error;
        }

        json_response(201, [
            'design' => [
                'id' => (string)$designId,
                'productType' => $design['productType'],
                'size' => $design['size'],
                'color' => $design['color'],
                'price' => $design['price'],
                'totalPrice' => $design['totalPrice'],
                'customization' => $design['customization'],
                'drawingData' => $design['drawingData'],
                'drawingDataUrl' => $design['drawingData'],
                'createdAt' => date('Y-m-d H:i:s'),
                'favorite' => false,
            ],
        ]);
    }
    api_error(405, 'This request method is not allowed.');
}

function handle_design_action(int $designId, string $action): void
{
    $userId = require_login();
    $database = app_database();
    $check = $database->prepare('SELECT user_id FROM designs WHERE id = :id');
    $check->execute([':id' => $designId]);
    $owner = $check->fetch();
    if (!$owner) {
        api_error(404, 'This saved design could not be found.');
    }
    if ((int)$owner['user_id'] !== $userId) {
        api_error(403, 'You are not allowed to access this saved design.');
    }

    if ($action === 'favorite' && $_SERVER['REQUEST_METHOD'] === 'PUT') {
        $favorite = request_json()['favorite'] ?? null;
        if (!is_bool($favorite)) {
            api_error(400, 'Choose whether to add or remove this favorite.');
        }
        if ($favorite) {
            $statement = $database->prepare(
                'INSERT INTO favorites (user_id, design_id) VALUES (:user_id, :design_id)
                 ON DUPLICATE KEY UPDATE design_id = VALUES(design_id)'
            );
            $statement->execute([':user_id' => $userId, ':design_id' => $designId]);
        } else {
            $statement = $database->prepare('DELETE FROM favorites WHERE user_id = :user_id AND design_id = :design_id');
            $statement->execute([':user_id' => $userId, ':design_id' => $designId]);
        }
        json_response(200, ['favorite' => $favorite]);
    }

    if ($action === 'design' && $_SERVER['REQUEST_METHOD'] === 'DELETE') {
        $database->beginTransaction();
        try {
            $history = $database->prepare(
                'INSERT INTO history_logs (user_id, design_id, action_type, details)
                 VALUES (:user_id, :design_id, :action_type, :details)'
            );
            $history->execute([
                ':user_id' => $userId,
                ':design_id' => $designId,
                ':action_type' => 'DELETED',
                ':details' => 'Deleted saved design',
            ]);
            $delete = $database->prepare('DELETE FROM designs WHERE id = :id AND user_id = :user_id');
            $delete->execute([':id' => $designId, ':user_id' => $userId]);
            $database->commit();
        } catch (Throwable $error) {
            $database->rollBack();
            throw $error;
        }
        json_response(204);
    }

    api_error(405, 'This request method is not allowed.');
}

try {
    $path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
    $applicationPath = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/api.php'));
    if ($applicationPath !== '/' && $applicationPath !== '.' && str_starts_with($path, $applicationPath . '/')) {
        $path = substr($path, strlen($applicationPath));
    }
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

    if ($path === '/api/signup' && $method === 'POST') {
        handle_signup();
    }
    if ($path === '/api/login' && $method === 'POST') {
        handle_login();
    }
    if ($path === '/api/me' && $method === 'GET') {
        require_login();
        json_response(200, $_SESSION['user'] ?? ['id' => current_user_id()]);
    }
    if ($path === '/api/logout' && $method === 'POST') {
        require_login();
        $_SESSION = [];
        if (ini_get('session.use_cookies')) {
            $params = session_get_cookie_params();
            setcookie(session_name(), '', [
                'expires' => time() - 42000,
                'path' => $params['path'],
                'domain' => $params['domain'],
                'secure' => $params['secure'],
                'httponly' => $params['httponly'],
                'samesite' => 'Strict',
            ]);
        }
        session_destroy();
        json_response(204);
    }
    if ($path === '/api/images' && $method === 'POST') {
        handle_upload();
    }
    if (preg_match('~^/api/images/([1-9][0-9]*)$~', $path, $matches) && $method === 'GET') {
        handle_get_image((int)$matches[1]);
    }
    if ($path === '/api/designs') {
        handle_designs();
    }
    if (preg_match('~^/api/designs/([1-9][0-9]*)(?:/(favorite))?$~', $path, $matches)) {
        handle_design_action((int)$matches[1], $matches[2] ?? 'design');
    }
    if ($path === '/api/logs' && $method === 'POST') {
        require_login();
        $data = request_json();
        $category = $data['category'] ?? null;
        $reason = $data['reason'] ?? null;
        if (!in_array($category, ['RENDERING'], true) || !is_string($reason) || trim($reason) === '') {
            api_error(400, 'The error report is invalid.');
        }
        log_app_error('RENDERING', 500, mb_substr(trim($reason), 0, 1000));
        json_response(202, ['message' => 'Error report recorded.']);
    }

    api_error(404, 'The requested API endpoint was not found.');
} catch (PDOException $error) {
    error_log('ThreadCraft database request failed: ' . $error->getMessage());
    api_error(500, 'The server or database is unavailable right now. Please try again later.', 'SYSTEM', 'Database request failed.');
} catch (Throwable $error) {
    error_log('ThreadCraft API request failed: ' . $error->getMessage());
    api_error(500, 'The server could not complete your request. Please try again later.', 'SYSTEM', $error->getMessage());
}
