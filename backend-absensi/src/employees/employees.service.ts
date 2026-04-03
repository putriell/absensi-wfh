import { Injectable, ConflictException, InternalServerErrorException, HttpException, HttpStatus } from '@nestjs/common';
import { DatabaseService } from '../database/database.service'; // Mengambil koneksi DB yang kita buat tadi
import * as bcrypt from 'bcryptjs';

@Injectable()
export class EmployeesService {
  constructor(private db: DatabaseService) {}
  async findAll() {
    try {
       const [rows] = await this.db.pool.query('SELECT id, name, email, role FROM users WHERE deleted_date IS NULL ORDER BY id DESC');
        return { data: rows };
    } catch (error) {
      throw new InternalServerErrorException('Gagal mengambil data');
    }
  }


  async create(data: any) {
    const { name, email, password, role } = data;

    try {
      
      const [existingUser]: any = await this.db.pool.query(
        'SELECT id, deleted_date FROM users WHERE email = ? LIMIT 1',
        [email]
      );

      if (existingUser.length > 0) {
        const user = existingUser[0];
        if (user.deleted_date !== null) {
          throw new ConflictException('Email sudah ada dan nonaktif, aktifkan kembali dengan bantuan tim IT');
        }
        throw new ConflictException('Email sudah digunakan oleh karyawan aktif');
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const userRole = role || 'Karyawan';

      const [result]: any = await this.db.pool.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, hashedPassword, userRole] 
      );

      return { message: "Karyawan berhasil ditambahkan", id: result.insertId };
    } catch (error) {
      if (error instanceof ConflictException) throw error; 
      throw new InternalServerErrorException('Gagal membuat karyawan');
    }
  }
  async update(id: number, data: any) {
    const { name, email, role, oldPassword, newPassword } = data;

    try {
      if (newPassword) {
        if (!oldPassword || newPassword.length < 6) {
          throw new HttpException({ error: "Data tidak lengkap atau password baru kurang dari 6 karakter" }, HttpStatus.BAD_REQUEST);
        }

        const [rows]: any = await this.db.pool.query('SELECT password FROM users WHERE id = ? LIMIT 1', [id]);
        const user = rows[0];

        if (!user) {
          throw new HttpException({ error: "User tidak ditemukan" }, HttpStatus.NOT_FOUND);
        }

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
          throw new HttpException({ error: "Password lama salah!" }, HttpStatus.UNAUTHORIZED);
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        await this.db.pool.query('UPDATE users SET password = ? WHERE id = ?', [hashedNewPassword, id]);

        return { message: "Password berhasil diperbarui" };
      }

      const [result]: any = await this.db.pool.query(
        'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?',
        [name, email, role, id]
      );

      if (result.affectedRows === 0) {
        throw new HttpException({ error: 'User tidak ditemukan' }, HttpStatus.NOT_FOUND);
      }
      
      return { message: '✅ Data user berhasil diperbarui!' };

    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new HttpException({ error: 'Gagal memproses data' }, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
  async remove(id: number) {
    try {
      const [result]: any = await this.db.pool.query(
        'UPDATE users SET deleted_date = NOW() WHERE id = ?',
        [id]
      );

      if (result.affectedRows === 0) throw new ConflictException('Karyawan tidak ditemukan');

      return { message: '🗑️ User berhasil dinonaktifkan.' };
    } catch (error) {
      if (error instanceof ConflictException) throw error;
      throw new InternalServerErrorException('Gagal menghapus user');
    }
  }
}