<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'redirect' => env('GOOGLE_REDIRECT_URI'),
        'android_client_id' => env('GOOGLE_ANDROID_CLIENT_ID'),
        'ios_client_id' => env('GOOGLE_IOS_CLIENT_ID'),
    ],

    'ntt_atom' => [
        'mode' => env('NTT_ATOM_MODE', 'uat'),
        'mid' => env('NTT_ATOM_MID', '317159'),
        'password' => env('NTT_ATOM_PASSWORD', ''),
        'product' => env('NTT_ATOM_PRODUCT', 'NSE'),
        'request_key' => env('NTT_ATOM_REQUEST_KEY', 'A4476C2062FFA58980DC8F79EB6A799E'),
        'response_key' => env('NTT_ATOM_RESPONSE_KEY', '75AEF0FA1B94B3C10D4F5B268F757F11'),
        'request_hash_key' => env('NTT_ATOM_REQUEST_HASH_KEY', 'KEY123657234'),
        'response_hash_key' => env('NTT_ATOM_RESPONSE_HASH_KEY', 'KEYRESP123657234'),
        'auth_url' => env('NTT_ATOM_AUTH_URL', 'https://paynetzuat.atomtech.in/ots/aipay/auth'),
        'status_url' => env('NTT_ATOM_STATUS_URL', ''),
        'checkout_js' => env('NTT_ATOM_CHECKOUT_JS', 'https://pgtest.atomtech.in/staticdata/ots/js/atomcheckout.js'),
        'simulator' => (bool) env('NTT_ATOM_TEST_SIMULATOR', false),
        'test_amount' => env('NTT_ATOM_TEST_AMOUNT'),
    ],

];
