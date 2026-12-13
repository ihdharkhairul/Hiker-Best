<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Equipment;

class EquipmentController extends Controller
{
    /** Peralatan dikelompokkan per kategori. */
    public function __invoke()
    {
        return Equipment::orderBy('category')->orderBy('name')->get()->groupBy('category');
    }
}