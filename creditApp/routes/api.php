<?php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\AuthController;


Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function(){
    Route::post('/logout',[AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Rutas para admins
    Route::get('/coasters/admin', [UserController::class, 'indexAdminCoaster']);
    Route::post('/store', [UserController::class, 'storeCoaster']);
    Route::post('/updateRankings',[UserController::class, 'updateRankings']);
    Route::post('/update/{id}', [UserController::class, 'updateData']);
    Route::delete('/delete/{id}', [UserController::class,'deleteCoaster']);

    // Rutas para usuarios normales
    Route::get('/coasters/user/getall', [UserController::class, 'getAllCoasters']);
    Route::get('/coasters/user/saveCoaster/{id}', [UserController::class, 'saveUserCoaster']);
    Route::get('/coasters/user', [UserController::class, 'indexUserCoaster']);

});