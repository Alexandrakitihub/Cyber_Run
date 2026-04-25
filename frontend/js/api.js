// ============================================================
// api.js - Comunicarea cu Backend-ul
// ============================================================
// Acest modul gestionează toate cererile HTTP către server
// Folosim Fetch API (nativ în browser, nu necesită librării)

// URL-ul de bază al serverului
// Dacă serverul rulează local, acesta este adresa
const API_BASE_URL = 'http://localhost:3000/api';

// ============================================================
// Funcția pentru salvarea scorului
// ============================================================
// async/await = sintaxă modernă pentru operații asincrone
// Funcțiile async returnează întotdeauna o Promisiune
async function saveScore(scoreData) {
  try {
    // fetch() face o cerere HTTP
    const response = await fetch(`${API_BASE_URL}/scores`, {
      method: 'POST',                    // Metoda HTTP (POST = trimite date)
      headers: {
        'Content-Type': 'application/json'  // Îi spunem serverului că trimitem JSON
      },
      body: JSON.stringify(scoreData)    // Convertim obiectul JS în string JSON
    });

    // Verificăm dacă cererea a reușit (status 2xx)
    if (!response.ok) {
      // response.ok = false dacă status >= 400
      throw new Error(`Server error: ${response.status}`);
    }

    // Parsăm răspunsul JSON de la server
    const result = await response.json();
    console.log('✅ Scor salvat cu succes:', result);
    return { success: true, data: result };

  } catch (error) {
    // catch prinde orice eroare: rețea, server, parsare JSON
    console.error('❌ Eroare la salvarea scorului:', error.message);
    
    // Returnăm un obiect cu eroarea, nu aruncăm excepția
    // Astfel, codul care apelează funcția poate gestiona situația
    return { success: false, error: error.message };
  }
}

// ============================================================
// Funcția pentru obținerea clasamentului
// ============================================================
async function getLeaderboard() {
  try {
    // GET request = cerere simplă fără body
    const response = await fetch(`${API_BASE_URL}/scores`);

    if (!response.ok) {
      throw new Error(`Server error: ${response.status}`);
    }

    const scores = await response.json();
    return { success: true, data: scores };

  } catch (error) {
    console.error('❌ Eroare la obținerea clasamentului:', error.message);
    return { success: false, error: error.message, data: [] };
  }
}

// ============================================================
// Funcția pentru verificarea statusului serverului
// ============================================================
// Folosită la pornire pentru a afișa dacă serverul e activ
async function checkServerStatus() {
  try {
    // AbortController permite anularea cererii după timeout
    const controller = new AbortController();
    // Setăm timeout de 3 secunde
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    const response = await fetch(`${API_BASE_URL}/scores`, {
      signal: controller.signal  // Legăm cererea de controller
    });

    clearTimeout(timeoutId);  // Anulăm timeout-ul dacă cererea a reușit
    return response.ok;

  } catch (error) {
    // AbortError = timeout; NetworkError = server oprit
    return false;
  }
}

// Exportăm funcțiile pentru a fi folosite în game.js
// window.API = obiect global accesibil din orice script
window.API = {
  saveScore,
  getLeaderboard,
  checkServerStatus
};