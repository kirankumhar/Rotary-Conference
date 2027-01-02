<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="utf-8">
    <title>Registration Confirmation</title>
</head>

<body style="font-family: Arial, sans-serif; background: #f8fafc; margin: 0; padding: 24px; color: #1e293b;">
    <div
        style="max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 14px; overflow: hidden;">
        <div style="background: #2a1650; color: #ffffff; padding: 22px 24px;">
            <h2 style="margin: 0 0 4px; font-size: 20px;">Rotary Conference 2027</h2>
            <p style="margin: 0; font-size: 12px; color: #cbd5e1;">Registration Final Submission Confirmation</p>
        </div>

        <div style="padding: 24px;">
            <p style="margin: 0 0 14px; font-size: 14px;">
                Dear <strong>{{ $registration->user?->name }}</strong>,
            </p>
            <p style="margin: 0 0 16px; font-size: 14px; line-height: 1.5; color: #475569;">
                Thank you for completing your final registration submission for Rotary Conference 2027. Your
                registration is now locked and confirmed in our system.
            </p>

            <div
                style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px 16px; margin-bottom: 18px;">
                <p style="margin: 0 0 6px; font-size: 13px;">
                    <strong>Registration Code:</strong> {{ $registration->registration_code }}
                </p>
                <p style="margin: 0 0 6px; font-size: 13px;">
                    <strong>Total Amount:</strong> {{ number_format((float) $registration->total_amount, 2) }}
                    {{ $registration->currency }}
                </p>
                <p style="margin: 0; font-size: 13px;">
                    <strong>Payment Status:</strong> {{ strtoupper($registration->payment_status) }}
                </p>
            </div>

            <p style="margin: 0; font-size: 13px; color: #475569;">
                Please find your official registration confirmation PDF attached to this email.
            </p>
        </div>

        <div style="background: #f1f5f9; padding: 14px 24px; font-size: 11px; color: #64748b; text-align: center;">
            Rotary Cloud9 Delegate Portal · Technology Partner: ComputerEd
        </div>
    </div>
</body>

</html>
