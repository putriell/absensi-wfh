import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(private db: DatabaseService) {}

  async login(body: any) {
    const { email, password } = body;
    const [rows]: any = await this.db.pool.query(
      'SELECT * FROM users WHERE email = ? AND deleted_date IS NULL LIMIT 1',
      [email]
    );

    if (rows.length === 0) {
      throw new HttpException({ error: 'Email tidak terdaftar' }, HttpStatus.UNAUTHORIZED);
    }
    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);

   if (!isPasswordValid) {
      throw new HttpException({ error: 'Password salah' }, HttpStatus.UNAUTHORIZED);
    }
    const { password: _, ...userWithoutPassword } = user;
    return { message: 'Login Berhasil', user: userWithoutPassword };
  }
}