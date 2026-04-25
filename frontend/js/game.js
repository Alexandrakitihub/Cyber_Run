// ============================================================
// game.js  —  Cyber Run v5 logic
// ============================================================

var gameState = {
  playerName:'', score:0, currentQuestion:0,
  hasShield:false, shieldsEarned:0, shieldsUsed:0,
  correctAnswers:0, partialAnswers:0,
  gameOver:false, completed:false,
  // Istoricul fiecarui raspuns pentru feedback final personalizat
  history: []  // { qIndex, category, type:'correct'|'partial'|'wrong', points }
};

function el(id){ return document.getElementById(id); }

// ════════════════════════════════════════════════════════════
// INIT
// ════════════════════════════════════════════════════════════
window.addEventListener('load', function(){
  if(typeof QUESTIONS==='undefined'||!QUESTIONS.length){
    alert('Eroare: questions.js lipsește.'); return;
  }
  gameState.playerName = localStorage.getItem('cyberRunPlayer')||'Agent';
  var nm = el('playerNameDisplay');
  if(nm) nm.textContent = gameState.playerName;

  if(window.roadScene) window.roadScene.init();

  // Callback din road.js când avatarul s-a oprit în fața obstacolului
  window.onRoadStopped = showDecisionOverlay;

  updateHUD();
  setTimeout(startCountdown, 350);
});

// ════════════════════════════════════════════════════════════
// COUNTDOWN
// ════════════════════════════════════════════════════════════
function startCountdown(){
  var ov=el('countdownOverlay'), nm=el('countdownNumber');
  if(!ov||!nm){ beginGame(); return; }
  ov.style.cssText='display:flex !important;';
  var count=3; nm.textContent=count;
  var t=setInterval(function(){
    count--;
    if(count>0){ nm.textContent=count; }
    else{ clearInterval(t); ov.style.display='none'; ov.classList.add('hidden'); beginGame(); }
  },1000);
}

// ════════════════════════════════════════════════════════════
// ÎNCEPE JOCUL — arată regulile, apoi pornește
// ════════════════════════════════════════════════════════════
function beginGame(){
  // Afișăm regulile; jucătorul dă click pentru a continua
  showRulesScreen();
}

function showRulesScreen(){
  var r = el('rulesScreen');
  if(r){ r.style.display='flex'; }
}

// Apelat din HTML la click pe butonul „Am înțeles"
function dismissRules(){
  var r = el('rulesScreen');
  if(r) r.style.display='none';
  startRunning();
}

function startRunning(){
  if(window.roadScene) window.roadScene.startRunning();
  updateHUD();
  // Primul obstacol după 2.5s de alergare liberă
  setTimeout(spawnNextObstacle, 2500);
}

// ════════════════════════════════════════════════════════════
// SPAWN OBSTACOL
// ════════════════════════════════════════════════════════════
function spawnNextObstacle(){
  if(gameState.gameOver) return;
  if(gameState.currentQuestion >= QUESTIONS.length){ endGame(true); return; }

  var q = QUESTIONS[gameState.currentQuestion];
  console.log('🚧 Obstacol', gameState.currentQuestion+1, ':', q.category);

  var answers    = { 0:q.answers.left.text,    1:q.answers.forward.text,    2:q.answers.right.text    };
  var laneResult = { 0:q.answers.left.type,    1:q.answers.forward.type,    2:q.answers.right.type    };

  // Callback apelat după ce animația de rezultat s-a terminat
  if(window.roadScene){
    window.roadScene.addObstacle({answers:answers, laneResult:laneResult}, function(){
      // Gestionat de onObstacleResolved
    });
  }
  updateHUD();
}

// ════════════════════════════════════════════════════════════
// PANOUL DE DECIZIE — apare când avatarul s-a oprit
// ════════════════════════════════════════════════════════════
function showDecisionOverlay(){
  if(gameState.gameOver) return;
  var q = QUESTIONS[gameState.currentQuestion];
  if(!q) return;

  // Populăm situația
  var si=el('sit-icon'), sc=el('sit-cat'), st=el('sit-text');
  if(si) si.textContent = q.icon;
  if(sc) sc.textContent = q.category;
  if(st) st.textContent = q.situation;

  // Populăm cele 3 butoane de bandă
  var dirs=['left','forward','right'];
  var labels=['← STÂNGA','▲ CENTRU','DREAPTA →'];
  dirs.forEach(function(d,i){
    var btn=el('lane-btn-'+i);
    var txt=el('lane-txt-'+i);
    var lbl=el('lane-lbl-'+i);
    if(lbl) lbl.textContent = labels[i];
    if(txt) txt.textContent = q.answers[d].text;
    if(btn){
      btn.className='lane-choice-btn';
      btn.onclick = function(){ playerChooseLane(i, d); };
    }
  });

  var ov=el('decisionOverlay');
  if(ov){ ov.style.display='flex'; }
}

function hideDecisionOverlay(){
  var ov=el('decisionOverlay');
  if(ov) ov.style.display='none';
}

// ════════════════════════════════════════════════════════════
// JUCĂTORUL A ALES O BANDĂ
// ════════════════════════════════════════════════════════════
function playerChooseLane(laneIndex, direction){
  hideDecisionOverlay();

  var q      = QUESTIONS[gameState.currentQuestion];
  var answer = q.answers[direction];

  // Trimitem decizia la road.js (animație mutare + rezultat)
  if(window.roadScene) window.roadScene.playerChoose(laneIndex);

  // Așteptăm animația de rezultat (~1.8s) apoi procesăm
  setTimeout(function(){
    processAnswer(answer);
  }, 1800);
}

// ════════════════════════════════════════════════════════════
// PROCESARE RĂSPUNS
// ════════════════════════════════════════════════════════════
function processAnswer(answer){
  if(gameState.gameOver) return;

  // Salvam in istoric pentru feedback final personalizat
  var q = QUESTIONS[gameState.currentQuestion];
  gameState.history.push({
    qIndex:   gameState.currentQuestion,
    category: q ? q.category : '',
    icon:     q ? q.icon : '',
    type:     answer.type,
    points:   answer.points || 0,
    feedback: answer.feedback || ''
  });

  if(answer.type==='wrong'){
    if(gameState.hasShield){
      gameState.hasShield=false; gameState.shieldsUsed++;
      updateShieldDisplay();
      showNotif('🛡️ Scutul te-a protejat!','shield-used');
      showFeedback('🛡️ Greșit — Scut Activat!',
        answer.feedback+'\n\n⚡ Scutul tău te-a salvat de la Game Over!',
        0,'shield',false);
    } else {
      gameState.gameOver=true;
      if(window.roadScene) window.roadScene.setGameOver();
      showFeedback('❌ Răspuns Greșit!', answer.feedback, 0,'wrong',true);
    }
  } else if(answer.type==='partial'){
    gameState.score+=answer.points; gameState.partialAnswers++;
    showNotif('+'+answer.points+' puncte','partial');
    showFeedback('⚠️ Parțial Corect', answer.feedback, answer.points,'partial',false);
  } else {
    gameState.score+=answer.points; gameState.correctAnswers++;
    // Scut la orice raspuns corect (daca nu ai deja unul)
    var got = !gameState.hasShield;
    if(got){ gameState.hasShield=true; gameState.shieldsEarned++; updateShieldDisplay(); }
    showNotif(got?'+'+answer.points+' pts 🛡️ Scut!':'+'+answer.points+' puncte ⭐','correct');
    showFeedback('✅ Corect!',
      answer.feedback+(got?'\n\n🛡️ Ai câștigat un SCUT!':''),
      answer.points,'correct',false);
  }
}

// ════════════════════════════════════════════════════════════
// FEEDBACK EDUCAȚIONAL
// ════════════════════════════════════════════════════════════
function showFeedback(title,text,pts,type,isGO){
  var panel=el('feedbackPanel'),titleEl=el('feedbackTitle'),
      textEl=el('feedbackText'),ptsEl=el('feedbackPoints'),btn=el('continueBtn');
  if(!panel) return;
  if(titleEl) titleEl.textContent=title;
  if(textEl)  textEl.textContent=text;
  if(ptsEl){
    if(pts>0){ ptsEl.textContent='+'+pts+' puncte'; ptsEl.className='feedback-points points-'+type; ptsEl.style.display='inline-block'; }
    else if(isGO){ ptsEl.textContent='GAME OVER'; ptsEl.className='feedback-points points-wrong'; ptsEl.style.display='inline-block'; }
    else { ptsEl.style.display='none'; }
  }
  panel.className='feedback-panel feedback-'+type;
  panel.style.display='flex'; panel.classList.remove('hidden');
  if(btn){
    if(isGO){ btn.textContent='Vezi Scorul Final →'; btn.onclick=function(){ panel.style.display='none'; endGame(false); }; }
    else     { btn.textContent='Continuă ▶'; btn.onclick=continuePlaying; }
  }
  updateHUD();
}

function continuePlaying(){
  var p=el('feedbackPanel');
  if(p){ p.style.display='none'; p.classList.add('hidden'); }
  gameState.currentQuestion++;
  if(gameState.currentQuestion>=QUESTIONS.length){ endGame(true); return; }
  if(window.roadScene) window.roadScene.startRunning();
  setTimeout(spawnNextObstacle, 2000);
}

// ════════════════════════════════════════════════════════════
// FINAL
// ════════════════════════════════════════════════════════════
async function endGame(completed){
  gameState.completed=completed;
  if(window.roadScene&&!completed) window.roadScene.setGameOver();
  var leaderboard=[];
  try{
    if(window.API){
      await window.API.saveScore({
        player_name:gameState.playerName, score:gameState.score,
        completed:completed, correct_answers:gameState.correctAnswers,
        partial_answers:gameState.partialAnswers, shields_used:gameState.shieldsUsed
      });
      var lb=await window.API.getLeaderboard();
      if(lb&&lb.success) leaderboard=lb.data;
    }
  } catch(e){ console.warn('API offline'); }

  var fb=buildFeedback(completed);
  setTimeout(function(){ showEndScreen(fb,leaderboard); }, completed?900:1400);
}

function buildFeedback(completed){
  var c   = gameState.correctAnswers;
  var tot = QUESTIONS.length;
  var pct = (c / tot) * 100;

  // Colectam categoriile cu probleme si cele stapanite bine
  var weakCategories   = [];  // wrong sau partial
  var strongCategories = [];  // correct
  var seenWeak = {}, seenStrong = {};

  gameState.history.forEach(function(h){
    if((h.type==='wrong'||h.type==='partial') && !seenWeak[h.category]){
      seenWeak[h.category]=true;
      weakCategories.push({ icon:h.icon, category:h.category, type:h.type });
    }
    if(h.type==='correct' && !seenStrong[h.category]){
      seenStrong[h.category]=true;
      strongCategories.push({ icon:h.icon, category:h.category });
    }
  });

  // Titlu si grad
  var title, grade;
  if(!completed){
    title='💥 Atac Cibernetic Reușit!'; grade='⚠️ Nivel: Începător Cyber';
  } else if(pct>=80){
    title='🏆 Expert în Securitate Cibernetică!'; grade='⭐⭐⭐ Expert Cyber';
  } else if(pct>=55){
    title='✅ Bun Cunoscător al Securității!'; grade='⭐⭐ Utilizator Prudent';
  } else {
    title='📚 Mai Ai de Învățat!'; grade='⭐ Utilizator Vulnerabil';
  }

  return {
    title: title,
    grade: grade,
    completed: completed,
    correctCount:  c,
    totalCount:    tot,
    weakCategories:   weakCategories,
    strongCategories: strongCategories
  };
}

function showEndScreen(fb,lb){
  var s=el('gameOverScreen'); if(!s) return;
  s.style.display='flex'; s.classList.remove('hidden');
  var setT=function(id,v){var e=el(id);if(e)e.textContent=v;};
  setT('gameOverTitle',fb.title);
  setT('finalScore',gameState.score+' puncte');

  // ── Mesaj general + statistici ────────────────────────────
  var m=el('gameOverMessage');
  if(m){
    var generalMsg = fb.completed
      ? 'Ai parcurs toate cele '+fb.totalCount+' obstacole cu '+fb.correctCount+' răspunsuri corecte.'
      : 'Ai fost oprit la întrebarea '+(gameState.currentQuestion+1)+' din '+fb.totalCount+'.';

    m.innerHTML =
      '<p>'+generalMsg+'</p>'+
      '<p class="grade-badge">'+fb.grade+'</p>'+
      '<div class="stats-summary">'+
        '<div class="stat-item"><span class="stat-number">'+gameState.correctAnswers+'</span><span class="stat-label">Corecte</span></div>'+
        '<div class="stat-item"><span class="stat-number">'+gameState.partialAnswers+'</span><span class="stat-label">Parțiale</span></div>'+
        '<div class="stat-item"><span class="stat-number">'+gameState.shieldsEarned+'</span><span class="stat-label">Scuturi</span></div>'+
      '</div>';
  }

  // ── Feedback personalizat: puncte forte ───────────────────
  var strongEl = el('strongPoints');
  if(strongEl){
    if(fb.strongCategories && fb.strongCategories.length>0){
      strongEl.style.display='block';
      var strongHtml = '<h4 class="fb-section-title good">✅ La ce ești bun</h4><ul class="fb-list">';
      fb.strongCategories.forEach(function(c){
        strongHtml += '<li><span class="fb-icon">'+c.icon+'</span><span class="fb-cat">'+c.category+'</span> — ai demonstrat cunoștințe solide în acest domeniu.</li>';
      });
      strongHtml += '</ul>';
      strongEl.innerHTML = strongHtml;
    } else {
      strongEl.style.display='none';
    }
  }

  // ── Feedback personalizat: zone de îmbunătățit ────────────
  var weakEl = el('weakPoints');
  if(weakEl){
    if(fb.weakCategories && fb.weakCategories.length>0){
      weakEl.style.display='block';
      var weakHtml = '<h4 class="fb-section-title warn">⚠️ La ce trebuie să fii mai atent</h4><ul class="fb-list">';
      fb.weakCategories.forEach(function(c){
        var label = c.type==='wrong'
          ? 'Răspuns greșit — risc ridicat în situații reale.'
          : 'Răspuns parțial — mai ai de exersat în acest domeniu.';
        weakHtml += '<li><span class="fb-icon">'+c.icon+'</span><span class="fb-cat">'+c.category+'</span> — '+label+'</li>';
      });
      weakHtml += '</ul>';
      weakEl.innerHTML = weakHtml;
    } else {
      weakEl.style.display='none';
    }
  }
  var lbEl=el('leaderboardList');
  if(lbEl){
    if(!lb||!lb.length){ lbEl.innerHTML='<p class="no-scores">Server offline sau fără scoruri.</p>'; }
    else lbEl.innerHTML=lb.slice(0,10).map(function(s,i){
      var m=['🥇','🥈','🥉'][i]||(i+1)+'.';
      var n=String(s.player_name||'').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      var h=s.player_name===gameState.playerName?'current-player':'';
      return '<div class="leaderboard-item '+h+'"><span class="rank">'+m+'</span>'+
        '<span class="lb-name">'+n+'</span><span class="lb-score">'+s.score+' pts</span>'+
        '<span class="lb-status">'+(s.completed?'✅':'💥')+'</span></div>';
    }).join('');
  }
}

// ════════════════════════════════════════════════════════════
// HUD
// ════════════════════════════════════════════════════════════
function updateHUD(){
  var s=el('scoreDisplay'); if(s) s.textContent=gameState.score;
  var c=el('questionCounter');
  if(c) c.textContent=(gameState.currentQuestion+1)+' / '+(typeof QUESTIONS!=='undefined'?QUESTIONS.length:15);
  updateShieldDisplay();
}
function updateShieldDisplay(){
  var e=el('shieldStatus'); if(!e) return;
  if(gameState.hasShield){
    e.innerHTML='🛡️ <span class="shield-active">SCUT ACTIV</span>'; e.classList.add('has-shield');
  } else {
    e.innerHTML='🛡️ <span class="shield-inactive">Fără Scut</span>'; e.classList.remove('has-shield');
  }
}
function showNotif(msg,type){
  var n=el('notification'); if(!n) return;
  n.textContent=msg; n.className='notification notification-'+type+' show';
  setTimeout(function(){ n.className='notification'; },2800);
}

window.dismissRules=dismissRules;
window.continuePlaying=continuePlaying;
window.restartGame=function(){ window.location.reload(); };
window.goToMenu=function(){ window.location.href='index.html'; };