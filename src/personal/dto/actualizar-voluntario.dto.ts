export class ActualizaVoluntarioDto {
  datos: {
    nombre: string;
    apellido_paterno: string;
    apellido_materno: string;
    ci: string;
    telefono: string;
    telefono_emergencia: string;
    fecha_nacimiento: string | Date;
    sexo: string;
    direccion: string;
    correo_personal: string;
    estado: 'A' | 'B' | 'I'| 'otro'; // Ejemplo de unión de tipos
    
    anio_ascenso:string;
  anio_aspirantado:string;
  idiomas:string;
  profesion:string;
  
    observaciones: string;
    id_modificacion?:number;
  };
  idUsuario: number;
  id_modificacion?: number;
}