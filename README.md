# Backend Proyecto Coral

API REST del Proyecto Coral construida con NestJS, Prisma y PostgreSQL. Este documento describe el orden correcto para preparar la base de datos, generar el cliente Prisma, cargar los usuarios iniciales y levantar el servidor sin errores de tipos o migraciones.

## Tecnologías principales

- Node.js 22
- npm 10
- NestJS 11
- TypeScript
- Prisma 7
- PostgreSQL
- Jest y Supertest

## Requisitos

Antes de comenzar se necesita:

- Node.js 22 o una versión compatible.
- npm.
- Una base de datos PostgreSQL accesible.
- Acceso a Internet durante la primera instalación, porque Prisma descarga sus binarios.
- Un archivo .env en la raíz del proyecto.

Para comprobar las versiones instaladas:

```bash
node --version
npm --version
```

## Inicio rápido

Ejecutar los siguientes pasos en este orden desde la raíz del proyecto.

### 1. Instalar las dependencias

Para una instalación reproducible basada en package-lock.json:

```bash
npm ci
```

Usar npm install solamente cuando se quieran agregar o actualizar dependencias.

### 2. Configurar las variables de entorno

Crear el archivo .env en la raíz. La aplicación consume directamente estas variables:

```dotenv
DATABASE_URL="postgresql://USUARIO:CONTRASENA@HOST:5432/BASE_DE_DATOS?schema=public"
SECRET="una-clave-jwt-larga-y-segura"
PORT=3000
```

- DATABASE_URL es obligatoria y debe apuntar a PostgreSQL.
- SECRET es obligatoria para firmar los tokens JWT.
- PORT es opcional; si no se define, Nest escucha en el puerto 3000.
- El proveedor de base de datos puede entregar variables adicionales como PGHOST, POSTGRES_URL o DATABASE_URL_UNPOOLED. Se pueden conservar, pero el backend usa DATABASE_URL.
- Si el usuario o la contraseña contienen caracteres especiales, deben estar codificados correctamente dentro de la URL.

Nunca subir el archivo .env al repositorio.

### 3. Preparar Prisma y la base de datos

Validar el esquema, aplicar las migraciones pendientes y generar el cliente Prisma:

```bash
npx prisma validate
npx prisma migrate deploy
npx prisma generate
```

Este orden evita el error más común del proyecto: que TypeScript use un cliente Prisma antiguo y reporte que campos como estado, id_modificacion o relaciones existentes no pertenecen al modelo.

Las migraciones ya aplicadas no deben editarse. Todo cambio nuevo en prisma/schema.prisma debe producir una migración nueva.

### 4. Crear roles y usuarios iniciales

El seeder es idempotente: puede ejecutarse nuevamente sin duplicar los registros que administra.

```bash
npm run seed
```

Credenciales locales creadas:

| Rol          | Correo                   | Contraseña |
| ------------ | ------------------------ | ---------- |
| ADMIN        | admin@coral.local        | contraseña |
| PERSONAL     | personal@coral.local     | contraseña |
| LOGISTICA    | logistica@coral.local    | contraseña |
| OPERACIONES  | operaciones@coral.local  | contraseña |
| JEFE_GUARDIA | jefe.guardia@coral.local | contraseña |
| COMANDANTE   | comandante@coral.local   | contraseña |
| OPERADOR     | operador@coral.local     | contraseña |
| VOLUNTARIO   | voluntario@coral.local   | contraseña |

La contraseña se guarda cifrada con bcrypt. El valor que se utiliza para iniciar sesión es contraseña.

### 5. Levantar el servidor

Para desarrollo con recarga automática:

```bash
npm run start:dev
```

Para un arranque normal:

```bash
npm run start
```

El servidor queda disponible por defecto en:

```text
http://localhost:3000
```

Comprobación rápida:

```text
GET http://localhost:3000/pruebas
```

Si esa ruta responde con estado HTTP 200, Nest inició correctamente.

## Rutina diaria de desarrollo

Si las dependencias, el esquema y las migraciones no cambiaron, normalmente solo se necesita:

```bash
npm run start:dev
```

Después de descargar cambios que incluyan package-lock.json, prisma/schema.prisma o prisma/migrations:

```bash
npm ci
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```

## Cómo modificar el esquema correctamente

Durante el desarrollo local:

1. Modificar prisma/schema.prisma.
2. Crear y aplicar una migración con un nombre descriptivo.
3. Regenerar el cliente.
4. Verificar la compilación.
5. Subir tanto el esquema como la carpeta de migración.

```bash
npx prisma migrate dev --name descripcion_del_cambio
npx prisma generate
npm run build
```

No copiar manualmente los tipos generados desde node_modules ni editar node_modules/.prisma/client. Prisma los vuelve a crear con npx prisma generate.

## Pruebas

Pruebas unitarias:

```bash
npm test -- --runInBand
```

Prueba de integración e2e:

```bash
npm run test:e2e -- --runInBand
```

Cobertura:

```bash
npm run test:cov
```

## Compilación y producción

Verificar la compilación:

```bash
npm run build
```

Secuencia recomendada para desplegar:

```bash
npm ci
npx prisma migrate deploy
npx prisma generate
npm run build
npm run start:prod
```

Las migraciones deben ejecutarse una sola vez por base de datos durante cada despliegue. El seeder no forma parte automática del arranque de producción.

## Comandos disponibles

| Comando                         | Uso                                           |
| ------------------------------- | --------------------------------------------- |
| npm run start:dev               | Desarrollo con recarga automática             |
| npm run start                   | Compilar e iniciar Nest                       |
| npm run build                   | Generar la carpeta dist                       |
| npm run start:prod              | Ejecutar dist/main                            |
| npm run seed                    | Crear roles, voluntarios y usuarios iniciales |
| npm test -- --runInBand         | Ejecutar pruebas unitarias                    |
| npm run test:e2e -- --runInBand | Ejecutar la prueba e2e                        |
| npm run test:cov                | Generar cobertura                             |
| npm run lint                    | Revisar y corregir automáticamente el código  |
| npm run format                  | Aplicar Prettier                              |

## Solución de problemas

### Prisma indica que un campo o relación no existe

Síntomas frecuentes:

- Object literal may only specify known properties.
- Property estado does not exist.
- Property id_modificacion does not exist.
- Una relación incluida en una consulta no aparece en los tipos.

Solución:

```bash
npx prisma validate
npx prisma generate
npm run build
```

Si continúa después de cambiar de rama o actualizar dependencias:

```bash
npm ci
npx prisma generate
npm run build
```

### La base de datos no acepta conexiones

Verificar:

- Que DATABASE_URL exista y no tenga espacios.
- Que el servidor PostgreSQL esté encendido.
- Que host, puerto, usuario, contraseña y base sean correctos.
- Que la red o el proveedor permita conexiones desde el equipo.
- Que las migraciones estén aplicadas.

Consultar el estado sin crear una migración:

```bash
npx prisma migrate status
```

### Prisma intenta descargar un binario y falla

La primera instalación y algunas actualizaciones requieren acceso a binaries.prisma.sh. Revisar la conexión, proxy, firewall o antivirus y repetir:

```bash
npm ci
npx prisma generate
```

No guardar rutas locales a binarios de Prisma dentro de package.json o prisma.config.ts.

### El puerto 3000 está ocupado

En PowerShell se puede iniciar temporalmente en otro puerto:

```powershell
$env:PORT=3001
npm run start:dev
```

### El backend responde, pero el navegador bloquea el frontend local

La configuración actual de CORS permite el frontend desplegado en:

```text
https://bsbbumsa.vercel.app
```

Postman, Insomnia, curl y las pruebas e2e no dependen de CORS. Para trabajar desde un frontend local se debe habilitar explícitamente su origen en src/main.ts, por ejemplo http://localhost:4200.

### Las pruebas no encuentran imports que comienzan con src/

La configuración de Jest ya incluye el mapeo correspondiente. Verificar que se estén usando las dependencias del package-lock actual:

```bash
npm ci
npm test -- --runInBand
```

## Estructura relevante

```text
src/
  auth/             Autenticación, JWT y roles
  personal/         Voluntarios y asignaciones
  emergencias/      Gestión de emergencias
  vehiculos/        Vehículos y mantenimientos
  material/         Inventario de materiales
  producto/         Inventario de productos
  prisma/           Servicio de acceso a datos

prisma/
  schema.prisma     Modelo actual de la base de datos
  migrations/       Historial SQL versionado
  seed.ts           Orquestador de seeders
  seed/             Seeders de roles y usuarios

test/
  app.e2e-spec.ts   Prueba de integración principal
```

## Checklist antes de subir cambios

```bash
npx prisma validate
npx prisma generate
npm run build
npm test -- --runInBand
npm run test:e2e -- --runInBand
```

Confirmar además que no se estén incluyendo .env, credenciales reales, node_modules ni archivos generados localmente.
