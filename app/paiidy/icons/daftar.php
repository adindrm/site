<?php
header('Content-Type: application/json');
echo json_encode(array_map('basename', glob(__DIR__ . '/*.{svg,SVG}', GLOB_BRACE)));
