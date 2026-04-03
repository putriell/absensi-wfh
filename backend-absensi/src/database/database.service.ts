import { Injectable, OnModuleInit } from '@nestjs/common';
import * as mysql from 'mysql2/promise';

@Injectable()
export class DatabaseService implements OnModuleInit {
  public pool!: mysql.Pool;

  onModuleInit() {
    this.pool = mysql.createPool({
        host: 'localhost',
        user: 'melani',
        password: '135791',
        database: 'work_tracking',
        waitForConnections: true,
        connectionLimit: 10,
    });
    console.log('Database MySQL Terkoneksi!');
  }
}