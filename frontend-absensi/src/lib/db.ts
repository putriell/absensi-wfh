import mysql from 'mysql2/promise';
export const pool = mysql.createPool({
    host: 'localhost',
    user: 'melani',
    password: '135791',
    database: 'work_tracking',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});