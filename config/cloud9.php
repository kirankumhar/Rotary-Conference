<?php

return [
    'max_rooms' => 5,
    'free_child_max_age_exclusive' => 5,

    'phases' => [
        [
            'key' => 'goa_launch',
            'label' => 'Goa Launch Offer',
            'subtitle' => '8–10 Jan 2027 (with Gift)',
        ],
        [
            'key' => 'early_bird',
            'label' => 'Early Bird',
            'subtitle' => '11 Jan – 30 Apr 2027',
        ],
        [
            'key' => 'regular',
            'label' => 'Regular',
            'subtitle' => '1 May – 31 Jul 2027',
        ],
        [
            'key' => 'last_call',
            'label' => 'Last Call',
            'subtitle' => 'from 1 Aug 2027',
        ],
    ],

    'registration_types' => [
        [
            'key' => 'rotarian',
            'label' => 'Rotarian',
            'prices' => [
                'goa_launch' => 12000,
                'early_bird' => 13000,
                'regular' => 15000,
                'last_call' => 17000,
            ],
        ],
        [
            'key' => 'rotarian_spouse',
            'label' => 'Rotarian + Spouse',
            'prices' => [
                'goa_launch' => 19500,
                'early_bird' => 21000,
                'regular' => 26000,
                'last_call' => 31000,
            ],
        ],
        [
            'key' => 'child_5_12',
            'label' => 'Child of Rotarian (5 to 12)',
            'prices' => [
                'goa_launch' => 9000,
                'early_bird' => 10000,
                'regular' => 12000,
                'last_call' => 14000,
            ],
        ],
        [
            'key' => 'child_up_to_5',
            'label' => 'Child of Rotarian (up to 5)',
            'prices' => [
                'goa_launch' => 0,
                'early_bird' => 0,
                'regular' => 0,
                'last_call' => 0,
            ],
        ],
        [
            'key' => 'rotaractor',
            'label' => 'Rotaractor',
            'prices' => [
                'goa_launch' => 10000,
                'early_bird' => 11000,
                'regular' => 13000,
                'last_call' => 15000,
            ],
        ],
        [
            'key' => 'non_rotarian_guest',
            'label' => 'Non-Rotarian Guest',
            'prices' => [
                'goa_launch' => 14500,
                'early_bird' => 15500,
                'regular' => 17500,
                'last_call' => 19500,
            ],
        ],
    ],

    'hotels' => [
        [
            'key' => 'royal_orchid',
            'name' => 'Hotel Royal Orchid, Durgapura',
            'distance' => '8 km',
            'per_night_label' => 'Rs 9,500 + 18% GST',
            'total_per_room' => 22420,
        ],
        [
            'key' => 'leisure_inn',
            'name' => 'Hotel Leisure Inn, Grand Chanakya, MI Road',
            'distance' => '1.2 km',
            'per_night_label' => 'Rs 6,500 + 5% GST',
            'total_per_room' => 13650,
        ],
        [
            'key' => 'lords_plaza',
            'name' => 'Hotel Lords Plaza',
            'distance' => '1.3 km',
            'per_night_label' => 'Rs 6,000 + 5% GST',
            'total_per_room' => 12600,
        ],
        [
            'key' => 'polo_inn',
            'name' => 'Hotel Polo Inn & Suite',
            'distance' => '0.9 km',
            'per_night_label' => 'Rs 5,000 + 5% GST',
            'total_per_room' => 10500,
        ],
    ],
];
