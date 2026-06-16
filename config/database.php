<?php



     $host='localhost'; 
     $dbname='pharmacie';
     $user='root'; 
     $pass='';
     
     $dsn = "mysql:host=$host;dbname=$dbname";
     $option = [
     PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
     PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
     PDO::ATTR_EMULATE_PREPARES => false,
     ];
     
     try {
         $conn = new PDO($dsn, $user, $pass, $option);
     } catch (\PDOException $e){
     throw new \PDOException($e->getMessage(), (int)$e->getCode());
     }
    ?>

