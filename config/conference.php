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
];
