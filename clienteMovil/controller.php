<?php

// Permitir CORS si es necesario (para desarrollo local)
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

// Incluimos el modelo
require_once 'model.php';

//si la peticion es get, lanzamos el metodo para traer la info de la bbdd

if ($_SERVER['REQUEST_METHOD']==='GET'){

    $tipo = $_GET['tipoCredit'] ?? null;

    if ($tipo === null){
        echo json_encode(['success' => false, 'message' => 'Falta el parametro tipoCredit']);
        exit;
    }
    
    $coasters = modelGet($tipo); //ya viene una array directamente, porque lo hemos procesado en el modelo, si del modelo hubieramos devuelto result, seria un json que hay que procesar aqui para meter en un array, pero ya lo hemos hecho en el modelo, para que salieran ordenados los resultados
    
    if($coasters&&count($coasters)>0){

        echo json_encode(['success' => true, 'data' => $coasters]);
    }else{
        echo json_encode(['success' => false, 'message' =>'datos no encontrados']);
    }
    exit;
}