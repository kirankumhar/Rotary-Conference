<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <title>Registration Confirmation — {{ $registration->registration_code }}</title>
    <style>
        body {
            font-family: DejaVu Sans, Arial, sans-serif;
            font-size: 12px;
            color: #1e293b;
            margin: 0;
            padding: 24px;
        }

        .header {
            background: #2a1650;
            color: #ffffff;
            padding: 20px 24px;
            border-radius: 10px;
            margin-bottom: 18px;
        }

        .header-top {
            width: 100%;
            border-collapse: collapse;
        }

        .header-title {
            font-size: 19px;
            font-weight: bold;
            margin: 0 0 4px;
            color: #ffffff;
        }

        .header-sub {
            font-size: 11px;
            color: #e2e8f0;
            margin: 0;
        }

        .code-box {
            text-align: right;
        }

        .code-label {
            font-size: 10px;
            text-transform: uppercase;
            color: #cbd5e1;
            margin: 0 0 2px;
        }

        .code-val {
            font-size: 16px;
            font-weight: bold;
            color: #ffd86b;
            margin: 0;
        }

        .badge {
            display: inline-block;
            padding: 4px 10px;
            border-radius: 999px;
            font-size: 10px;
            font-weight: bold;
            margin-bottom: 14px;
        }

        .badge-paid {
            background: #dcfce7;
            color: #166534;
        }

        .badge-pending {
            background: #fef3c7;
            color: #92400e;
        }

        .section-title {
            font-size: 12px;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            color: #49328a;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 5px;
            margin: 16px 0 10px;
        }

        table.info-table,
        table.data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
        }

        table.info-table td {
            padding: 5px 8px;
            vertical-align: top;
            border-bottom: 1px solid #f1f5f9;
        }

        table.info-table td.label {
            width: 32%;
            color: #64748b;
            font-weight: bold;
        }

        table.data-table th {
            background: #f8fafc;
            color: #475569;
            font-size: 10px;
            text-transform: uppercase;
            text-align: left;
            padding: 7px 8px;
            border-bottom: 1px solid #cbd5e1;
        }

        table.data-table td {
            padding: 7px 8px;
            border-bottom: 1px solid #e2e8f0;
        }

        .text-right {
            text-align: right;
        }

        .total-box {
            margin-top: 14px;
            padding: 12px 16px;
            background: #f8fafc;
            border: 1px solid #cbd5e1;
            border-radius: 8px;
        }

        .total-row {
            width: 100%;
            border-collapse: collapse;
        }

        .total-row td {
            padding: 3px 0;
        }

        .grand-total {
            font-size: 15px;
            font-weight: bold;
            color: #2a1650;
            border-top: 1px solid #cbd5e1;
            padding-top: 6px !important;
        }

        .footer {
            margin-top: 22px;
            padding-top: 10px;
            border-top: 1px solid #e2e8f0;
            font-size: 10px;
            color: #64748b;
            text-align: center;
        }
    </style>
</head>

<body>
    @php
        $isPaid = $registration->payment_status === 'paid';
        $currency = $registration->currency ?? 'USD';
        $logoDataUri = null;
        $pngLogoPath = public_path('images/Cloud 9 Logo.png');
        if (file_exists($pngLogoPath)) {
            $pngData = @file_get_contents($pngLogoPath);
            if ($pngData !== false) {
                $logoDataUri = 'data:image/png;base64,' . base64_encode($pngData);
            }
        }
    @endphp

    <div class="header">
        <table class="header-top">
            <tr>
                @if ($logoDataUri)
                    <td style="width: 120px; vertical-align: middle; padding-right: 14px;">
                        <div style="display: inline-block; background: #ffffff; border-radius: 8px; padding: 6px 10px;">
                            <img src="{{ $logoDataUri }}" alt="Rotary Logo"
                                style="height: 32px; width: auto; display: block;">
                        </div>
                    </td>
                @endif
                <td style="vertical-align: middle;">
                    <p class="header-title">Rotary Conference 2027</p>
                    <p class="header-sub">Official Delegate Registration Confirmation</p>
                </td>
                <td class="code-box" style="vertical-align: middle;">
                    <p class="code-label">Registration Code</p>
                    <p class="code-val">{{ $registration->registration_code }}</p>
                </td>
            </tr>
        </table>
    </div>

    <span class="badge {{ $isPaid ? 'badge-paid' : 'badge-pending' }}">
        {{ $isPaid ? 'CONFIRMED & PAID' : 'FINAL SUBMITTED — PAYMENT PENDING' }}
    </span>

    <div class="section-title">Delegate Information</div>
    <table class="info-table">
        <tr>
            <td class="label">Full Name</td>
            <td>{{ $registration->user?->name }}</td>
        </tr>
        <tr>
            <td class="label">Badge / Call Name</td>
            <td>{{ $registration->call_name ?: $registration->user?->name }}</td>
        </tr>
        <tr>
            <td class="label">Email Address</td>
            <td>{{ $registration->user?->email }}</td>
        </tr>
        <tr>
            <td class="label">Phone</td>
            <td>{{ $registration->phone ?: 'N/A' }}</td>
        </tr>
        <tr>
            <td class="label">Address</td>
            <td>
                {{ trim(
                    implode(
                        ', ',
                        array_filter([
                            $registration->address_line,
                            $registration->city,
                            $registration->state,
                            $registration->postal_code,
                            $registration->country,
                        ]),
                    ),
                ) ?:
                    'N/A' }}
            </td>
        </tr>
        <tr>
            <td class="label">Classification</td>
            <td>{{ $registration->classification ?: 'N/A' }}</td>
        </tr>
        <tr>
            <td class="label">Dietary Restriction</td>
            <td>{{ $registration->dietary_restriction ?: 'None' }}</td>
        </tr>
        <tr>
            <td class="label">Emergency Contact</td>
            <td>
                {{ $registration->emergency_contact_name ?: 'N/A' }}
                @if ($registration->emergency_contact_phone)
                    ({{ $registration->emergency_contact_phone }})
                @endif
            </td>
        </tr>
    </table>

    @if ($registration->guests->isNotEmpty())
        <div class="section-title">Registered Guests ({{ $registration->guests->count() }})</div>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Guest Name</th>
                    <th>Relationship</th>
                    <th>Dietary</th>
                    <th class="text-right">Fee</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($registration->guests as $guest)
                    <tr>
                        <td>{{ $guest->full_name }}</td>
                        <td>{{ $guest->relationship ?: 'Guest' }}</td>
                        <td>{{ $guest->dietary_restriction ?: 'None' }}</td>
                        <td class="text-right">{{ number_format((float) $guest->fee, 2) }} {{ $currency }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    @if ($registration->sessions->isNotEmpty())
        <div class="section-title">Selected Sessions ({{ $registration->sessions->count() }})</div>
        <table class="data-table">
            <thead>
                <tr>
                    <th>Session Title</th>
                    <th>Date</th>
                    <th class="text-right">Price</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($registration->sessions as $session)
                    <tr>
                        <td>{{ $session->title }}</td>
                        <td>{{ optional($session->starts_at)->format('d M Y') ?? 'TBA' }}</td>
                        <td class="text-right">
                            {{ number_format((float) ($session->pivot->price_at_booking ?? $session->price), 2) }}
                            {{ $currency }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif

    <div class="section-title">Fee &amp; Payment Summary</div>
    <div class="total-box">
        <table class="total-row">
            <tr>
                <td>Delegate Base Fee</td>
                <td class="text-right">{{ number_format((float) $registration->base_fee, 2) }} {{ $currency }}
                </td>
            </tr>
            <tr>
                <td>Guests Total ({{ $registration->guests->count() }})</td>
                <td class="text-right">{{ number_format((float) $registration->guests->sum('fee'), 2) }}
                    {{ $currency }}</td>
            </tr>
            <tr>
                <td>Sessions Total ({{ $registration->sessions->count() }})</td>
                <td class="text-right">
                    {{ number_format((float) $registration->sessions->sum('pivot.price_at_booking'), 2) }}
                    {{ $currency }}</td>
            </tr>
            <tr>
                <td>Payment Option / Status</td>
                <td class="text-right" style="text-transform: uppercase;">
                    {{ str_replace('_', ' ', $registration->payment_option ?? 'N/A') }} ·
                    {{ $registration->payment_status }}
                </td>
            </tr>
            <tr>
                <td class="grand-total">Total Amount</td>
                <td class="grand-total text-right">{{ number_format((float) $registration->total_amount, 2) }}
                    {{ $currency }}</td>
            </tr>
        </table>
    </div>

    <div class="footer">
        Submitted on {{ optional($registration->final_submitted_at ?? now())->format('d M Y, h:i A') }} · Rotary Cloud9
        Delegate Portal
    </div>
</body>

</html>
