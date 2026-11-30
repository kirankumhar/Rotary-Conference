<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RegistrationOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public readonly string $otp) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Rotary Conference — Your Email Verification OTP',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            htmlString: <<<HTML
            <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px;">
                <h2 style="margin: 0 0 12px; color: #111827;">Rotary Conference Verification</h2>
                <p style="margin: 0 0 16px; color: #4b5563; font-size: 14px;">
                    Use the following 6-digit OTP to verify your email address for registration. This code expires in 10 minutes.
                </p>
                <div style="font-size: 28px; font-weight: bold; letter-spacing: 6px; color: #0b0a09; background: #f7efe8; padding: 14px 20px; border-radius: 8px; text-align: center;">
                    {$this->otp}
                </div>
                <p style="margin: 16px 0 0; color: #6b7280; font-size: 12px;">
                    If you did not request this code, you can safely ignore this email.
                </p>
            </div>
            HTML,
        );
    }
}
