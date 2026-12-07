
export class CrearBitacoraPersonalDto {
  id_rol: number;
  d_voluntario: number;
  hora_ingreso_personal?: string; // Formato ISO: "2026-08-29T15:30:00.000Z"
  hora_salida_personal?: string;
  id_modificacion?: number;
  //estado?: string; // Por defecto es "A" en Prisma, pero se puede enviar
}

// 2. DTO para crear Bitácora de Emergencia
export class CrearBitacoraEmergenciaDto {
 
  id_rol: number;
  d_voluntario: number;
 d_emergencia: number;
 hora_ingreso_emergencia?: string;
 hora_salida_emergencia?: string;
  id_modificacion?: number;
  fecha:string;
}

// 3. DTO para crear Bitácora de Vehículo
export class CrearBitacoraVehiculoDto {
  //id_rol: number;
  d_vehiculo: number;
  hora_ingreso_vehiculo?: string;
    hora_salida_vehiculo?: string;
    id_modificacion?: number;

}
