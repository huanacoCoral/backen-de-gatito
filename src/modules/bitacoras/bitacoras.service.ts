import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ListarBitacoraEmergenciaDto, ListarBitacoraPersonalDto, ListarBitacoraVehiculoDto, ListarEmergenciasDisponiblesDto } from './dto/listar-bitacora.dto';
import { CrearBitacoraEmergenciaDto, CrearBitacoraPersonalDto, CrearBitacoraVehiculoDto } from './dto/crear-bitacora.dto';
import { EditarBitacoraEmergenciaDto, EditarBitacoraPersonalDto, EditarBitacoraVehiculoDto, FinalizarBitacoraPersonalDto } from './dto/editar-bitacora.dto';
import { EliminarBitacoraEmergenciaDto, EliminarBitacoraPersonalDto, EliminarBitacoraVehiculoDto } from './dto/eliminar-bitacora.dto';


@Injectable()
export class BitacorasService {
  constructor(private prisma: PrismaService,
  ) { }
  // Consulta todas las bitácoras personales incluyendo los datos del voluntario
  async obtenerBitacorasPersonales(data: ListarBitacoraPersonalDto) {
    // 1. Buscamos los registros en la base de datos
    const bitacoras = await this.prisma.bitacoraPersonal.findMany({
      where: {
        d_voluntario: data.id_voluntario,
      },
      include: {
        voluntario: true,
      },
    });

    // 2. Mapeamos los resultados para transformar y añadir el cálculo de horas
    return bitacoras.map((bitacora) => {
      let horasEstadia: number | null = null;

      // Solo calculamos si tiene ambas marcas (ingreso y salida)
      if (bitacora.hora_ingreso_personal && bitacora.hora_salida_personal) {
        const ingreso = new Date(bitacora.hora_ingreso_personal).getTime();
        const salida = new Date(bitacora.hora_salida_personal).getTime();

        // Diferencia en milisegundos convertida a horas (con 2 decimales)
        const diferenciaMilisegundos = salida - ingreso;
        horasEstadia = Number((diferenciaMilisegundos / (1000 * 60 * 60)).toFixed(2));
      }

      // Retornamos exactamente la estructura que necesitas
      return {
        id_bitacora: bitacora.id_bitacora_personal,
        id_voluntario: bitacora.d_voluntario,
        nombre_voluntario: `${bitacora.voluntario.nombre} ${bitacora.voluntario.apellido_paterno}`,
        hora_ingreso_personal: bitacora.hora_ingreso_personal,
        hora_salida_personal: bitacora.hora_salida_personal,
        horas_totales: horasEstadia, // Ej: 2 o 2.5 si fueron dos horas y media
      };
    });
  }

  async obtenerBitacorasEmergencia(data: ListarBitacoraEmergenciaDto) {
    if (!data?.d_voluntario) {
        return []; 
      }
    const bitacoras = await this.prisma.bitacoraEmergencia.findMany({
      where: {
        d_voluntario: data.d_voluntario,
      },

      include: {
        voluntario: true,
        emergencia: {
          include: {
            tiposEmergencia: {
              include: {
                tipoEmergencia: true,
              },
            },
          },
        },
      },
    });
    console.log("----gola --", bitacoras);

    return bitacoras.map((bitacora) => {
      let horasEstadia: number | null = null
      if (bitacora.hora_ingreso_emergencia && bitacora.hora_salida_emergencia) {
        const ingreso = new Date(bitacora.hora_ingreso_emergencia).getTime();
        const salida = new Date(bitacora.hora_salida_emergencia).getTime();
        horasEstadia = Number(((salida - ingreso) /(1000 * 60 * 60)).toFixed(2));
      }


      return {
        id_voluntario: bitacora.d_voluntario,
        id_emergencia: bitacora.d_emergencia,
        nombre_voluntario: `${bitacora.voluntario.nombre} ${bitacora.voluntario.apellido_paterno}`,
        // 🚨 NOMBRE DE LA EMERGENCIA
        nombre_emergencia: bitacora.emergencia.tiposEmergencia?.[0]?.tipoEmergencia?.nombre || 'Sin nombre',
        hora_ingreso_emergencia: bitacora.hora_ingreso_emergencia,
        hora_salida_emergencia: bitacora.hora_salida_emergencia,
        horas_totales: horasEstadia,
      };

    });
  }

  // 2. Bitácora de Vehículos
  async obtenerBitacorasVehiculo(data: ListarBitacoraVehiculoDto) {
    const bitacoras = await this.prisma.bitacoraVehiculo.findMany({
      where: {
        d_vehiculo: data.id_vehiculo,
      },
      include: {
        vehiculo: true, // Incluye la relación correcta con la tabla Vehiculo
      },
    });

    return bitacoras.map((bitacora) => {
      let horasEstadia: number | null = null;

      if (bitacora.hora_ingreso_vehiculo && bitacora.hora_salida_vehiculo) {
        const ingreso = new Date(bitacora.hora_ingreso_vehiculo).getTime();
        const salida = new Date(bitacora.hora_salida_vehiculo).getTime();
        horasEstadia = Number(((salida - ingreso) / (1000 * 60 * 60)).toFixed(2));
      }

      return {
        id_vehiculo: bitacora.d_vehiculo,
        // Asumiendo que tu tabla Vehiculo tiene campos como 'placa' o 'modelo'
        vehiculo_placa: bitacora.vehiculo,
        hora_ingreso_vehiculo: bitacora.hora_ingreso_vehiculo,
        hora_salida_vehiculo: bitacora.hora_salida_vehiculo,
        horas_totales: horasEstadia,
      };
    });
  }

  //-----------------------------------------
  //-----------------------------------------
  //-----------------------------------------
  async listarBitacorasPersonal(data: any) {

    // 1. Obtenemos el rango de fecha para "el día de hoy" (de 00:00:00 a 23:59:59)
    const inicioHoy = new Date();
    inicioHoy.setHours(0, 0, 0, 0);

    const finHoy = new Date();
    finHoy.setHours(23, 59, 59, 999);

    // 2. Buscamos si tiene un ingreso activo sin hora de ingreso a la emergencia
    const registroIngreso = await this.prisma.bitacoraPersonal.findFirst({
      where: {
        d_voluntario: data.d_voluntario,
        estado: 'A',
        fecha_creacion: {
          gte: inicioHoy,
          lte: finHoy
        },
        hora_ingreso_personal: null
      }
    });

    // Si encontramos este registro, significa que su estado actual es 'INGRESO'
    if (registroIngreso) {
      return {
        estadoBitacora: 'INGRESO',
        datos: registroIngreso
      };
    }

    // 3. Si no se cumplió lo anterior, buscamos si está en estado de 'SALIDA'
    const registroSalida = await this.prisma.bitacoraPersonal.findFirst({
      where: {
        d_voluntario: data.d_voluntario,
        estado: 'A',
        fecha_creacion: {
          gte: inicioHoy,
          lte: finHoy
        },
        hora_ingreso_personal: { not: null },
        hora_salida_personal: null
      }
    });

    if (registroSalida) {
      return {
        estadoBitacora: 'SALIDA',
        datos: registroSalida
      };
    }

    // 4. Si no tiene nada pendiente hoy
    return {
      estadoBitacora: 'NINGUNO',
      datos: null
    };
  }
  async crearBitacorasPersonal(dto: CrearBitacoraPersonalDto) {

    return this.prisma.bitacoraPersonal.create({
      data: {
        id_rol: dto.id_rol,
        d_voluntario: dto.d_voluntario,
        id_modificacion: dto.id_modificacion,
        // Si viene la fecha en el dto se convierte a Date, si no, se guarda como null
        hora_ingreso_personal: dto.hora_ingreso_personal ? new Date(dto.hora_ingreso_personal) : null,
        hora_salida_personal: null,
      },
    });
  }
  async crearBitacorasFinalizarPersonal(dto: FinalizarBitacoraPersonalDto) {
    const hoyInicio = new Date();
    hoyInicio.setHours(0, 0, 0, 0);
    const bitacoraAbierta = await this.prisma.bitacoraPersonal.findFirst({
      where: {
        d_voluntario: dto.d_voluntario,
        hora_salida_personal: null,
        fecha_creacion: {
          gte: hoyInicio,
        },
        estado: 'A', // Solo registros activos
      },
    });

    if (!bitacoraAbierta) {
      throw new Error('No se encontró un registro de ingreso abierto para este voluntario.');
    }
    console.log("--*--", bitacoraAbierta);

    return this.prisma.bitacoraPersonal.update({
      where: {
        id_bitacora_personal: bitacoraAbierta.id_bitacora_personal,
      },
      data: {
        id_modificacion: dto.id_modificacion,
        hora_salida_personal: dto.hora_salida_personal ? new Date(dto.hora_salida_personal) : undefined,
      },
    });
  }
  async listarEmergenciasDisponibles(data: ListarEmergenciasDisponiblesDto) {
    console.log("----", data);

    console.log("-----entrada --- ", data.fecha_consulta);
    console.log("-----entrada --- ", data.fecha_consulta);

    let inicioDia: Date;
    let finDia: Date;

    if (data.fecha_consulta) {
      // 1. Tomar estrictamente los primeros 10 caracteres: "2026-05-15"
      const soloFecha = data.fecha_consulta.substring(0, 10);
      const [ano, mes, dia] = soloFecha.split('-').map(Number);

      // 2. Construir usando el constructor local (mes va de 0 a 11)
      inicioDia = new Date(ano, mes - 1, dia, 0, 0, 0, 0);
      finDia = new Date(ano, mes - 1, dia, 23, 59, 59, 999);
    } else {
      const ahora = new Date();
      inicioDia = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate(), 0, 0, 0, 0);
      finDia = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate(), 23, 59, 59, 999);
    }

    // REVISIÓN EN CONSOLA: Debes ver en hora local 00:00:00 y 23:59:59
    console.log("Buscar desde local:", inicioDia.toLocaleString());
    console.log("Buscar hasta local:", finDia.toLocaleString());

    // 4. Hacer la consulta en Prisma aplicando el rango
    return this.prisma.emergencia.findMany({
      where: {
        estado: 'A', // Solo emergencias activas/no eliminadas
        fecha: {
          gte: inicioDia, // Mayor o igual que las 00:00:00
          lte: finDia,    // Menor o igual que las 23:59:59
        },
      },
      include: {
        gravedad: true,   // Trae el detalle de la gravedad (Baja, Media, Alta, etc.)
        voluntario: true,
        tiposEmergencia: {
          include: {
            // 2. Traemos los datos reales del Tipo de Emergencia
            tipoEmergencia: true
          }
        }
      },
      orderBy: {
        fecha_creacion: 'desc', // Muestra las más recientes primero
      },
    });
  }
  // 2. Crear Bitácora de Emergencia
  async crearBitacorasEmergencia(dto: CrearBitacoraEmergenciaDto) {
    console.log("----smos uno---", dto);
    const hoy = new Date(dto.fecha).toISOString().split('T')[0];
    return this.prisma.bitacoraEmergencia.create({
      data: {
        id_rol: dto.id_rol,
        d_voluntario: dto.d_voluntario,
        d_emergencia: dto.d_emergencia,
        id_modificacion: dto.id_modificacion,
        hora_ingreso_emergencia: new Date(`${hoy}T${dto.hora_ingreso_emergencia}:00Z`),
        hora_salida_emergencia: new Date(`${hoy}T${dto.hora_salida_emergencia}:00Z`),
      },
    });
  }
/*  async listarBitacoraEmergencia(dto: any) {
    const fechaBase = new Date(dto.fecha_consulta);
    // 2. Definimos el inicio del día local (00:00:00)
    const fechaInicio = new Date(fechaBase.getFullYear(), fechaBase.getMonth(), fechaBase.getDate(), 0, 0, 0, 0);
    // 3. Definimos el fin del día local (23:59:59)
    const fechaFin = new Date(fechaBase.getFullYear(), fechaBase.getMonth(), fechaBase.getDate(), 23, 59, 59, 999);

    console.log("Buscar desde:", fechaInicio.toISOString()); // Verás el equivalente UTC correcto
    console.log("Buscar hasta:", fechaFin.toISOString());


    return this.prisma.bitacoraEmergencia.findMany({
      where: {
        estado: 'A',
        fecha_creacion: {
          gte: fechaInicio,
          lte: fechaFin,
        },
      },
      include: {
        voluntario: true,
        emergencia: {
          include: {
            // Entramos a la relación intermedia (Emer_tiene_TipoEmer)
            tiposEmergencia: {
              include: {
                // Traemos los datos finales del Tipo de Emergencia
                tipoEmergencia: true,
              },
            },
          },
        },
      },
      orderBy: {
        fecha_creacion: 'desc', // Ordena por fecha de creación: de la más nueva a la más antigua
      },
    });
  }*/
  async listarBitacoraEmergencia(dto: any) {
  // 1. De "2026-09-05T04:00:00.000Z" extraemos solo "2026-09-05"
  const soloFecha = new Date(dto.fecha_consulta).toISOString().split('T')[0];

  // 2. Comparamos directamente en PostgreSQL convirtiendo a hora de Bolivia (-04)
  // Esto toma "2026-09-05 12:00:00-04", le saca solo el día "2026-09-05" y lo compara con soloFecha
  const registros = await this.prisma.$queryRaw<any[]>`
    select * from public."BitacoraEmergencia"
    WHERE estado = 'A'
      AND TO_CHAR(hora_ingreso_emergencia AT TIME ZONE 'America/La_Paz', 'YYYY-MM-DD') = ${soloFecha}
  `;

  // Si quieres traerlo con todos tus include de Prisma usando los IDs encontrados:
  // (Cambia "id" si tu llave primaria se llama distinto, ej: id_bitacora_emergencia)
  const ids = registros.map((r) => r.id ?? r.id_bitacora_emergencia);

  if (ids.length === 0) return [];

  return this.prisma.bitacoraEmergencia.findMany({
    where: {
      // Cambia "id" aquí también si tu llave primaria tiene otro nombre
      id_bitacora_emergencia: { in: ids },
    },
    include: {
      voluntario: true,
      emergencia: {
        include: {
          tiposEmergencia: {
            include: {
              tipoEmergencia: true,
            },
          },
        },
      },
    },
    orderBy: {
      fecha_creacion: 'desc',
    },
  });
}
  
    // 3. Crear Bitácora de Vehículo
  async crearBitacorasVehiculo(dto: CrearBitacoraVehiculoDto) {
    const ahora = new Date();
    const anio = ahora.getFullYear();
    const mes = String(ahora.getMonth() + 1).padStart(2, '0');
    const dia = String(ahora.getDate()).padStart(2, '0');
    const hoy = `${anio}-${mes}-${dia}`;
    //const hoy = new Date().toISOString().split('T')[0]; 
    const horaIngreso = new Date(`${hoy}T${dto.hora_ingreso_vehiculo}:00`);
    const horaSalida = dto.hora_salida_vehiculo
      ? new Date(`${hoy}T${dto.hora_salida_vehiculo}:00`)
      : null; // Por si la hora de salida es opcional al crear

    return this.prisma.bitacoraVehiculo.create({
      data: {
        // id_rol: dto.id_rol,
        d_vehiculo: dto.d_vehiculo,
        id_modificacion: dto.id_modificacion,
        hora_ingreso_vehiculo: horaIngreso,
        hora_salida_vehiculo: horaSalida,
      },
    });
  }


  //------------------------
  //------------------------
  //------------------------
  async editarBitacorasPersonal(dto: EditarBitacoraPersonalDto) {
    return this.prisma.bitacoraPersonal.update({
      where: {
        id_bitacora_personal: dto.id_bitacora_personal,
      },
      data: {
        id_rol: dto.id_rol,
        d_voluntario: dto.d_voluntario,
        id_modificacion: dto.id_modificacion,
        hora_ingreso_personal: dto.hora_ingreso_personal ? new Date(dto.hora_ingreso_personal) : undefined,
        hora_salida_personal: dto.hora_salida_personal ? new Date(dto.hora_salida_personal) : undefined,
      },
    });
  }

  async editarBitacorasEmergencia(dto: EditarBitacoraEmergenciaDto) {
    return this.prisma.bitacoraEmergencia.update({
      where: { id_bitacora_emergencia: dto.id_bitacora_emergencia },
      data: {
        id_rol: dto.id_rol,
        d_voluntario: dto.d_voluntario,
        d_emergencia: dto.d_emergencia,
        id_modificacion: dto.id_modificacion,
        hora_ingreso_emergencia: dto.hora_ingreso_emergencia ? new Date(dto.hora_ingreso_emergencia) : undefined,
        hora_salida_emergencia: dto.hora_salida_emergencia ? new Date(dto.hora_salida_emergencia) : undefined,
      },
    });
  }

  async editarBitacorasVehiculo(dto: EditarBitacoraVehiculoDto) {
    return this.prisma.bitacoraVehiculo.update({
      where: { id_bitacora_vehiculo: dto.id_bitacora_vehiculo },
      data: {
        //id_rol: dto.id_rol,
        d_vehiculo: dto.d_vehiculo,
        id_modificacion: dto.id_modificacion,
        hora_ingreso_vehiculo: dto.hora_ingreso_vehiculo ? new Date(dto.hora_ingreso_vehiculo) : undefined,
        hora_salida_vehiculo: dto.hora_salida_vehiculo ? new Date(dto.hora_salida_vehiculo) : undefined,
      },
    });
  }

  // ==========================================
  // METODOS DE BORRADO LÓGICO (ELIMINAR)
  // ==========================================

  async eliminarBitacorasPersonal(dto: EliminarBitacoraPersonalDto) {
    return this.prisma.bitacoraPersonal.update({
      where: { id_bitacora_personal: dto.id_bitacora_personal },
      data: {
        estado: 'B', // Inactivo
        id_modificacion: dto.id_modificacion,
      },
    });
  }

  async eliminarBitacorasEmergencia(dto: EliminarBitacoraEmergenciaDto) {
    return this.prisma.bitacoraEmergencia.update({
      where: { id_bitacora_emergencia: dto.id_bitacora_emergencia },
      data: {
        estado: 'B', // Inactivo
        id_modificacion: dto.id_modificacion,
      },
    });
  }

  async eliminarBitacorasVehiculo(dto: EliminarBitacoraVehiculoDto) {
    return this.prisma.bitacoraVehiculo.update({
      where: { id_bitacora_vehiculo: dto.id_bitacora_vehiculo },
      data: {
        estado: 'B', // Inactivo
        id_modificacion: dto.id_modificacion,
      },
    });
  }

  async postlistarBVehiculo(dto: any) {
    // 1. Obtener los valores numéricos exactos de la fecha recibida
    const fechaOriginal = new Date(dto.fecha_creacion);
    const anio = fechaOriginal.getFullYear();
    const mes = fechaOriginal.getMonth(); // E.g., 7 para agosto
    const dia = fechaOriginal.getDate();

    // 2. FORZAR formato UTC para que Prisma envíe los valores crudos exactos a PostgreSQL
    const fechaInicio = new Date(Date.UTC(anio, mes, dia, 0, 0, 0, 0));
    const fechaFin = new Date(Date.UTC(anio, mes, dia, 23, 59, 59, 999));
    return this.prisma.bitacoraVehiculo.findMany({
      where: {
        estado: 'A',
        fecha_creacion: {
          gte: fechaInicio,
          lte: fechaFin,
        },
      },
      include: {
        vehiculo: {
          include: {
            ingreso: true
          },
        }
      },
    });
  }
}
