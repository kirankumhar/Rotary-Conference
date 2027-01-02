<?php

namespace App\Http\Controllers;

use App\Models\Pass;
use App\Services\PassService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Http\Response as HttpResponse;
use Inertia\Inertia;
use Inertia\Response;

class PassController extends Controller
{
    public function __construct(
        private readonly PassService $passService,
    ) {
    }

    /**
     * Display the logged-in delegate's digital conference passes.
     */
    public function index(Request $request): Response
    {
        $registration = $request->user()->registration;
        $isPaid = $registration
            && $registration->payment_status === 'paid'
            && $registration->status !== 'review_required';
        $passes = [];

        if ($isPaid) {
            $issued = $this->passService->issueForRegistration($registration);
            $issued->load('registration.user');

            $passes = $issued->map(fn (Pass $pass) => [
                ...$this->passService->formatPassSummary($pass),
                'pass_token' => $pass->pass_token,
                'qr_data_uri' => $this->passService->qrDataUri($pass->pass_token, 200),
                'pdf_url' => route('passes.pdf', $pass),
            ])->values()->all();
        }

        return Inertia::render('Passes/Index', [
            'eligible' => $isPaid,
            'registrationCode' => $registration?->registration_code,
            'paymentStatus' => $registration?->payment_status ?? 'unpaid',
            'passes' => $passes,
        ]);
    }

    /**
     * Download a printable PDF badge/pass for an owned pass.
     */
    public function pdf(Request $request, Pass $pass): HttpResponse
    {
        $pass->load(['registration.user']);

        if ((int) $pass->registration?->user_id !== (int) $request->user()->id) {
            abort(403, 'You do not have permission to download this pass.');
        }

        if (
            $pass->registration?->payment_status !== 'paid'
            || $pass->registration?->status === 'review_required'
            || $pass->isRevoked()
        ) {
            abort(403, 'This pass is not active for download.');
        }

        $qrDataUri = $this->passService->qrDataUri($pass->pass_token, 240);

        $pdf = Pdf::loadView('pdf.pass', [
            'pass' => $pass,
            'registration' => $pass->registration,
            'qrDataUri' => $qrDataUri,
        ])->setPaper('a5', 'portrait');

        $filename = 'Cloud9-Pass-'.preg_replace('/[^A-Za-z0-9\-]/', '', $pass->pass_number).'.pdf';

        return $pdf->download($filename);
    }
}
