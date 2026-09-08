export class ListarBitacoraPersonalDto{
    id_voluntario:number;
}
export class ListarBitacoraEmergenciaDto{
    //id_emergencia:number;
    id_voluntario:number;
}
export class ListarBitacoraVehiculoDto{
    id_vehiculo:number;
}
export class ListarEmergenciasDisponiblesDto {

  fecha_consulta?: string; // Opcional. Formato: "2026-08-29"
}