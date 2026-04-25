// ============================================================
// server.js - Serverul principal Express.js
// ============================================================
// Express este un framework web minimal pentru Node.js
// Gestionează cererile HTTP și returnează răspunsuri JSON

const express = require('express');
const cors = require('cors');      // CORS permite cererile din browser (alt origin)
const db = require('./database'); // Importăm configurarea bazei de date

const app = express();            // Creăm aplicația Express
const PORT = 3000;                // Portul pe care rulează serverul

// ============================================================
// Middleware (funcții care rulează înainte de rutele principale)
// ============================================================

// cors() permite browser-ului să facă cereri HTTP către server
// Fără CORS, browser-ul blochează cererile din motive de securitate
app.use(cors());

// express.json() parsează body-ul cererilor POST în format JSON
app.use(express.json());

// Servim fișierele statice din frontend direct de pe server
// Astfel putem accesa jocul la http://localhost:3000
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend')));

// ============================================================
// RUTA 1: POST /api/scores - Salvarea unui scor nou
// ============================================================
// Această rută este apelată când jucătorul termină jocul
app.post('/api/scores', (req, res) => {
  
  // Extragem datele din body-ul cererii (trimise de frontend)
  const { 
    player_name,      // Numele jucătorului
    score,            // Scorul total
    completed,        // Dacă a finalizat jocul (true/false)
    correct_answers,  // Număr răspunsuri corecte
    partial_answers,  // Număr răspunsuri parțiale
    shields_used      // Scuturi folosite
  } = req.body;

  // Validare de bază: verificăm că avem datele necesare
  if (!player_name || score === undefined) {
    // Cod 400 = Bad Request (cerere invalidă)
    return res.status(400).json({ 
      error: 'Lipsesc date obligatorii: player_name și score' 
    });
  }

  // Sanitizăm numele: eliminăm spații extra, limităm lungimea
  const sanitizedName = player_name.trim().substring(0, 30);

  // Comanda SQL pentru inserarea unui rând nou în tabel
  // ? sunt placeholder-uri (parametri) - previn SQL Injection
  const sql = `
    INSERT INTO scores (player_name, score, completed, correct_answers, partial_answers, shields_used)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  // db.run() execută comanda SQL cu parametrii specificați
  db.run(sql, [
    sanitizedName,
    score || 0,
    completed ? 1 : 0,  // SQLite stochează boolean ca 0/1
    correct_answers || 0,
    partial_answers || 0,
    shields_used || 0
  ], function(err) {
    // 'function' (nu arrow function) pentru acces la 'this'
    
    if (err) {
      console.error('❌ Eroare salvare scor:', err.message);
      // Cod 500 = Internal Server Error
      return res.status(500).json({ error: 'Eroare la salvarea scorului' });
    }

    // this.lastID = ID-ul rândului tocmai inserat
    console.log(`✅ Scor salvat: ${sanitizedName} - ${score} puncte (ID: ${this.lastID})`);
    
    // Cod 201 = Created (resursă creată cu succes)
    res.status(201).json({ 
      success: true, 
      id: this.lastID,
      message: 'Scor salvat cu succes!'
    });
  });
});

// ============================================================
// RUTA 2: GET /api/scores - Obținerea clasamentului
// ============================================================
// Returnează top 20 scoruri, ordonate descrescător
app.get('/api/scores', (req, res) => {
  
  // SQL: SELECT = selectăm coloane, ORDER BY = sortare, LIMIT = maxim 20
  const sql = `
    SELECT 
      id,
      player_name,
      score,
      completed,
      correct_answers,
      partial_answers,
      created_at
    FROM scores 
    ORDER BY score DESC    -- Cel mai mare scor primul
    LIMIT 20               -- Maxim 20 înregistrări
  `;

  // db.all() returnează toate rândurile ca array
  db.all(sql, [], (err, rows) => {
    if (err) {
      console.error('❌ Eroare citire clasament:', err.message);
      return res.status(500).json({ error: 'Eroare la obținerea clasamentului' });
    }

    // Adăugăm poziția în clasament (rank) la fiecare rând
    const rankedScores = rows.map((row, index) => ({
      ...row,            // Spread: copiăm toate proprietățile existente
      rank: index + 1,   // Poziția (index începe de la 0, rank de la 1)
      completed: row.completed === 1  // Convertim 0/1 înapoi la boolean
    }));

    // Cod 200 = OK (cerere reușită)
    res.status(200).json(rankedScores);
  });
});

// ============================================================
// RUTA 3: GET /api/scores/player/:name - Scorurile unui jucător
// ============================================================
// :name este un parametru dinamic din URL
app.get('/api/scores/player/:name', (req, res) => {
  
  // req.params.name extrage parametrul din URL
  const playerName = req.params.name.trim();

  const sql = `
    SELECT * FROM scores 
    WHERE player_name LIKE ?   -- LIKE pentru căutare case-insensitive
    ORDER BY score DESC
    LIMIT 5
  `;

  // % în LIKE = orice caractere (wildcard)
  db.all(sql, [`%${playerName}%`], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Eroare la căutare' });
    }
    res.json(rows);
  });
});

// ============================================================
// RUTA 4: GET / - Servim index.html
// ============================================================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ============================================================
// Pornirea serverului
// ============================================================
app.listen(PORT, () => {
  console.log('');
  console.log('🚀 ====================================');
  console.log(`🎮 Cyber Run Server pornit!`);
  console.log(`🌐 Adresă: http://localhost:${PORT}`);
  console.log(`📊 API Scoruri: http://localhost:${PORT}/api/scores`);
  console.log('🚀 ====================================');
  console.log('');
});

// Gestionăm închiderea elegantă a serverului (Ctrl+C)
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) console.error('Eroare închidere DB:', err.message);
    console.log('\n👋 Server oprit. La revedere!');
    process.exit(0); // Ieșim cu cod 0 (succes)
  });
});