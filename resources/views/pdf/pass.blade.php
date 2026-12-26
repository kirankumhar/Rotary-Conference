<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>Conference Pass — {{ $pass->pass_number }}</title>
    <style>
        body {
            font-family: DejaVu Sans, Arial, sans-serif;
            margin: 0;
            padding: 18px;
            background: #f8fafc;
            color: #0f172a;
        }
        .card {
            background: #ffffff;
            border: 2px solid #2a1650;
            border-radius: 14px;
            overflow: hidden;
        }
        .header {
            background: #2a1650;
            color: #ffffff;
            padding: 18px 20px;
            text-align: center;
        }
        .brand {
            font-size: 11px;
            text-transform: uppercase;
            letter-spacing: 1.5px;
            color: #ffd86b;
            margin: 0 0 4px;
        }
        .title {
            font-size: 20px;
            font-weight: bold;
            margin: 0;
        }
        .sub {
            font-size: 10px;
            color: #e2e8f0;
            margin: 4px 0 0;
        }
        .body {
            padding: 20px;
            text-align: center;
        }
        .badge {
            display: inline-block;
            background: #ede9fe;
            color: #4c1d95;
            font-size: 10px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.8px;
            padding: 4px 12px;
            border-radius: 999px;
            margin-bottom: 10px;
        }
        .name {
            font-size: 20px;
            font-weight: bold;
            color: #1e1b4b;
            margin: 0 0 4px;
        }
        .meta {
            font-size: 11px;
            color: #475569;
            margin: 2px 0;
        }
        .qr-wrap {
            margin: 18px auto 12px;
            padding: 10px;
            border: 1px dashed #94a3b8;
            border-radius: 10px;
            display: inline-block;
            background: #ffffff;
        }
        .qr-wrap img {
            width: 170px;
            height: 170px;
            display: block;
        }
        .pass-no {
            font-size: 13px;
            font-weight: bold;
            color: #2a1650;
            letter-spacing: 1px;
            margin: 8px 0 2px;
        }
        .diet {
            display: inline-block;
            margin-top: 8px;
            font-size: 10px;
            font-weight: bold;
            padding: 3px 10px;
            border-radius: 6px;
            background: #dcfce7;
            color: #166534;
        }
        .footer {
            background: #f1f5f9;
            padding: 10px 16px;
            font-size: 9px;
            color: #64748b;
            text-align: center;
            border-top: 1px solid #cbd5e1;
        }
    </style>
</head>
<body>
    <div class="card">
        <div class="header">
            <p class="brand">Rotary District 3250</p>
            <h1 class="title">Cloud 9 Jaipur 2028</h1>
            <p class="sub">7–9 January 2028 · Birla Auditorium, Jaipur</p>
        </div>

        <div class="body">
            <div class="badge">{{ $pass->category_label ?: strtoupper($pass->pass_type) }}</div>
            <h2 class="name">{{ $pass->holder_name }}</h2>
            @if ($pass->club_name)
                <p class="meta">{{ $pass->club_name }}</p>
            @endif
            @if ($registration?->registration_code)
                <p class="meta">Reg. Code: <strong>{{ $registration->registration_code }}</strong></p>
            @endif

            <div class="qr-wrap">
                <img src="{{ $qrDataUri }}" alt="Pass QR Code">
            </div>

            <p class="pass-no">{{ $pass->pass_number }}</p>

            @if ($pass->dietary_restriction)
                <div class="diet">{{ $pass->dietary_restriction }}</div>
            @endif
        </div>

        <div class="footer">
            Present this QR code at the conference entry checkpoint. Issued only for confirmed paid registrations.
        </div>
    </div>
</body>
</html>
