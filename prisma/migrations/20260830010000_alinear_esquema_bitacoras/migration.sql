-- AlterTable
ALTER TABLE "Voluntario" ADD COLUMN     "anio_ascenso" TEXT,
ADD COLUMN     "anio_aspirantado" TEXT,
ADD COLUMN     "idiomas" TEXT,
ADD COLUMN     "profesion" TEXT;

-- CreateTable
CREATE TABLE "BitacoraPersonal" (
    "id_bitacora_personal" SERIAL NOT NULL,
    "hora_ingreso_personal" TIMESTAMP(3),
    "hora_salida_personal" TIMESTAMP(3),
    "id_rol" INTEGER NOT NULL,
    "d_voluntario" INTEGER NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_modificacion" TIMESTAMP(3),
    "estado" TEXT NOT NULL DEFAULT 'A',
    "id_modificacion" INTEGER,

    CONSTRAINT "BitacoraPersonal_pkey" PRIMARY KEY ("id_bitacora_personal")
);

-- CreateTable
CREATE TABLE "BitacoraEmergencia" (
    "id_bitacora_emergencia" SERIAL NOT NULL,
    "hora_ingreso_emergencia" TIMESTAMP(3),
    "hora_salida_emergencia" TIMESTAMP(3),
    "id_rol" INTEGER NOT NULL,
    "d_voluntario" INTEGER NOT NULL,
    "d_emergencia" INTEGER NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_modificacion" TIMESTAMP(3),
    "estado" TEXT NOT NULL DEFAULT 'A',
    "id_modificacion" INTEGER,

    CONSTRAINT "BitacoraEmergencia_pkey" PRIMARY KEY ("id_bitacora_emergencia")
);

-- CreateTable
CREATE TABLE "BitacoraVehiculo" (
    "id_bitacora_vehiculo" SERIAL NOT NULL,
    "hora_ingreso_vehiculo" TIMESTAMP(3),
    "hora_salida_vehiculo" TIMESTAMP(3),
    "id_rol" INTEGER NOT NULL,
    "d_vehiculo" INTEGER NOT NULL,
    "fecha_creacion" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "fecha_modificacion" TIMESTAMP(3),
    "estado" TEXT NOT NULL DEFAULT 'A',
    "id_modificacion" INTEGER,

    CONSTRAINT "BitacoraVehiculo_pkey" PRIMARY KEY ("id_bitacora_vehiculo")
);

-- AddForeignKey
ALTER TABLE "BitacoraPersonal" ADD CONSTRAINT "BitacoraPersonal_d_voluntario_fkey" FOREIGN KEY ("d_voluntario") REFERENCES "Voluntario"("id_voluntario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BitacoraEmergencia" ADD CONSTRAINT "BitacoraEmergencia_d_voluntario_fkey" FOREIGN KEY ("d_voluntario") REFERENCES "Voluntario"("id_voluntario") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BitacoraEmergencia" ADD CONSTRAINT "BitacoraEmergencia_d_emergencia_fkey" FOREIGN KEY ("d_emergencia") REFERENCES "Emergencia"("id_emergencia") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BitacoraVehiculo" ADD CONSTRAINT "BitacoraVehiculo_d_vehiculo_fkey" FOREIGN KEY ("d_vehiculo") REFERENCES "Vehiculo"("id_vehiculo") ON DELETE RESTRICT ON UPDATE CASCADE;
