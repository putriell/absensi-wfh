import { Controller, Get, Post, Put, Body, Param, Query, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AttendanceService } from './attendance.service';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('api/attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get()
  async getHistory(@Query('userId') userId: string) {
    return await this.attendanceService.getHistory(userId);
  }

  @Post()
  @UseInterceptors(FileInterceptor('photo', {
    storage: diskStorage({
      destination: './public/uploads',
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + file.originalname.replace(/\s/g, '_');
        cb(null, uniqueSuffix);
      }
    })
  }))
  async clockIn(
    @Body('userId') userId: string, 
    @UploadedFile() file: Express.Multer.File
  ) {
    if (!file || !userId) {
      throw new BadRequestException('Data dan foto tidak lengkap');
    }
    
    const photoUrl = `/uploads/${file.filename}`;
    return await this.attendanceService.clockIn(userId, photoUrl);
  }

  @Put(':id')
  async clockOut(@Param('id') id: string) {
    return await this.attendanceService.clockOut(Number(id));
  }

}