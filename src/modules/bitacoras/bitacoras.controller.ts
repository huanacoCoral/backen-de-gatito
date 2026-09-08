import { Body, Controller, Get, Post } from '@nestjs/common';

import { BitacorasService } from './bitacoras.service';
import { ListarBitacoraEmergenciaDto, ListarBitacoraPersonalDto, ListarBitacoraVehiculoDto } from './dto/listar-bitacora.dto';
import { CrearBitacoraEmergenciaDto, CrearBitacoraPersonalDto, CrearBitacoraVehiculoDto } from './dto/crear-bitacora.dto';
import { EditarBitacoraEmergenciaDto, EditarBitacoraPersonalDto, EditarBitacoraVehiculoDto, FinalizarBitacoraPersonalDto } from './dto/editar-bitacora.dto';
import { EliminarBitacoraEmergenciaDto, EliminarBitacoraPersonalDto, EliminarBitacoraVehiculoDto } from './dto/eliminar-bitacora.dto';
@Controller('bitacoras')
export class BitacorasController {
     constructor(private readonly bitacorasService: BitacorasService
     ) {}

  @Post('personales') // URL: http://localhost:3000/bitacoras/personales
  async PostPersonales(@Body() dto: ListarBitacoraPersonalDto) {
    
    return this.bitacorasService.obtenerBitacorasPersonales(dto);
  }

  @Post('emergencias') // URL: http://localhost:3000/bitacoras/emergencias
  async PostEmergencias(@Body() dto:ListarBitacoraEmergenciaDto) {
    return this.bitacorasService.obtenerBitacorasEmergencia(dto);
  }
  
  //---personal
   @Post('listarBitacorasPersonal') 
  async posBPersonal(@Body() dto:any) {
    return this.bitacorasService.listarBitacorasPersonal(dto);
  }
  @Post('personalCrear') 
  async postPersonal(@Body() dto:CrearBitacoraPersonalDto) {
    return this.bitacorasService.crearBitacorasPersonal(dto);
  }
    @Post('personalFinalizar') 
  async postFPersonal(@Body() dto:FinalizarBitacoraPersonalDto) {
    return this.bitacorasService.crearBitacorasFinalizarPersonal(dto);
  }
  //personal
  //--------------emergencia
  @Post('emergenciasCrear') 
  async postEmergencias(@Body() dto:CrearBitacoraEmergenciaDto) {
    return this.bitacorasService.crearBitacorasEmergencia(dto);
  }
   @Post('listarBitacorasEmergencia') 
  async listBEmergencia(@Body() dto:any) {
    console.log("informacion sss",dto);
    
    return this.bitacorasService.listarEmergenciasDisponibles(dto);
  }
    @Post('emergenciaFinalizar') 
  async postFemergencia(@Body() dto:CrearBitacoraPersonalDto) {
    return this.bitacorasService.crearBitacorasPersonal(dto);
  }
  //--
  @Post('listarBitacoraEmergencia') 
  async listarBitacoraEmergencia(@Body() dto:any) {
    console.log("----1",dto);
    
    return this.bitacorasService.listarBitacoraEmergencia(dto);
  }
  //-----
 

  /*  @Post('vehiculoFinalizar') 
  async postFvehiculo(@Body() dto:CrearBitacoraPersonalDto) {
    return this.bitacorasService.crearBitacorasPersonal(dto);
  }*/

   @Post('personalEditar') 
  async postPersonalEdt(@Body() dto:EditarBitacoraPersonalDto) {
    return this.bitacorasService.editarBitacorasPersonal(dto);
  }
   @Post('emergenciaEditar') 
  async postEmergenciaEdt(@Body() dto:EditarBitacoraEmergenciaDto) {
    return this.bitacorasService.editarBitacorasEmergencia(dto);
  }
  
  @Post('personalEliminar') 
  async postPersonalEliminar(@Body() dto: EliminarBitacoraPersonalDto) {
    return this.bitacorasService.eliminarBitacorasPersonal(dto);
  }
   @Post('emergenciaEliminar') 
  async postEmergenciaEliminar(@Body() dto:EliminarBitacoraEmergenciaDto) {
    return this.bitacorasService.eliminarBitacorasEmergencia(dto);
  }
   
  ////------------vehiculo 
  @Post('vehiculo') 
  async PostVehiculo(@Body() dto:ListarBitacoraVehiculoDto) {
    return this.bitacorasService.obtenerBitacorasVehiculo(dto);
  }
   @Post('vehiculoCrear') 
  async postVehiculo(@Body() dto:CrearBitacoraVehiculoDto) {
    return this.bitacorasService.crearBitacorasVehiculo(dto);
  }
   @Post('vehiculoEditar') 
  async postVehiculoEdt(@Body() dto:EditarBitacoraVehiculoDto) {
    return this.bitacorasService.editarBitacorasVehiculo(dto);
  }
  @Post('vehiculoEliminar') 
  async postVehiculoEliminar(@Body() dto:EliminarBitacoraVehiculoDto) {
    return this.bitacorasService.eliminarBitacorasVehiculo(dto);
  }
  
  @Post('listarBitacoraVehiculo') 
  async postlistarBVehiculo(@Body() dto:any) {
    return this.bitacorasService.postlistarBVehiculo(dto);
  }
}

