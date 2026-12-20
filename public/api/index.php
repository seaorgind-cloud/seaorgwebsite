<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(204);
  exit;
}

require_once __DIR__ . '/db.php';

function respond(int $status, array $data): void {
  http_response_code($status);
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
  exit;
}

function getJsonBody(): array {
  $raw = file_get_contents('php://input');
  if (!$raw) return [];
  $decoded = json_decode($raw, true);
  return is_array($decoded) ? $decoded : [];
}

function fetchPayloadRows(PDO $pdo, string $table, string $orderCol = 'created_at DESC'): array {
  $stmt = $pdo->query("SELECT `payload` FROM `{$table}` ORDER BY {$orderCol}");
  $rows = [];
  foreach ($stmt->fetchAll() as $row) {
    $item = json_decode((string)$row['payload'], true);
    if (is_array($item)) {
      $rows[] = $item;
    }
  }
  return $rows;
}

function sendDonationReceiptMail(array $donation, array $cfg): bool {
  $to = trim((string)($donation['donorEmail'] ?? ''));
  if (!$to || !filter_var($to, FILTER_VALIDATE_EMAIL)) {
    return false;
  }

  $fromEmail = $cfg['from_email'] ?? 'seaorgind@gmail.com';
  $fromName = $cfg['from_name'] ?? 'Software Employees Association (SEA)';
  $receiptId = (string)($donation['receiptId'] ?? '');
  $donorName = htmlspecialchars((string)($donation['donorName'] ?? 'Supporter'), ENT_QUOTES, 'UTF-8');
  $purpose = htmlspecialchars((string)($donation['purpose'] ?? 'General Community Fund'), ENT_QUOTES, 'UTF-8');
  $amount = number_format((float)($donation['amount'] ?? 0), 0);
  $paymentId = htmlspecialchars((string)($donation['razorpayPaymentId'] ?? ''), ENT_QUOTES, 'UTF-8');

  $subject = "SEA Donation Receipt ({$receiptId}) - INR {$amount}";
  $html = "<html><body style='font-family:Arial,sans-serif;color:#0A224E;background:#F0F5FB;padding:24px;'>"
    . "<div style='max-width:580px;margin:auto;background:#fff;border-radius:16px;padding:24px;border:1px solid #cbd5e1;'>"
    . "<h2 style='color:#0063C6;margin-top:0;'>Thank you for supporting SEA!</h2>"
    . "<p>Dear {$donorName},</p>"
    . "<p>We gratefully acknowledge your contribution to <strong>Software Employees Association (SEA)</strong>.</p>"
    . "<table style='width:100%;border-collapse:collapse;font-size:14px;margin:16px 0;'>"
    . "<tr><td style='padding:6px 0;color:#64748b;'>Receipt ID</td><td style='font-weight:bold;'>{$receiptId}</td></tr>"
    . "<tr><td style='padding:6px 0;color:#64748b;'>Amount</td><td style='font-weight:bold;color:#0063C6;'>INR {$amount}</td></tr>"
    . "<tr><td style='padding:6px 0;color:#64748b;'>Purpose</td><td>{$purpose}</td></tr>"
    . "<tr><td style='padding:6px 0;color:#64748b;'>Payment Ref</td><td>{$paymentId}</td></tr>"
    . "</table>"
    . "<p style='font-size:12px;color:#475569;'>Helpdesk &amp; WhatsApp: +91 79893 89999 &bull; Email: {$fromEmail}</p>"
    . "</div></body></html>";

  $headers = "MIME-Version: 1.0\r\n"
    . "Content-Type: text/html; charset=UTF-8\r\n"
    . "From: {$fromName} <{$fromEmail}>\r\n"
    . "Reply-To: {$fromEmail}\r\n";

  return @mail($to, $subject, $html, $headers);
}

$routeParam = $_GET['route'] ?? '';
if (!$routeParam && !empty($_SERVER['PATH_INFO'])) {
  $routeParam = trim((string)$_SERVER['PATH_INFO'], '/');
}
$route = trim((string)$routeParam, '/');
$parts = $route !== '' ? explode('/', $route) : [];
$resource = $parts[0] ?? 'health';
$itemId = $parts[1] ?? null;
$method = $_SERVER['REQUEST_METHOD'];

$cfg = getSeaConfig();
try {
  $pdo = getSeaPdo();
} catch (Throwable $e) {
  respond(500, [
    'ok' => false,
    'configured' => true,
    'error' => 'Database connection failed: ' . $e->getMessage(),
  ]);
}

if ($resource === 'health') {
  respond(200, [
    'ok' => $pdo !== null,
    'configured' => $cfg !== null,
    'service' => 'SEA GoDaddy PHP/MySQL API',
  ]);
}

if ($resource === 'otp' && $itemId === 'send' && $method === 'POST') {
  $otpBody = getJsonBody();
  $channel = ($otpBody['channel'] ?? 'whatsapp') === 'email' ? 'email' : 'whatsapp';
  $target = trim((string)($otpBody['target'] ?? ''));
  $code = preg_replace('/[^0-9A-Za-z]/', '', trim((string)($otpBody['code'] ?? '')));
  $countryCode = trim((string)($otpBody['countryCode'] ?? '+91'));

  if ($target === '' || $code === '') {
    respond(400, ['ok' => false, 'delivered' => false, 'error' => 'Target and code required']);
  }

  if ($channel === 'email') {
    if (!filter_var($target, FILTER_VALIDATE_EMAIL)) {
      respond(400, ['ok' => false, 'delivered' => false, 'error' => 'Invalid email']);
    }
    $fromEmail = $cfg['from_email'] ?? 'seaorgind@gmail.com';
    $fromName = $cfg['from_name'] ?? 'Software Employees Association (SEA)';
    $subject = "SEA Registration Verification Code: {$code}";
    $html = "<html><body style='font-family:Arial,sans-serif;color:#0A224E;padding:20px;'>"
      . "<h2 style='color:#0063C6;'>SEA Portal Verification</h2>"
      . "<p>Your one-time verification code is:</p>"
      . "<p style='font-size:26px;font-weight:bold;letter-spacing:4px;color:#0A224E;'>{$code}</p>"
      . "<p style='font-size:12px;color:#475569;'>Please use your active email. If you did not request this code, ignore this message.</p>"
      . "</body></html>";
    $headers = "MIME-Version: 1.0\r\n"
      . "Content-Type: text/html; charset=UTF-8\r\n"
      . "From: {$fromName} <{$fromEmail}>\r\n";
    $sent = @mail($target, $subject, $html, $headers);
    respond(200, [
      'ok' => true,
      'channel' => 'email',
      'delivered' => (bool)$sent,
      'message' => $sent ? 'OTP dispatched to your active email.' : 'Email gateway unavailable; preview OTP active.',
    ]);
  }

  $waUrl = trim((string)($cfg['whatsapp_api_url'] ?? ''));
  $waToken = trim((string)($cfg['whatsapp_api_token'] ?? ''));
  if ($waUrl !== '' && $waToken !== '' && function_exists('curl_init')) {
    $ch = curl_init($waUrl);
    curl_setopt_array($ch, [
      CURLOPT_POST => true,
      CURLOPT_RETURNTRANSFER => true,
      CURLOPT_HTTPHEADER => [
        'Content-Type: application/json',
        "Authorization: Bearer {$waToken}",
      ],
      CURLOPT_POSTFIELDS => json_encode([
        'messaging_product' => 'whatsapp',
        'to' => preg_replace('/\D+/', '', $countryCode . $target),
        'type' => 'text',
        'text' => ['body' => "Your SEA registration verification OTP is {$code}. (WhatsApp only — no SMS is sent.)"],
      ]),
      CURLOPT_TIMEOUT => 8,
    ]);
    curl_exec($ch);
    $httpCode = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    $waSent = $httpCode >= 200 && $httpCode < 300;
    respond(200, [
      'ok' => true,
      'channel' => 'whatsapp',
      'delivered' => $waSent,
      'message' => $waSent ? 'OTP sent on WhatsApp.' : 'WhatsApp gateway returned error; preview OTP active.',
    ]);
  }

  respond(200, [
    'ok' => true,
    'channel' => 'whatsapp',
    'delivered' => false,
    'message' => 'WhatsApp API not configured in api/config.php yet.',
  ]);
}

if (!$pdo) {
  respond(200, [
    'ok' => true,
    'configured' => false,
    'message' => 'API config.php not configured yet.',
  ]);
}

try {
  if ($resource === 'bootstrap' && $method === 'GET') {
    respond(200, [
      'ok' => true,
      'configured' => true,
      'users' => fetchPayloadRows($pdo, 'users'),
      'applications' => fetchPayloadRows($pdo, 'member_applications'),
      'events' => fetchPayloadRows($pdo, 'events'),
      'tickets' => fetchPayloadRows($pdo, 'event_tickets'),
      'donations' => fetchPayloadRows($pdo, 'donations'),
      'news' => fetchPayloadRows($pdo, 'news'),
      'jobs' => fetchPayloadRows($pdo, 'jobs'),
      'concerns' => fetchPayloadRows($pdo, 'civic_concerns'),
      'campaigns' => fetchPayloadRows($pdo, 'campaigns'),
    ]);
  }

  $body = getJsonBody();

  switch ($resource) {
    case 'users':
      if ($method === 'GET') {
        respond(200, ['ok' => true, 'items' => fetchPayloadRows($pdo, 'users')]);
      }
      if ($method === 'POST') {
        $payload = json_encode($body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `users`
           (`id`, `member_id`, `name`, `email`, `phone`, `whatsapp`, `company`, `designation`, `role`, `involve_role`, `tier`, `joined_date`, `valid_until`, `is_verified`, `state`, `city`, `area`, `sector`, `functional_area`, `experience`, `skills`, `interests`, `interest_circles`, `languages`, `directory_opt_in`, `volunteer_hours`, `application_status`, `payload`)
           VALUES
           (:id, :member_id, :name, :email, :phone, :whatsapp, :company, :designation, :role, :involve_role, :tier, :joined_date, :valid_until, :is_verified, :state, :city, :area, :sector, :functional_area, :experience, :skills, :interests, :interest_circles, :languages, :directory_opt_in, :volunteer_hours, :application_status, :payload)
           ON DUPLICATE KEY UPDATE
           `name`=VALUES(`name`), `phone`=VALUES(`phone`), `whatsapp`=VALUES(`whatsapp`), `company`=VALUES(`company`), `designation`=VALUES(`designation`), `role`=VALUES(`role`), `involve_role`=VALUES(`involve_role`), `tier`=VALUES(`tier`), `is_verified`=VALUES(`is_verified`), `state`=VALUES(`state`), `city`=VALUES(`city`), `area`=VALUES(`area`), `skills`=VALUES(`skills`), `interests`=VALUES(`interests`), `interest_circles`=VALUES(`interest_circles`), `languages`=VALUES(`languages`), `directory_opt_in`=VALUES(`directory_opt_in`), `volunteer_hours`=VALUES(`volunteer_hours`), `application_status`=VALUES(`application_status`), `payload`=VALUES(`payload`)"
        );
        $stmt->execute([
          ':id' => (string)$body['id'],
          ':member_id' => (string)($body['memberId'] ?? $body['id']),
          ':name' => (string)($body['name'] ?? ''),
          ':email' => strtolower((string)($body['email'] ?? '')),
          ':phone' => (string)($body['phone'] ?? ''),
          ':whatsapp' => $body['whatsapp'] ?? null,
          ':company' => $body['company'] ?? null,
          ':designation' => $body['designation'] ?? null,
          ':role' => ($body['role'] ?? 'member') === 'admin' ? 'admin' : 'member',
          ':involve_role' => $body['involveRole'] ?? 'Member',
          ':tier' => ($body['tier'] ?? 'standard') === 'premium' ? 'premium' : 'standard',
          ':joined_date' => (string)($body['joinedDate'] ?? date('Y-m-d')),
          ':valid_until' => (string)($body['validUntil'] ?? date('Y-m-d', strtotime('+5 years'))),
          ':is_verified' => !empty($body['isVerified']) ? 1 : 0,
          ':state' => $body['state'] ?? null,
          ':city' => $body['city'] ?? null,
          ':area' => $body['area'] ?? null,
          ':sector' => $body['sector'] ?? null,
          ':functional_area' => $body['functionalArea'] ?? null,
          ':experience' => $body['experience'] ?? null,
          ':skills' => json_encode($body['skills'] ?? []),
          ':interests' => json_encode($body['interests'] ?? []),
          ':interest_circles' => json_encode($body['interestCircles'] ?? []),
          ':languages' => json_encode($body['languages'] ?? []),
          ':directory_opt_in' => !empty($body['directoryOptIn']) ? 1 : 0,
          ':volunteer_hours' => (int)($body['volunteerHours'] ?? 0),
          ':application_status' => $body['applicationStatus'] ?? 'Approved',
          ':payload' => $payload,
        ]);
        respond(200, ['ok' => true]);
      }
      if ($method === 'DELETE' && $itemId) {
        $stmt = $pdo->prepare("DELETE FROM `users` WHERE `id` = :id");
        $stmt->execute([':id' => $itemId]);
        respond(200, ['ok' => true]);
      }
      break;

    case 'applications':
      if ($method === 'GET') {
        respond(200, ['ok' => true, 'items' => fetchPayloadRows($pdo, 'member_applications')]);
      }
      if ($method === 'POST') {
        $payload = json_encode($body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `member_applications`
           (`id`, `application_number`, `member_id`, `status`, `full_name`, `mobile`, `email`, `state`, `city`, `join_as`, `submitted_at`, `payload`)
           VALUES
           (:id, :app_no, :member_id, :status, :full_name, :mobile, :email, :state, :city, :join_as, :submitted_at, :payload)
           ON DUPLICATE KEY UPDATE
           `status`=VALUES(`status`), `payload`=VALUES(`payload`)"
        );
        $stmt->execute([
          ':id' => (string)$body['id'],
          ':app_no' => (string)$body['applicationNumber'],
          ':member_id' => (string)$body['memberId'],
          ':status' => (string)($body['status'] ?? 'Pending'),
          ':full_name' => (string)$body['fullName'],
          ':mobile' => (string)$body['mobile'],
          ':email' => strtolower((string)$body['email']),
          ':state' => (string)$body['state'],
          ':city' => (string)$body['city'],
          ':join_as' => (string)($body['joinAs'] ?? 'Member'),
          ':submitted_at' => (string)($body['submittedAt'] ?? date('c')),
          ':payload' => $payload,
        ]);
        respond(200, ['ok' => true]);
      }
      break;

    case 'events':
      if ($method === 'GET') {
        respond(200, ['ok' => true, 'items' => fetchPayloadRows($pdo, 'events')]);
      }
      if ($method === 'POST') {
        $payload = json_encode($body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `events`
           (`id`, `title`, `category`, `event_date`, `event_time`, `location`, `city`, `is_online`, `type`, `price`, `rsvp_count`, `featured`, `members_only`, `payload`)
           VALUES
           (:id, :title, :category, :event_date, :event_time, :location, :city, :is_online, :type, :price, :rsvp_count, :featured, :members_only, :payload)
           ON DUPLICATE KEY UPDATE
           `title`=VALUES(`title`), `category`=VALUES(`category`), `event_date`=VALUES(`event_date`), `event_time`=VALUES(`event_time`), `location`=VALUES(`location`), `city`=VALUES(`city`), `is_online`=VALUES(`is_online`), `type`=VALUES(`type`), `price`=VALUES(`price`), `rsvp_count`=VALUES(`rsvp_count`), `featured`=VALUES(`featured`), `members_only`=VALUES(`members_only`), `payload`=VALUES(`payload`)"
        );
        $stmt->execute([
          ':id' => (string)$body['id'],
          ':title' => (string)$body['title'],
          ':category' => (string)$body['category'],
          ':event_date' => (string)$body['date'],
          ':event_time' => (string)$body['time'],
          ':location' => (string)$body['location'],
          ':city' => $body['city'] ?? null,
          ':is_online' => !empty($body['isOnline']) ? 1 : 0,
          ':type' => ($body['type'] ?? 'free') === 'paid' ? 'paid' : 'free',
          ':price' => (float)($body['price'] ?? 0),
          ':rsvp_count' => (int)($body['rsvpCount'] ?? 0),
          ':featured' => !empty($body['featured']) ? 1 : 0,
          ':members_only' => !empty($body['membersOnly']) ? 1 : 0,
          ':payload' => $payload,
        ]);
        respond(200, ['ok' => true]);
      }
      if ($method === 'DELETE' && $itemId) {
        $stmt = $pdo->prepare("DELETE FROM `events` WHERE `id` = :id");
        $stmt->execute([':id' => $itemId]);
        respond(200, ['ok' => true]);
      }
      break;

    case 'tickets':
      if ($method === 'GET') {
        respond(200, ['ok' => true, 'items' => fetchPayloadRows($pdo, 'event_tickets')]);
      }
      if ($method === 'POST') {
        $payload = json_encode($body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `event_tickets`
           (`ticket_id`, `event_id`, `event_title`, `user_id`, `user_name`, `user_email`, `user_member_id`, `amount_paid`, `date_purchased`, `email_sent`, `payload`)
           VALUES
           (:ticket_id, :event_id, :event_title, :user_id, :user_name, :user_email, :user_member_id, :amount_paid, :date_purchased, :email_sent, :payload)
           ON DUPLICATE KEY UPDATE
           `email_sent`=VALUES(`email_sent`), `payload`=VALUES(`payload`)"
        );
        $stmt->execute([
          ':ticket_id' => (string)$body['ticketId'],
          ':event_id' => (string)$body['eventId'],
          ':event_title' => (string)$body['eventTitle'],
          ':user_id' => (string)$body['userId'],
          ':user_name' => (string)$body['userName'],
          ':user_email' => strtolower((string)$body['userEmail']),
          ':user_member_id' => (string)$body['userMemberId'],
          ':amount_paid' => (float)($body['amountPaid'] ?? 0),
          ':date_purchased' => (string)($body['datePurchased'] ?? date('Y-m-d')),
          ':email_sent' => !empty($body['emailSent']) ? 1 : 0,
          ':payload' => $payload,
        ]);
        respond(200, ['ok' => true]);
      }
      break;

    case 'donations':
      if ($method === 'GET') {
        respond(200, ['ok' => true, 'items' => fetchPayloadRows($pdo, 'donations')]);
      }
      if ($method === 'POST') {
        $mailSent = sendDonationReceiptMail($body, $cfg);
        if ($mailSent) {
          $body['emailStatus'] = 'sent';
          $body['emailSentAt'] = date('c');
        }
        $payload = json_encode($body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `donations`
           (`id`, `receipt_id`, `donor_name`, `donor_email`, `donor_phone`, `donor_city`, `member_id`, `donor_type`, `amount`, `currency`, `purpose`, `note`, `payment_gateway`, `payment_id`, `order_id`, `status`, `email_status`, `payload`)
           VALUES
           (:id, :receipt_id, :donor_name, :donor_email, :donor_phone, :donor_city, :member_id, :donor_type, :amount, :currency, :purpose, :note, :payment_gateway, :payment_id, :order_id, :status, :email_status, :payload)
           ON DUPLICATE KEY UPDATE
           `email_status`=VALUES(`email_status`), `payload`=VALUES(`payload`)"
        );
        $stmt->execute([
          ':id' => (string)$body['id'],
          ':receipt_id' => (string)$body['receiptId'],
          ':donor_name' => (string)$body['donorName'],
          ':donor_email' => strtolower((string)$body['donorEmail']),
          ':donor_phone' => $body['donorPhone'] ?? null,
          ':donor_city' => $body['donorCity'] ?? null,
          ':member_id' => $body['memberId'] ?? null,
          ':donor_type' => (string)($body['donorType'] ?? 'Public Supporter'),
          ':amount' => (float)($body['amount'] ?? 0),
          ':currency' => (string)($body['currency'] ?? 'INR'),
          ':purpose' => (string)$body['purpose'],
          ':note' => $body['note'] ?? null,
          ':payment_gateway' => (string)($body['paymentGateway'] ?? 'Online Payment'),
          ':payment_id' => (string)$body['razorpayPaymentId'],
          ':order_id' => $body['razorpayOrderId'] ?? null,
          ':status' => (string)($body['status'] ?? 'paid'),
          ':email_status' => (string)($body['emailStatus'] ?? 'queued_local'),
          ':payload' => $payload,
        ]);
        respond(200, ['ok' => true, 'emailSent' => $mailSent, 'item' => $body]);
      }
      break;

    case 'news':
      if ($method === 'GET') {
        respond(200, ['ok' => true, 'items' => fetchPayloadRows($pdo, 'news')]);
      }
      if ($method === 'POST') {
        $payload = json_encode($body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `news` (`id`, `title`, `category`, `published_date`, `author`, `featured`, `payload`)
           VALUES (:id, :title, :category, :published_date, :author, :featured, :payload)
           ON DUPLICATE KEY UPDATE
           `title`=VALUES(`title`), `category`=VALUES(`category`), `published_date`=VALUES(`published_date`), `author`=VALUES(`author`), `featured`=VALUES(`featured`), `payload`=VALUES(`payload`)"
        );
        $stmt->execute([
          ':id' => (string)$body['id'],
          ':title' => (string)$body['title'],
          ':category' => (string)$body['category'],
          ':published_date' => (string)$body['date'],
          ':author' => (string)$body['author'],
          ':featured' => !empty($body['featured']) ? 1 : 0,
          ':payload' => $payload,
        ]);
        respond(200, ['ok' => true]);
      }
      if ($method === 'DELETE' && $itemId) {
        $stmt = $pdo->prepare("DELETE FROM `news` WHERE `id` = :id");
        $stmt->execute([':id' => $itemId]);
        respond(200, ['ok' => true]);
      }
      break;

    case 'jobs':
      if ($method === 'GET') {
        respond(200, ['ok' => true, 'items' => fetchPayloadRows($pdo, 'jobs')]);
      }
      if ($method === 'POST') {
        $payload = json_encode($body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `jobs` (`id`, `title`, `company`, `location`, `work_mode`, `posted_by`, `posted_date`, `payload`)
           VALUES (:id, :title, :company, :location, :work_mode, :posted_by, :posted_date, :payload)
           ON DUPLICATE KEY UPDATE `payload`=VALUES(`payload`)"
        );
        $stmt->execute([
          ':id' => (string)$body['id'],
          ':title' => (string)$body['title'],
          ':company' => (string)$body['company'],
          ':location' => (string)$body['location'],
          ':work_mode' => (string)$body['workMode'],
          ':posted_by' => (string)$body['postedBy'],
          ':posted_date' => (string)$body['postedDate'],
          ':payload' => $payload,
        ]);
        respond(200, ['ok' => true]);
      }
      if ($method === 'DELETE' && $itemId) {
        $stmt = $pdo->prepare("DELETE FROM `jobs` WHERE `id` = :id");
        $stmt->execute([':id' => $itemId]);
        respond(200, ['ok' => true]);
      }
      break;

    case 'concerns':
      if ($method === 'GET') {
        respond(200, ['ok' => true, 'items' => fetchPayloadRows($pdo, 'civic_concerns')]);
      }
      if ($method === 'POST') {
        $payload = json_encode($body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `civic_concerns` (`id`, `name`, `member_id`, `city_area`, `concern_type`, `status`, `submitted_at`, `payload`)
           VALUES (:id, :name, :member_id, :city_area, :concern_type, :status, :submitted_at, :payload)
           ON DUPLICATE KEY UPDATE `status`=VALUES(`status`), `payload`=VALUES(`payload`)"
        );
        $stmt->execute([
          ':id' => (string)$body['id'],
          ':name' => (string)$body['name'],
          ':member_id' => $body['memberId'] ?? null,
          ':city_area' => (string)$body['cityArea'],
          ':concern_type' => (string)$body['concernType'],
          ':status' => (string)($body['status'] ?? 'Under Review'),
          ':submitted_at' => (string)($body['submittedAt'] ?? date('Y-m-d')),
          ':payload' => $payload,
        ]);
        respond(200, ['ok' => true]);
      }
      break;

    case 'campaigns':
      if ($method === 'GET') {
        respond(200, ['ok' => true, 'items' => fetchPayloadRows($pdo, 'campaigns')]);
      }
      if ($method === 'POST') {
        $payload = json_encode($body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `campaigns` (`id`, `title`, `category`, `signatures_count`, `goal_count`, `status`, `payload`)
           VALUES (:id, :title, :category, :signatures_count, :goal_count, :status, :payload)
           ON DUPLICATE KEY UPDATE `signatures_count`=VALUES(`signatures_count`), `status`=VALUES(`status`), `payload`=VALUES(`payload`)"
        );
        $stmt->execute([
          ':id' => (string)$body['id'],
          ':title' => (string)$body['title'],
          ':category' => (string)$body['category'],
          ':signatures_count' => (int)($body['signaturesCount'] ?? 0),
          ':goal_count' => (int)($body['goalCount'] ?? 500),
          ':status' => (string)($body['status'] ?? 'active'),
          ':payload' => $payload,
        ]);
        respond(200, ['ok' => true]);
      }
      if ($method === 'DELETE' && $itemId) {
        $stmt = $pdo->prepare("DELETE FROM `campaigns` WHERE `id` = :id");
        $stmt->execute([':id' => $itemId]);
        respond(200, ['ok' => true]);
      }
      break;

    case 'newsletter':
      if ($method === 'POST') {
        $stmt = $pdo->prepare(
          "INSERT INTO `newsletter_subscribers` (`email`, `name`, `whatsapp`)
           VALUES (:email, :name, :whatsapp)
           ON DUPLICATE KEY UPDATE `name`=VALUES(`name`), `whatsapp`=VALUES(`whatsapp`)"
        );
        $stmt->execute([
          ':email' => strtolower((string)$body['email']),
          ':name' => $body['name'] ?? null,
          ':whatsapp' => !empty($body['whatsapp']) ? 1 : 0,
        ]);
        respond(200, ['ok' => true]);
      }
      break;

    case 'submissions':
      if ($method === 'POST') {
        $id = (string)($body['id'] ?? ('sub-' . time()));
        $formType = (string)($body['type'] ?? 'general');
        $payload = json_encode($body['payload'] ?? $body, JSON_UNESCAPED_UNICODE);
        $stmt = $pdo->prepare(
          "INSERT INTO `form_submissions` (`id`, `form_type`, `payload`, `submitted_at`)
           VALUES (:id, :form_type, :payload, :submitted_at)"
        );
        $stmt->execute([
          ':id' => $id,
          ':form_type' => $formType,
          ':payload' => $payload,
          ':submitted_at' => date('c'),
        ]);
        respond(200, ['ok' => true]);
      }
      break;

    default:
      respond(404, ['ok' => false, 'error' => 'Unknown API route']);
  }
} catch (Throwable $e) {
  respond(500, ['ok' => false, 'error' => $e->getMessage()]);
}
