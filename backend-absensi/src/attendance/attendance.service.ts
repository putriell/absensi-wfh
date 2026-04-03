import { Injectable, InternalServerErrorException, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AttendanceService {
  constructor(private db: DatabaseService) {}

  async getHistory(userId?: string) {
    try {
      let query = `
        SELECT a.id, a.photo_url, a.created_at, a.clock_out_at, u.name as employee_name, u.email as employee_email 
        FROM attendances a 
        JOIN users u ON a.user_id = u.id 
      `;
      const params: any[] = [];

      if (userId) {
        query += ` WHERE a.user_id = ? `;
        params.push(userId);
      }

      query += ` ORDER BY a.created_at DESC`;

      const [rows] = await this.db.pool.query(query, params);
      return { data: rows };
    } catch (error) {
      throw new InternalServerErrorException('Gagal mengambil data');
    }
  }

  async clockIn(userId: string, photoUrl: string) {
    try {
      const [result]: any = await this.db.pool.query(
        'INSERT INTO attendances (user_id, photo_url) VALUES (?, ?)',
        [userId, photoUrl]
      );
      return { 
        message: "Absensi dan foto berhasil disimpan", 
        attendance_id: result.insertId,
        photo_url: photoUrl
      };
    } catch (error) {
      throw new InternalServerErrorException('Gagal menyimpan absensi');
    }
  }

  async clockOut(id: number) {
    try {
      const [result]: any = await this.db.pool.query(
        'UPDATE attendances SET clock_out_at = NOW() WHERE id = ? AND clock_out_at IS NULL',
        [id]
      );

      if (result.affectedRows === 0) {
        throw new BadRequestException('Data tidak ditemukan atau sudah Clock Out');
      }

      return { message: "Berhasil Clock Out" };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Gagal Clock Out');
    }
  }
}