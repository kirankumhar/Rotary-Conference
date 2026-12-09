<?php

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class LoginOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public readonly string $otp) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Cloud 9 · Rotary Conference — Your Login OTP',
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
                'title' => 'Cloud 9 · Login OTP',
                'badge' => 'Delegate Login',
                'heading' => 'Your Login Verification Code',
                'intro' => 'Use the 6-digit OTP below to sign in to your Cloud 9 · Rotary Conference account. This code expires in 10 minutes.',
            ],
        );
    }
}
