<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('coasters', function (Blueprint $table) {
            $table->id();
            $table->timestamps();
            $table->string('nombre');
            $table->integer('intensidad');
            $table->integer('diversion');
            $table->integer('ranking');
            $table->string('parque');
            $table->string('pais');
            $table->string('fabricante');
            $table->string('modelo');
            $table->string('tipoCredit');
            $table->string('imagen');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('coasters');
    }
};
