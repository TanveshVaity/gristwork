<?php

return [

    /*
     * Usernames become top-level URLs, so they must not shadow routes.
     * Lowercase only. A reserved name gets a numeric suffix at signup.
     */
    'reserved' => [
        'about', 'admin', 'api', 'auth', 'dashboard', 'forgot-password', 'help', 'login', 'logout', 'me',
        'privacy', 'register', 'root', 'sanctum', 'settings', 'signup', 'support', 'terms',
        'user', 'users', 'www',
    ],

];
