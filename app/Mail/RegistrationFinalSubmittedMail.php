<?php

namespace App\Mail;

use App\Models\Registration;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Attachment;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class RegistrationFinalSubmittedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public readonly Registration $registration) {}

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Rotary Conference — Registration Confirmation ('.$this->registration->registration_code.')',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.registration-final-submitted',
            with: [
                'registration' => $this->registration,
            ],
        );
    }

    /**
     * Attach the generated registration confirmation PDF.
     *
     * @return array<int, Attachment>
     */
    public function attachments(): array
    {
        $code = $this->registration->registration_code ?: 'RC-2027-'.$this->registration->id;

        return [
            Attachment::fromData(
                fn () => Pdf::loadView('pdf.registration-confirmation', [
                    'registration' => $this->registration,
                ])->output(),
                "rotary-registration-{$code}.pdf"
            )->withMime('application/pdf'),
        ];
    }
}
