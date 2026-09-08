
// --- DTOs PARA ELIMINAR ---
export class EliminarBitacoraPersonalDto {
  id_bitacora_personal: number;
  id_modificacion?: number; // Para registrar quién lo dio de baja
}

export class EliminarBitacoraEmergenciaDto {
  id_bitacora_emergencia: number;
  id_modificacion?: number;
}

export class EliminarBitacoraVehiculoDto {
  id_bitacora_vehiculo: number;
  id_modificacion?: number;
}