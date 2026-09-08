export class FinalizarBitacoraPersonalDto {
  d_voluntario: number;
  hora_salida_personal?: string;
  id_modificacion?: number;
}

export class EditarBitacoraPersonalDto {
  id_bitacora_personal: number; // Obligatorio para saber cuál editar
  id_rol?: number;
  d_voluntario?: number;
  hora_ingreso_personal?: string;
  hora_salida_personal?: string;
  id_modificacion?: number;
}

export class EditarBitacoraEmergenciaDto {
  id_bitacora_emergencia: number;
  id_rol?: number;
  d_voluntario?: number;
  d_emergencia?: number;
  hora_ingreso_emergencia?: string;
  hora_salida_emergencia?: string;
  id_modificacion?: number;
}

export class EditarBitacoraVehiculoDto {
  id_bitacora_vehiculo: number;
  //id_rol?: number;
  d_vehiculo?: number;
  hora_ingreso_vehiculo?: string;
  hora_salida_vehiculo?: string;
  id_modificacion?: number;
}