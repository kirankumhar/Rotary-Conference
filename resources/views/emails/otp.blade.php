<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $title ?? 'Cloud 9 · Verification Code' }}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #f3efff; font-family: 'Segoe UI', Arial, Helvetica, sans-serif; color: #251e45;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background: linear-gradient(135deg, #e2e8ff 0%, #f4e8ff 50%, #fde4ee 100%); padding: 32px 16px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 540px; background-color: #ffffff; border-radius: 22px; overflow: hidden; border: 1px solid #e7dffb; box-shadow: 0 18px 45px rgba(109, 40, 217, 0.14);">
                    <!-- Branded Header -->
                    <tr>
                        <td align="center" style="background: linear-gradient(135deg, #2d1b69 0%, #6d28d9 55%, #c026d3 100%); padding: 28px 24px 24px;">
                            @php
                                $logoPath = public_path('images/Cloud 9 Logo.png');
                                $logoSrc = (isset($message) && file_exists($logoPath))
                                    ? $message->embed($logoPath)
                                    : asset('images/Cloud%209%20Logo.png');
                            @endphp
                            <div style="display: inline-block; background-color: #ffffff; border-radius: 16px; padding: 10px 18px; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.18);">
                                <img src="{{ $logoSrc }}" alt="Cloud 9 Logo" style="height: 52px; width: auto; display: block;">
                            </div>
                            <p style="margin: 14px 0 2px; font-size: 11px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: #fde68a;">
                                Rotary District Conference 2028
                            </p>
                            <p style="margin: 0; font-size: 12px; color: rgba(255, 255, 255, 0.85);">
                                7–9 Jan 2028 · Birla Auditorium, Jaipur
                            </p>
                        </td>
                    </tr>

                    <!-- Body -->
                    <tr>
                        <td style="padding: 30px 28px 24px;">
                            <span style="display: inline-block; background-color: #f3e8ff; color: #6d28d9; font-size: 11px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; padding: 5px 12px; border-radius: 999px;">
                                {{ $badge ?? 'One-Time Passcode' }}
                            </span>

                            <h1 style="margin: 14px 0 10px; font-size: 22px; font-weight: 700; color: #251e45; line-height: 1.3;">
                                {{ $heading ?? 'Verify Your Account' }}
                            </h1>

                            <p style="margin: 0 0 22px; font-size: 14px; line-height: 1.6; color: #5b527a;">
                                {{ $intro ?? 'Use the 6-digit verification code below to continue. This code is valid for 10 minutes.' }}
                            </p>

                            <!-- OTP Box -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background: linear-gradient(135deg, #f8f5ff 0%, #fdf2f8 100%); border: 1.5px dashed #c084fc; border-radius: 16px;">
                                <tr>
                                    <td align="center" style="padding: 20px 16px;">
                                        <p style="margin: 0 0 6px; font-size: 11px; font-weight: 700; letter-spacing: 1.4px; text-transform: uppercase; color: #7c3aed;">
                                            Your 6-Digit OTP
                                        </p>
                                        <p style="margin: 0; font-family: 'Courier New', Courier, monospace; font-size: 34px; font-weight: 800; letter-spacing: 10px; color: #2d1b69;">
                                            {{ $otp }}
                                        </p>
                                    </td>
                                </tr>
                            </table>

                            <!-- Expiry & Security Note -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top: 20px; background-color: #faf8ff; border-radius: 12px; border: 1px solid #ede7fb;">
                                <tr>
                                    <td style="padding: 12px 16px; font-size: 12px; line-height: 1.5; color: #6c648f;">
                                        <strong style="color: #4c1d95;">Security note:</strong> Never share this OTP with anyone. If you did not request this code, you can safely ignore this email.
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td align="center" style="background-color: #faf8ff; border-top: 1px solid #ede7fb; padding: 18px 24px;">
                            <p style="margin: 0 0 4px; font-size: 12px; font-weight: 700; color: #4c1d95;">
                                Cloud 9 · Rotary District 3250
                            </p>
                            <p style="margin: 0; font-size: 11px; color: #8c83ad;">
                                Hosted by Rotary Club of Ranchi · www.rotarycloud9.in
                            </p>
                        </td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>
</body>
</html>
