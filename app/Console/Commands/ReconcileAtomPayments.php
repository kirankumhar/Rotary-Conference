<?php

namespace App\Console\Commands;

use App\Models\Payment;
use App\Services\NttAtomService;
use Illuminate\Console\Command;
use Throwable;

class ReconcileAtomPayments extends Command
{
    /**
     * The name and signature of the console command.
     */
    protected $signature = 'payments:reconcile-atom
                            {--minutes=5 : Minimum age in minutes before checking a pending payment}
                            {--hours=48 : Maximum age in hours to look back}';

    /**
     * The console command description.
     */
    protected $description = 'Verify stuck pending NTT ATOM payments via the Transaction Status API.';

    public function handle(NttAtomService $atomService): int
    {
        $minMinutes = max(1, (int) $this->option('minutes'));
        $maxHours = max(1, (int) $this->option('hours'));

        $payments = Payment::with('registration')
            ->whereIn('status', ['pending', 'initiated'])
            ->whereNotNull('merchant_txn_id')
            ->where('created_at', '<=', now()->subMinutes($minMinutes))
            ->where('created_at', '>=', now()->subHours($maxHours))
            ->orderBy('id')
            ->get();

        if ($payments->isEmpty()) {
            $this->info('No pending NTT ATOM payments to reconcile.');

            return self::SUCCESS;
        }

        $paidCount = 0;
        $failedCount = 0;
        $unchangedCount = 0;

        foreach ($payments as $payment) {
            try {
                $result = $atomService->verifyTransactionStatus($payment);

                if ($result['status'] === 'success' && $result['changed']) {
                    $paidCount++;
                    $this->info("Payment #{$payment->id} ({$payment->merchant_txn_id}) => PAID");
                } elseif (in_array($result['status'], ['failed', 'cancelled'], true) && $result['changed']) {
                    $failedCount++;
                    $this->line("Payment #{$payment->id} ({$payment->merchant_txn_id}) => {$result['status']}");
                } else {
                    $unchangedCount++;
                    $this->line("Payment #{$payment->id} ({$payment->merchant_txn_id}) => unchanged ({$result['code']})");
                }
            } catch (Throwable $e) {
                $unchangedCount++;
                $this->warn("Payment #{$payment->id} error: {$e->getMessage()}");
            }
        }

        $this->info("Done. Checked: {$payments->count()} | Paid: {$paidCount} | Failed/Cancelled: {$failedCount} | Unchanged: {$unchangedCount}");

        return self::SUCCESS;
    }
}
