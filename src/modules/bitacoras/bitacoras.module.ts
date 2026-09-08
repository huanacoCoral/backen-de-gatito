import { Module } from '@nestjs/common';
import { BitacorasController } from './bitacoras.controller';
import { BitacorasService } from './bitacoras.service';
import { PrismaModule } from 'src/prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [BitacorasController],
  providers: [BitacorasService]
})
export class BitacorasModule {}
