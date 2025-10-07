<?php

namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class AuthController extends Controller
{
    //Login
    public function login(Request $request){
        $credentials = $request->validate([
            'email'=>['required','email'],
            'password'=>['required'],
        ]);
        if(!Auth::attempt($credentials)){
            return response()->json(['message'=>'Credenciales incorrectas'],401);
        }
        $user=$request->user();
        $token=$user->createToken('api-token')->plainTextToken;
        return response()->json([
            'user'=>$user,
            'token'=>$token,
        ]);
    }
    //Logout
    public function logout(Request $request){
        $request->user()->tokens()->delete();
        return response()->json(['message'=>'Logged out']);
    }
    //obtener un usuario autenticado
    public function me(Request $request){
        return response()->json($request->user());
    }
}
