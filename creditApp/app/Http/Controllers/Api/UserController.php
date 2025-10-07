<?php

namespace App\Http\Controllers\Api;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\Coaster;

class UserController extends Controller
{
   
    public function indexAdminCoaster(Request $request)
    {
        $user=$request->user();
        if (!$user->is_admin){
            return response()->json(['message'=>'solo accesible para admins'],403);
        }
        $tipo=$request->query('tipoCredit');

        $query=Coaster::query();

        if($tipo){
            $query->where('tipoCredit',$tipo);
        }

        $coasters=$query->get();
        return response()->json($coasters);
    }

    public function indexUserCoaster(Request $request){
        $user=$request->user();
        if ($user->is_admin){
            return response()->json(['message'=>'solo accesible para usuarios'],403);
        }

        $tipo=$request->query('tipoCredit');

        $coastersQuery = $user->coasters();

        if($tipo){
        $coastersQuery->where('tipoCredit',$tipo);
        }

        $coasters=$coastersQuery->get();
        return response()->json($coasters);
    }

    /**
     * Show the form for creating a new resource.
     */
    public function storeCoaster(Request $request)
    {
        $user = $request->user();//devuelve el usuario autenticado con el token o en la sesion actual

        if (!$user->is_admin){
        return response()->json(['message' => 'Acceso denegado'], 403);
        }

            $validated=$request->validate([
            'nombre'=> 'required|string|max:255',
            'intensidad'=> 'required|integer',
            'diversion'=> 'required|integer',
            'ranking'=> 'required|integer',
            'parque'=> 'required|string|max:255',
            'pais'=> 'required|string|max:255',
            'fabricante'=> 'required|string|max:255',
            'modelo'=> 'required|string|max:255',
            'tipoCredit'=> 'required|string|max:255',
            'imagen'=> 'required|string|max:255',
        ]);

        $newCoaster = Coaster::create([
            'nombre'=> $validated['nombre'],
            'intensidad'=> $validated['intensidad'],
            'diversion'=> $validated['diversion'],
            'ranking'=> $validated['ranking'],
            'parque'=> $validated['parque'],
            'pais'=> $validated['pais'],
            'fabricante'=> $validated['fabricante'],
            'modelo'=> $validated['modelo'],
            'tipoCredit'=> $validated['tipoCredit'],
            'imagen'=> $validated['imagen'],
        ]);

        return response()->json($newCoaster,201);
    }

    public function updateRankings(Request $request)
    {
        $data = $request->validate([
            'rankings' => 'required|array',
            'rankings.*.id' =>'required|exists:coasters,id',
            'rankings.*.ranking' => 'required|integer|min:1',
        ]);

        foreach ($data['rankings'] as $item){
            Coaster::where('id', $item['id'])->update([
                'ranking' => $item['ranking']
            ]);
        }

        return response()->json([
            'message' => 'Rankings actualizados correctamente'
        ], 200);
    }

    public function updateData(request $request, $id)
    {
        $request->validate([
            'intensidad'=>'required|numeric|min:0',
            'diversion'=> 'required|numeric|min:0',
        ]);
    $coaster = Coaster::find($id);

    if(!$coaster){
        return response()->json(['message'=>'Coaster no encontrada'],404);
    }

    $coaster->intensidad = $request->intensidad;
    $coaster->diversion = $request->diversion;
    $coaster->save();

    return response()->json([
        'message' =>'coaster actualizada correctamente',
        'coaster' => $coaster
    ]);
    }

    public function deleteCoaster($id)
    {
        $coaster = Coaster::find($id);

        if(!$coaster){
            return response()->json(['message'=>'Coaster no encontrada'],404);
        }
        $coaster->delete();
        return response()->json(['message' => 'Coaster eliminada correctamente'], 200);
    }

    public function getAllCoasters(){

        $coasters=Coaster::select('id','nombre')->get();
        return response()->json($coasters);

    }

    public function saveUserCoaster(Request $request, $id){

        $user = $request->user(); //El user viene del token

        $coaster = Coaster::find($id);

        if (!$coaster){
            return response()->json([
                'message' => 'La coaster no existe'
            ],404);
        }

        $yaGuardada = $user->coasters()->where('coaster_id', $id)->exists();

        if($yaGuardada){
            return response()->json([
                'message' => 'Esta coaster ya esta guardada'
            ],200);
        }

        $user->coasters()->attach($coaster->id);

        return response()->json([
            'message' => 'Coaster guardada correctamente',
            'coaster' => $coaster
        ],201);
    }
}
