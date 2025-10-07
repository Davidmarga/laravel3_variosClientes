<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Coaster extends Model
{
     use HasFactory;

         protected $fillable = [
        'nombre',
        'intensidad',
        'diversion',
        'ranking',
        'parque',
        'pais',
        'fabricante',
        'modelo',
        'tipoCredit',
        'imagen',
    ];


        public function users(){
        return $this->belongsToMany(User::class);
    }
}
