Despre proiect

Acest proiect a fost dezvoltat ca **prototip practic** în cadrul lucrării de licență:

> *„Jocuri-instrumente pentru instruirea și conștientizarea utilizatorilor în domeniul securității cibernetice"*

**Scopul prototipului:** demonstrarea eficienței gamificării ca metodă de educație în securitate cibernetică, prin:
- Crearea unui mediu de învățare sigur, fără consecințe reale
- Feedback imediat și contextualizat după fiecare decizie
- Progresie și motivație prin sistem de scor și clasament
- Situații bazate pe scenarii reale, de dificultate medie


**Cum se joacă**
**Reguli de bază**

| Situație | Ce se întâmplă |
|---|---|
| **Răspuns corect** ✅ | Avatarul ocolește obstacolul, primești puncte maxime + un scut de protecție |
| **Răspuns parțial** ⚠️ | Avatarul sare peste obstacol, primești puncte reduse, jocul continuă |
| **Răspuns greșit** ❌ | Coliziune! Dacă ai scut — ești salvat. Dacă nu — Game Over |

### Controale

| Acțiune | Efect |
| **Click pe bandă** | Alege banda respectivă |
| **Click pe butonul de răspuns** | Alege răspunsul corespunzător benzii |

> Avatarul se poate muta **oricând** — atât în timp ce aleargă, cât și când e oprit la decizie.

### Fluxul unui nivel

Alergare liberă (2.5s)
       ↓
Obstacolul apare în depărtare
       ↓
Avatarul încetinește automat
       ↓
Se oprește complet — apare situația de securitate + 3 răspunsuri
       ↓
Jucătorul alege banda / răspunsul
       ↓
Animație rezultat (evitare / salt / impact)
       ↓
Feedback educațional detaliat
       ↓
Continuare → obstacolul următor


**Tehnologii folosite**

### Frontend
| Tehnologie | Utilizare |
|---|---|
| **HTML5 Canvas 2D** | Scena de joc — drum 3D, obstacole, avatar animat |
| **CSS3** | Interfață, animații, layout responsive |
| **JavaScript ES6** | Logica jocului, comunicare API |

### Backend
| Tehnologie | Utilizare |
|---|---|
| **Node.js** | Runtime server |
| **Express.js** | Framework HTTP, routing API |
| **SQLite3** | Bază de date locală (un singur fișier `.db`) |

### Baza de date — 3 tabele

players     — un rând per jucător (best score, număr jocuri)
sessions    — un rând per sesiune (istoric complet, unde a greșit)
scores      — clasament (best score per jucător, sincronizat automat)


**Sistemul de scor**

| Acțiune | Puncte |
|---|---|
| Răspuns corect (standard) | +15 puncte |
| Răspuns corect (întrebarea finală) | +20 puncte |
| Răspuns parțial corect | +3 — +8 puncte |
| Răspuns greșit | 0 puncte |
| Scut câștigat | La fiecare răspuns corect (dacă nu ai deja unul) |

**Scorul maxim posibil:** ~215 puncte (toate 15 răspunsuri corecte)


**Clasament și date jucători**

- Fiecare jucător apare **o singură dată** în clasament cu **cel mai bun scor**
- Dacă joci din nou și faci un scor mai mare, clasamentul se actualizează
- Dacă scorul nou e mai mic, clasamentul rămâne neschimbat
- Numele sunt comparate **case-insensitive** (`Ana` = `ana` = `ANA`)
- Istoricul complet al tuturor sesiunilor este păstrat în tabela `sessions`
