<?php

function conexion () {
$database = 'creditapp';
$host = 'localhost';
$user = 'root';
$password = '';

$conexion = mysqli_connect ($host, $user, $password, $database);
if(!$conexion)
    die ('error de conexion con la base de datos' . mysqli_connect_error());
return $conexion;
}

function modelGet($tipo){
    $conexion = conexion ();
    $tipo = mysqli_real_escape_string($conexion,$tipo);
    $consulta = "SELECT * FROM coasters WHERE tipoCredit = '$tipo' ";
    $result = mysqli_query($conexion,$consulta);
    $coasters = [];
    if (mysqli_num_rows ($result)>0 ){ 
        while($row = mysqli_fetch_assoc($result)){
            $coasters[] = $row;
        }
        mysqli_close($conexion);
        return $coasters;
    }
    else {
        mysqli_close($conexion);
        return[];
    }
}