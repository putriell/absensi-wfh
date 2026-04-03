import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { EmployeesService } from './employees.service';

@Controller('api/employees')
export class EmployeesController {
  constructor(private readonly employeesService: EmployeesService) {}

  @Get()
  async getAll() {
    return await this.employeesService.findAll();
  }

  @Post()
  async create(@Body() body: any) { 
    return await this.employeesService.create(body);
  }
  @Put(':id')
  async update(
    @Param('id') id: string,
    @Body() body: any       
  ) {
    return await this.employeesService.update(Number(id), body);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.employeesService.remove(Number(id));
  }
  
}