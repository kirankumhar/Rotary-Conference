<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Delegate ID Card Feature Flag
    |--------------------------------------------------------------------------
    | Set CONFERENCE_ID_CARD_ENABLED=true in .env when ready to activate
    | the Delegate ID Card before the conference starts.
    */
    'id_card_enabled' => (bool) env('CONFERENCE_ID_CARD_ENABLED', false),

    /*
    |--------------------------------------------------------------------------
    | Password Expiry Reminder (Days)
    |--------------------------------------------------------------------------
    | Users whose password has not been changed in this many days will see a
    | reminder and be redirected to the password change page.
    */
    'password_expiry_days' => (int) env('PASSWORD_EXPIRY_DAYS', 90),
];
