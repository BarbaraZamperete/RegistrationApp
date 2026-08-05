import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteDBConnection, SQLiteConnection } from '@capacitor-community/sqlite';

@Injectable({
  providedIn: 'root'
})
export class SqliteService {


  private sqlite: SQLiteConnection;
  private db!: SQLiteDBConnection;

  constructor() {
    const sqlitePlugin = CapacitorSQLite;
    this.sqlite = new SQLiteConnection(sqlitePlugin);
  }

  async initDB() {
    try {
      this.db = await this.sqlite.createConnection('registrationDB', false, 'no-encryption', 1, false);
      await this.db.open();

      const createTableQuery = `
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        icon TEXT
      );
      
      CREATE TABLE IF NOT EXISTS events (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date TEXT NOT NULL,
        category INTEGER,
        FOREIGN KEY(category) REFERENCES categories(id)

      );
      `;

      await this.db.execute(createTableQuery);

    } catch (err) {
      console.error('Erro ao inicializar o banco: ', err);
    }
  }


  async addCategory(name: string, icon: string) {
    try {
      const query = 'INSERT INTO categories (name, icon) VALUES (?, ?)';
      await this.db.run(query, [name, icon]);
    } catch (err) {
      console.error('Erro ao adicionar categoria: ', err);
    }
  }

  async getCategories() {
    try {
      const query = 'SELECT * FROM categories';
      const result = await this.db.query(query);
      return result.values;
      // return [{ id: 1, name: "teste", icon: "🩺" }]
    } catch (err) {
      console.error('Erro ao obter categorias: ', err);
      return [];
    }
  }

  async removeCategory(id: number) {
    try {
      const query = 'DELETE FROM categories WHERE id = ?';
      await this.db.run(query, [id]);
    } catch (err) {
      console.error('Erro ao remover categoria: ', err);
    }
  }

  async addEvent(date: string, categoryId: number) {
    try {
      const query = 'INSERT INTO events (date, category) VALUES (?, ?)';
      await this.db.run(query, [date, categoryId]);
    } catch (err) {
      console.error('Erro ao adicionar evento: ', err);
    }
  }

  async getEventsByDate(date: string): Promise<{ id: number; date: string; category: number; name: string; icon: string }[]> {
    try {
      const query = `
        SELECT e.id, e.date, e.category, c.name, c.icon
        FROM events e
        JOIN categories c ON e.category = c.id
        WHERE e.date = ?
      `;
      const result = await this.db.query(query, [date]);
      return result.values || [];
    } catch (err) {
      console.error('Erro ao obter eventos por data: ', err);
      return [];
    }
  }

  async getEvents() {
    try {
      const query = 'SELECT * FROM events';
      const result = await this.db.query(query);
      return result.values;
    } catch (err) {
      console.error('Erro ao obter eventos: ', err);
      return [];
    }
  }

  async getEventsByCategory(categoryId: number) {
    try {
      const query = 'SELECT * FROM events WHERE category = ?';
      const result = await this.db.query(query, [categoryId]);
      return result.values;
    } catch (err) {
      console.error('Erro ao obter eventos por categoria: ', err);
      return [];
    }
  }

  async getEventsByMonth(year: number, month: number) {
    try {
      const monthStr = month < 10 ? '0' + month : month.toString();
      const start = `${year}-${monthStr}-01`;
      const end = `${year}-${monthStr}-${new Date(year, month, 0).getDate()}`;
      const query = `
        SELECT e.id, e.date, e.category, c.name, c.icon
        FROM events e
        JOIN categories c ON e.category = c.id
        WHERE e.date BETWEEN ? AND ?
      `;
      const res = await this.db.query(query, [start, end]);
      return res.values || [];
    } catch (err) {
      console.error('Erro ao obter eventos do mês: ', err);
      return [];
    }
  }

  async removeEvent(id: number) {
    try {
      const query = 'DELETE FROM events WHERE id = ?';
      await this.db.run(query, [id]);
    } catch (err) {
      console.error('Erro ao remover evento: ', err);
    }
  }
}
