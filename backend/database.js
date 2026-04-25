// ============================================================
// database.js - Configurarea bazei de date SQLite
// ============================================================
// SQLite este o bază de date ușoară, stocată într-un singur fișier
// Nu necesită instalare separată, perfectă pentru prototipuri

const sqlite3 = require('sqlite3').verbose(); // .verbose() afișează erori detaliate
const path = require('path');

// Calea către fișierul bazei de date (se creează automat dacă nu există)
const DB_PATH = path.join(__dirname, 'cyberrun.db');

// Creăm conexiunea la baza de date
const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('❌ Eroare la conectarea bazei de date:', err.message);
  } else {
    console.log('✅ Conectat la baza de date SQLite:', DB_PATH);
  }
});

// ============================================================
// Inițializarea tabelelor
// ============================================================
// db.serialize() garantează că comenzile SQL se execută în ordine
db.serialize(() => {

  // Tabelul pentru scoruri (clasament)
  // IF NOT EXISTS = nu recreăm dacă există deja
  db.run(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,  -- ID unic, crește automat
      player_name TEXT NOT NULL,             -- Numele jucătorului
      score INTEGER NOT NULL DEFAULT 0,      -- Scorul obținut
      completed BOOLEAN DEFAULT 0,           -- 1 dacă a terminat toate 15 întrebările
      correct_answers INTEGER DEFAULT 0,     -- Câte răspunsuri corecte
      partial_answers INTEGER DEFAULT 0,     -- Câte răspunsuri parțial corecte
      shields_used INTEGER DEFAULT 0,        -- Câte scuturi a folosit
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP  -- Data și ora salvării
    )
  `, (err) => {
    if (err) {
      console.error('❌ Eroare creare tabel scores:', err.message);
    } else {
      console.log('✅ Tabelul scores este pregătit');
    }
  });

});

// Exportăm instanța bazei de date pentru a o folosi în server.js
module.exports = db;