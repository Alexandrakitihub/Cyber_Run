// ============================================================
// road.js  —  Cyber Run v5: stop-and-decide system
// ============================================================
// Flux:
//   'running'   — aleargă liber, obstacolul vine din spate
//   'slowing'   — obstacolul se apropie, avatarul încetinește
//   'stopped'   — avatarul s-a oprit, situația e pe ecran,
//                 jucătorul citește și alege un răspuns
//   'moving'    — avatarul se mută pe banda aleasă
//   'result'    — animație rezultat (evitare / salt / impact)
//   'continue'  — drumul continuă spre feedback
//   'gameover'  — cade
// ============================================================
(function () {

  var canvas, ctx, W, H;

  // ── Stare ─────────────────────────────────────────────────
  var MODE         = 'idle';
  var speedCur     = 0;
  var SPEED_NORMAL = 3.8;
  var scroll       = 0;

  // ── Avatar ────────────────────────────────────────────────
  var avatarLane       = 1;   // 0=st, 1=ctr, 2=dr
  var avatarLaneTarget = 1;
  var avatarLaneT      = 1.0; // 0→1 tranziție între benzi
  var bobPhase         = 0;
  var avatarShake      = 0;

  // ── Obstacole ─────────────────────────────────────────────
  // Array de max 2 obstacole simultane
  // Fiecare: { z, laneResult:{0,1,2}, answers:{0,1,2},
  //            result:null, anim:0, done:false }
  var obstacles = [];

  // Obstacolul „activ" (cel mai aproape, care a declanșat stop)
  var activeOb  = null;

  // ── Callback ──────────────────────────────────────────────
  var onDecision = null; // apelat cu (direction) după animație

  // ── Particule ─────────────────────────────────────────────
  var particles = [];

  // ── Zone benzi pentru click ────────────────────────────────
  var P = {};  // parametrii perspectivă recalculați în draw

  // ════════════════════════════════════════════════════════
  // INIT
  // ════════════════════════════════════════════════════════
  function init() {
    canvas = document.getElementById('roadCanvas');
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', onKey);
    canvas.addEventListener('click',     onCanvasClick);
    canvas.addEventListener('touchstart', onTouch, { passive: true });
    requestAnimationFrame(loop);
  }

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  // ════════════════════════════════════════════════════════
  // LOOP
  // ════════════════════════════════════════════════════════
  function loop() {
    requestAnimationFrame(loop);
    update();
    draw();
  }

  function update() {
    if (MODE === 'idle' || MODE === 'feedback') return;

    // ── Viteză target ────────────────────────────────────
    var targetSpeed =
      MODE === 'running'  ? SPEED_NORMAL :
      MODE === 'slowing'  ? SPEED_NORMAL * 0.18 :
      MODE === 'stopped'  ? 0 :
      MODE === 'moving'   ? SPEED_NORMAL * 0.6 :
      MODE === 'result'   ? SPEED_NORMAL * 1.4 :
      MODE === 'continue' ? SPEED_NORMAL :
      MODE === 'gameover' ? 0 : 0;

    speedCur += (targetSpeed - speedCur) * 0.07;
    if (MODE !== 'stopped' && MODE !== 'gameover') {
      scroll = (scroll + speedCur) % 120;
    }

    // ── Bob ──────────────────────────────────────────────
    if (MODE !== 'stopped' && MODE !== 'gameover') bobPhase += 0.13;
    avatarShake *= 0.80;

    // ── Tranziție bandă ──────────────────────────────────
    if (avatarLaneT < 1) {
      avatarLaneT = Math.min(1, avatarLaneT + 0.09);
      if (avatarLaneT >= 1) {
        avatarLane = avatarLaneTarget;
        if (MODE === 'moving') MODE = 'result';
      }
    }

    // ── Avansare obstacole ───────────────────────────────
    if (MODE === 'running' || MODE === 'slowing') {
      for (var i = 0; i < obstacles.length; i++) {
        var ob = obstacles[i];
        if (ob.done) continue;
        ob.z -= speedCur * 0.005;

        // Declanșăm 'slowing' când cel mai aproape e la z<0.75
        if (ob.z < 0.75 && MODE === 'running') {
          MODE = 'slowing';
          activeOb = ob;
        }
        // Oprim complet la z=0.32
        if (ob.z <= 0.32 && MODE === 'slowing') {
          ob.z = 0.32;
          MODE = 'stopped';
          // Notificăm game.js că jucătorul trebuie să decidă
          if (typeof window.onRoadStopped === 'function') {
            window.onRoadStopped();
          }
        }
      }
    }

    // ── Animație rezultat ────────────────────────────────
    if (MODE === 'result' && activeOb) {
      activeOb.anim += 0.035;
      if (activeOb.anim >= 1) {
        activeOb.done = true;
        activeOb      = null;
        MODE          = 'continue';
        setTimeout(function () {
          // Curățăm obstacolele terminate
          obstacles = obstacles.filter(function(o){ return !o.done; });
          if (typeof onDecision === 'function') {
            var cb = onDecision; onDecision = null;
            MODE = 'feedback';
            cb();
          }
        }, 600);
      }
    }

    // ── Particule ────────────────────────────────────────
    updateParticles();
  }

  // ════════════════════════════════════════════════════════
  // DRAW
  // ════════════════════════════════════════════════════════
  function draw() {
    ctx.clearRect(0, 0, W, H);
    calcP();
    drawSky();
    drawRoad();
    drawLaneHighlight();
    drawObstacles();
    drawParticlesFX();
    drawAvatar();
  }

  // ── Perspectivă ──────────────────────────────────────────
  function calcP() {
    P.vpX = W / 2;
    P.vpY = H * 0.40;
    P.bL  = W * 0.05;
    P.bR  = W * 0.95;
    var seg = (P.bR - P.bL) / 3;
    P.laneBot = [P.bL+seg*0.5, P.bL+seg*1.5, P.bL+seg*2.5];
    P.laneTop = [P.vpX-14, P.vpX, P.vpX+14];
    P.divBot  = [P.bL, P.bL+seg, P.bL+seg*2, P.bR];
    P.divTop  = [P.vpX-28, P.vpX-8, P.vpX+8, P.vpX+28];
  }

  // ── Cer ──────────────────────────────────────────────────
  function drawSky() {
    var g = ctx.createLinearGradient(0, 0, 0, H*0.48);
    g.addColorStop(0,   '#010a14');
    g.addColorStop(0.7, '#021828');
    g.addColorStop(1,   '#04253c');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    if (!drawSky._s) {
      drawSky._s = Array.from({length:55}, function(){
        return {x:Math.random(), y:Math.random()*0.42,
                r:Math.random()*1.1+0.2, a:Math.random()*0.45+0.1};
      });
    }
    drawSky._s.forEach(function(s){
      ctx.beginPath(); ctx.arc(s.x*W, s.y*H, s.r, 0, Math.PI*2);
      ctx.fillStyle='rgba(180,220,255,'+s.a+')'; ctx.fill();
    });
  }

  // ── Drum ─────────────────────────────────────────────────
  function drawRoad() {
    // Suprafață
    var rg = ctx.createLinearGradient(0, P.vpY, 0, H);
    rg.addColorStop(0, '#030c1c');
    rg.addColorStop(1, '#071828');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(P.divTop[0], P.vpY);
    ctx.lineTo(P.divTop[3], P.vpY);
    ctx.lineTo(P.bR, H);
    ctx.lineTo(P.bL, H);
    ctx.closePath();
    ctx.fill();

    // Grilă orizontală animată
    for (var i = 0; i < 16; i++) {
      var raw = ((i/16) + scroll/120) % 1;
      var t   = Math.pow(raw, 1.6);
      var y   = P.vpY + (H-P.vpY)*t;
      var lx  = lerp(P.divTop[0], P.bL, t);
      var rx  = lerp(P.divTop[3], P.bR, t);
      ctx.strokeStyle = 'rgba(0,140,220,'+(0.04+t*0.14)+')';
      ctx.lineWidth   = 0.7+t*1.1;
      ctx.beginPath(); ctx.moveTo(lx,y); ctx.lineTo(rx,y); ctx.stroke();
    }

    // Separatoare benzi
    for (var d = 1; d <= 2; d++) {
      drawDivider(P.divTop[d], P.divBot[d]);
    }

    // Margini glow
    drawEdge(P.divTop[0], P.bL);
    drawEdge(P.divTop[3], P.bR);
  }

  function drawDivider(tx, bx) {
    var total  = 42, dashL = 24;
    var rLen   = H - P.vpY;
    var nDash  = Math.ceil(rLen/total)+2;
    for (var i=0; i<nDash; i++) {
      var d0 = (i*total - scroll*2.4) % rLen;
      if (d0 < 0) d0 += rLen;
      var d1 = Math.min(d0+dashL, rLen);
      var t0 = Math.pow(d0/rLen, 0.7), t1 = Math.pow(d1/rLen, 0.7);
      ctx.strokeStyle = 'rgba(30,100,180,'+(0.12+t0*0.3)+')';
      ctx.lineWidth   = 1.5+t0*1.5; ctx.lineCap='round';
      ctx.beginPath();
      ctx.moveTo(lerp(tx,bx,t0), P.vpY+(H-P.vpY)*t0);
      ctx.lineTo(lerp(tx,bx,t1), P.vpY+(H-P.vpY)*t1);
      ctx.stroke(); ctx.lineCap='butt';
    }
  }

  function drawEdge(tx, bx) {
    var g = ctx.createLinearGradient(bx, H, tx, P.vpY);
    g.addColorStop(0, 'rgba(0,180,255,0.55)');
    g.addColorStop(1, 'rgba(0,180,255,0.02)');
    ctx.strokeStyle = g; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(tx, P.vpY); ctx.lineTo(bx, H); ctx.stroke();
  }

  // ── Highlight bandă avatar (în modul stopped) ─────────────
  function drawLaneHighlight() {
    if (MODE !== 'stopped' && MODE !== 'moving') return;
    var ln  = avatarLane;
    var col = 'rgba(0,200,255,0.07)';
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(P.divTop[ln],   P.vpY);
    ctx.lineTo(P.divTop[ln+1], P.vpY);
    ctx.lineTo(P.divBot[ln+1], H);
    ctx.lineTo(P.divBot[ln],   H);
    ctx.closePath();
    ctx.fill();
    // borduri
    ctx.strokeStyle='rgba(0,210,255,0.3)'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(P.divTop[ln],P.vpY); ctx.lineTo(P.divBot[ln],H); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(P.divTop[ln+1],P.vpY); ctx.lineTo(P.divBot[ln+1],H); ctx.stroke();
  }

  // ════════════════════════════════════════════════════════
  // OBSTACOLE
  // ════════════════════════════════════════════════════════
  function drawObstacles() {
    obstacles.forEach(function(ob) {
      if (ob.done) return;
      var tPersp = Math.pow(1-ob.z, 1.1);
      var obY    = P.vpY + (H-P.vpY)*tPersp;
      var size   = 14 + tPersp*70;

      // Dacă obstacolul a primit un rezultat, îl desenăm doar pe banda avatarului
      if (ob.result !== null) {
        var cx = laneXatY(avatarLane, tPersp);
        drawObShape(cx, obY, size, ob.laneResult[avatarLane], ob.result, ob.anim);
      } else {
        // Înainte de decizie: desenăm pe toate benzile
        for (var ln=0; ln<3; ln++) {
          var cx2 = laneXatY(ln, tPersp);
          drawObShape(cx2, obY, size, ob.laneResult[ln], null, 0);
        }
      }
    });
  }

  // Obstacol vizual — piatră digitală / firewall block
  // Nu trădează răspunsul prin culoare sau icon înainte de decizie
  function drawObShape(cx, cy, size, laneRes, chosenRes, animT) {
    ctx.save();

    if (chosenRes !== null && animT > 0) {
      if (chosenRes === 'correct') {
        var side = (avatarLane === 0) ? -1 : 1;
        ctx.translate(cx + side * W * 0.5 * easeIn(animT), cy - H*0.05*easeIn(animT));
        ctx.rotate(side * animT * 1.2);
        ctx.globalAlpha = Math.max(0, 1 - animT * 1.4);
      } else if (chosenRes === 'partial') {
        ctx.translate(cx, cy + H * 0.28 * easeIn(animT));
        ctx.scale(1 - animT*0.3, 1 - animT*0.3);
        ctx.globalAlpha = Math.max(0, 1 - animT * 0.85);
      } else {
        ctx.translate(cx, cy);
        ctx.scale(1 + animT * 2.2, 1 + animT * 2.2);
        ctx.globalAlpha = Math.max(0, 1 - animT * 1.3);
      }
    } else {
      ctx.translate(cx, cy);
    }

    var s = size;
    var pts = [
      [-s*0.55,-s*0.30],[-s*0.20,-s*0.58],[s*0.18,-s*0.60],
      [s*0.55,-s*0.28],[s*0.52,s*0.25],[s*0.15,s*0.52],
      [-s*0.22,s*0.50],[-s*0.54,s*0.22]
    ];

    var rg = ctx.createRadialGradient(-s*0.1,-s*0.15,s*0.05,0,0,s*0.65);
    rg.addColorStop(0,'#3a4a6a'); rg.addColorStop(0.5,'#1e2e4e'); rg.addColorStop(1,'#0d1828');
    ctx.fillStyle = rg;
    ctx.beginPath();
    pts.forEach(function(p,i){ i===0?ctx.moveTo(p[0],p[1]):ctx.lineTo(p[0],p[1]); });
    ctx.closePath(); ctx.fill();

    ctx.strokeStyle='#2a5a9e'; ctx.lineWidth=2; ctx.stroke();

    ctx.strokeStyle='rgba(100,160,220,0.35)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(-s*0.28,-s*0.35); ctx.lineTo(-s*0.05,s*0.10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(s*0.10,-s*0.42);  ctx.lineTo(s*0.30,s*0.05);  ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s*0.35,s*0.05);  ctx.lineTo(s*0.08,s*0.32);  ctx.stroke();

    ctx.fillStyle='rgba(100,150,220,0.18)';
    ctx.beginPath(); ctx.ellipse(-s*0.12,-s*0.28,s*0.28,s*0.14,-0.4,0,Math.PI*2); ctx.fill();

    if (!chosenRes) {
      var pulse = 0.5+0.5*Math.sin(bobPhase*1.1);
      ctx.shadowColor='rgba(255,80,0,'+(0.4+pulse*0.4)+')';
      ctx.shadowBlur=8+pulse*10;
      ctx.strokeStyle='rgba(255,120,0,'+(0.3+pulse*0.3)+')';
      ctx.lineWidth=1.5;
      ctx.beginPath();
      pts.forEach(function(p,i){ i===0?ctx.moveTo(p[0],p[1]):ctx.lineTo(p[0],p[1]); });
      ctx.closePath(); ctx.stroke(); ctx.shadowBlur=0;
      if (s>25) {
        for(var k=0;k<3;k++){
          var kx=(k-1)*s*0.35, ky=s*0.48+Math.sin(bobPhase*2+k*1.5)*s*0.08;
          ctx.beginPath(); ctx.arc(kx,ky,s*0.05,0,Math.PI*2);
          ctx.fillStyle='rgba(255,150,0,'+(0.4+pulse*0.5)+')'; ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  // ════════════════════════════════════════════════════════
  // AVATAR
  // ════════════════════════════════════════════════════════
  function drawAvatar() {
    var tAv  = 0.85;
    var fromX = laneXatY(avatarLane, tAv);
    var toX   = laneXatY(avatarLaneTarget, tAv);
    var avX   = lerp(fromX, toX, easeInOut(avatarLaneT));
    var avY   = P.vpY + (H-P.vpY)*tAv;
    var u     = W*0.028;
    var bob   = (MODE==='stopped'||MODE==='gameover') ? 0 : Math.sin(bobPhase)*u*0.17;
    var shake = (Math.random()-0.5)*avatarShake;
    var leanA = avatarLaneT<1
      ? (avatarLaneTarget>avatarLane?0.2:-0.2)*(1-avatarLaneT)
      : 0;

    ctx.save();
    ctx.translate(avX+shake, avY+bob);
    if (MODE==='gameover') { ctx.rotate(0.75); ctx.globalAlpha=0.7; }
    else ctx.rotate(leanA);
    drawRobotBack(u);
    ctx.restore();

    // Inel indicator bandă (in stopped/moving)
    if (MODE==='stopped'||MODE==='moving') {
      ctx.beginPath();
      ctx.arc(avX, avY+u*1.7, u*0.55, 0, Math.PI*2);
      ctx.strokeStyle='rgba(0,210,255,0.5)'; ctx.lineWidth=2;
      ctx.stroke();
    }

    // Umbra
    ctx.save();
    ctx.translate(avX, avY+u*1.55);
    ctx.scale(1, 0.22);
    ctx.beginPath(); ctx.arc(0,0,u*0.85,0,Math.PI*2);
    ctx.fillStyle='rgba(0,0,0,'+(MODE==='gameover'?0.1:0.3)+')';
    ctx.fill(); ctx.restore();
  }

  function drawRobotBack(u) {
    var sw = Math.sin(bobPhase)*0.28;
    // Picioare
    [-0.3,0.3].forEach(function(s,i){
      ctx.save(); ctx.translate(s*u, u*0.5);
      ctx.rotate((i===0?sw:-sw)*0.12);
      rr(-u*.22,0,u*.44,u*.82,u*.11,'#0d3070','#2a6aae',1.5);
      rr(-u*.3,u*.75,u*.6,u*.2,u*.07,'#0a2550','#1a5090',1);
      ctx.restore();
    });
    // Corp
    rr(-u*.6,-u*.35,u*1.2,u*.88,u*.16,'#0e2e6a','#1e5aaa',2);
    rr(-u*.35,-u*.26,u*.7,u*.72,u*.1,'#081e48','#1a4a8e',1.5);
    // Luminițe backpack
    [[-u*.17,-u*.06,'#00d4ff'],[0,u*.12,'#00cc66'],[u*.17,-u*.06,'#7b2fff']
    ].forEach(function(l,i){
      var p=0.55+0.45*Math.sin(bobPhase*0.8+i*1.2);
      ctx.beginPath(); ctx.arc(l[0],l[1],u*.09,0,Math.PI*2);
      ctx.fillStyle=l[2]; ctx.globalAlpha=p; ctx.fill(); ctx.globalAlpha=1;
    });
    // Brațe
    [-0.6,0.6].forEach(function(s,i){
      ctx.save(); ctx.translate(s*u,-u*.2);
      ctx.rotate((i===0?sw:-sw)*0.12);
      s<0 ? rr(-u*.2,0,u*.2,u*.65,u*.08,'#0e2e6a','#1e5aaa',1.5)
           : rr(0,0,u*.2,u*.65,u*.08,'#0e2e6a','#1e5aaa',1.5);
      ctx.restore();
    });
    // Cap
    rr(-u*.48,-u*1.04,u*.96,u*.7,u*.17,'#103aa0','#2a6acc',2);
    rr(-u*.62,-u*.93,u*.13,u*.34,u*.06,'#0d2e6a','#1e5aaa',1);
    rr( u*.49,-u*.93,u*.13,u*.34,u*.06,'#0d2e6a','#1e5aaa',1);
    // Antenă
    ctx.strokeStyle='#2a7acc'; ctx.lineWidth=u*.06; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(0,-u*1.04); ctx.lineTo(0,-u*1.38); ctx.stroke();
    ctx.lineCap='butt';
    var ap=0.65+0.35*Math.sin(bobPhase*1.6);
    ctx.beginPath(); ctx.arc(0,-u*1.44,u*.1,0,Math.PI*2);
    ctx.fillStyle='#00d4ff'; ctx.globalAlpha=ap; ctx.fill(); ctx.globalAlpha=1;
  }

  // ════════════════════════════════════════════════════════
  // PARTICULE
  // ════════════════════════════════════════════════════════
  function spawnParticles(result, cx, cy) {
    var col   = result==='correct'?'#00ff88':result==='partial'?'#ffaa00':'#ff2244';
    var count = result==='correct'?24:14;
    for (var i=0; i<count; i++) {
      var a=Math.random()*Math.PI*2, spd=Math.random()*6+2;
      particles.push({x:cx,y:cy,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd-3,
        life:1,decay:0.025+Math.random()*.03,size:Math.random()*5+2,col:col});
    }
  }
  function updateParticles(){
    for(var i=particles.length-1;i>=0;i--){
      var p=particles[i]; p.x+=p.vx; p.y+=p.vy; p.vy+=0.2;
      p.life-=p.decay; if(p.life<=0)particles.splice(i,1);
    }
  }
  function drawParticlesFX(){
    particles.forEach(function(p){
      ctx.beginPath(); ctx.arc(p.x,p.y,p.size*p.life,0,Math.PI*2);
      ctx.fillStyle=p.col; ctx.globalAlpha=p.life*.9; ctx.fill();
    }); ctx.globalAlpha=1;
  }

  // ════════════════════════════════════════════════════════
  // INTERACȚIUNE — schimbat banda (apelat din game.js)
  // ════════════════════════════════════════════════════════
  function chooseLane(ln) {
    if (MODE !== 'stopped') return;
    if (ln < 0 || ln > 2) return;
    // Avatarul se muta pe banda aleasa si RAMANE acolo
    avatarLaneTarget = ln;
    avatarLaneT      = 0;
    MODE             = 'moving';
    if (activeOb) {
      activeOb.result = activeOb.laneResult[ln];
      var tPersp = Math.pow(1-activeOb.z, 1.1);
      var cy2    = P.vpY + (H-P.vpY)*tPersp;
      var cx2    = laneXatY(ln, tPersp);
      spawnParticles(activeOb.result, cx2, cy2);
      if (activeOb.result === 'wrong') avatarShake = 20;
    }
    // avatarLane devine ln la finalul tranzitiei si ramane acolo
  }

  function onKey(e) {
    if (MODE !== 'stopped') return;
    if (e.key==='ArrowLeft'||e.key==='a'||e.key==='A')  chooseLane(avatarLane-1);
    if (e.key==='ArrowRight'||e.key==='d'||e.key==='D') chooseLane(avatarLane+1);
  }

  function onCanvasClick(e) {
    // Click-ul pe canvas în modul stopped e gestionat de game.js
    // (prin butoanele de răspuns overlay) — nu mai facem nimic aici
  }

  function onTouch(e) {
    // La fel — gestionat de butoanele overlay
  }

  // ════════════════════════════════════════════════════════
  // UTILITĂȚI
  // ════════════════════════════════════════════════════════
  function laneXatY(ln, t) {
    if (!P.laneTop) return W/2;
    return lerp(P.laneTop[ln]||P.vpX, P.laneBot[ln]||W/2, t);
  }
  function lerp(a,b,t){ return a+(b-a)*t; }
  function easeIn(t){ return t*t; }
  function easeInOut(t){ return t<0.5?2*t*t:-1+(4-2*t)*t; }
  function hexAlpha(hex,a){
    var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16);
    return 'rgba('+r+','+g+','+b+','+a+')';
  }
  function rr(x,y,w,h,r,fill,stroke,sw){
    r=Math.min(r,w/2,h/2);
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r);
    ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r);
    ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y);
    ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=sw||1;ctx.stroke();}
  }

  // ════════════════════════════════════════════════════════
  // API PUBLIC
  // ════════════════════════════════════════════════════════
  function startRunning() {
    MODE='running'; obstacles=[]; activeOb=null;
    particles=[]; avatarShake=0; speedCur=SPEED_NORMAL;
    // NU resetam banda — avatarul ramane unde era dupa alegerea precedenta
    avatarLaneTarget = avatarLane;  // sincronizam target cu pozitia curenta
    avatarLaneT      = 1;
  }

  // Adaugă un obstacol nou pe drum
  // data = { answers:{0,1,2}, laneResult:{0,1,2} }
  // cb   = function() apelat după animație completă
  function addObstacle(data, cb) {
    obstacles.push({
      z: 1.0, answers: data.answers,
      laneResult: data.laneResult,
      result: null, anim: 0, done: false
    });
    onDecision = cb;
  }

  // Jucătorul a ales banda `ln` (0/1/2)
  function playerChoose(ln) { chooseLane(ln); }

  function setGameOver() { MODE='gameover'; }

  function reset() {
    MODE='idle'; obstacles=[]; activeOb=null;
    particles=[]; scroll=0; speedCur=0;
    avatarLane=1; avatarLaneTarget=1; avatarLaneT=1;
  }

  window.roadScene = { init, startRunning, addObstacle, playerChoose, setGameOver, reset };

})();