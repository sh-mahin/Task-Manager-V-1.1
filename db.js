const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
});

db.connect(err => {
  if (err) {
    console.error('MySQL connection error:', err.message);
    return;
  }
  console.log('MySQL Connected (advanced)');

  db.query('CREATE DATABASE IF NOT EXISTS Task_management', err => {
    if (err) throw err;

    db.query('USE Task_management', err => {
      if (err) throw err;

      db.query(
        `CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          username VARCHAR(50) UNIQUE,
          email VARCHAR(100) UNIQUE,
          password VARCHAR(255),
          role ENUM('admin','user') DEFAULT 'user'
        )`,
        err => {
          if (err) throw err;

          db.query(
            `CREATE TABLE IF NOT EXISTS tasks (
              id INT AUTO_INCREMENT PRIMARY KEY,
              title VARCHAR(100),
              description TEXT,
              status VARCHAR(50) DEFAULT 'To Do',
              user_id INT,
              FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )`,
            err => {
              if (err) throw err;

              db.query(
                `CREATE TABLE IF NOT EXISTS reset_tokens (
                  id INT AUTO_INCREMENT PRIMARY KEY,
                  user_id INT NOT NULL,
                  token VARCHAR(20) NOT NULL,
                  expires_at DATETIME NOT NULL,
                  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
                )`,
                err => {
                  if (err) throw err;
                }
              );
            }
          );
        }
      );
    });
  });
});

module.exports = db;
