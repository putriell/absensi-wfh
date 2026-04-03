import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DatabaseModule } from './database/database.module';
import { EmployeesModule } from './employees/employees.module';
import { AttendanceModule } from './attendance/attendance.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [DatabaseModule, EmployeesModule, AttendanceModule, AuthModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
