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
            subject: 'Cloud 9 · Rotary Conference — Email Verification OTP',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.otp',
            with: [
                'otp' => $this->otp,
                'title' => 'Cloud 9 · Email Verification OTP',
                'badge' => 'Email Verification',
                'heading' => 'Verify Your Email Address',
                'intro' => 'Use the 6-digit OTP below to verify your email address for Cloud 9 · Rotary District Conference 2028 registration. This code expires in 10 minutes.',
            ],
        );
    }
}
