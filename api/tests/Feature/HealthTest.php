<?php

test('health check responds', function () {
    $this->get('/up')->assertOk();
});

test('home page responds', function () {
    $this->get('/')->assertOk();
});
