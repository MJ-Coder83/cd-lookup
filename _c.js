
const DATA = {"001":"60","002":"73","003":"86","004":"02","005":"15","006":"28","007":"41","008":"54","009":"67","010":"58","011":"71","012":"84","013":"00","014":"13","015":"26","016":"39","017":"52","018":"65","019":"78","020":"69","500":"82","501":"95","502":"11","503":"24","504":"37","505":"50","506":"63","507":"76","508":"89","509":"05","510":"93","511":"09","512":"22","513":"35","514":"48","515":"61","516":"74","517":"87","518":"03","519":"16","520":"07","521":"20","522":"33","523":"46","524":"59","525":"72","526":"85","527":"01","528":"14","529":"27","530":"18","531":"31","532":"44","533":"57","534":"70","535":"83","536":"96","537":"12","538":"25","539":"38","540":"29","541":"42","542":"55","543":"68","544":"81","545":"94","546":"10","547":"23","548":"36","549":"49","550":"40","551":"53","552":"66","553":"79","554":"92","555":"08","556":"21","557":"34","558":"47","559":"60","560":"51","561":"64","562":"77","563":"90","564":"06","565":"19","566":"32","567":"45","568":"58","569":"71","570":"62","571":"75","572":"88","573":"04","574":"17","575":"30","576":"43","577":"56","578":"69","579":"82","580":"73","581":"86","582":"02","583":"15","584":"28","585":"41","586":"54","587":"67","588":"80","589":"93","590":"84","591":"00","592":"13","593":"26","594":"39","595":"52","596":"65","597":"78","598":"91","599":"07","600":"89","601":"05","602":"18","603":"31","604":"44","606":"70","607":"83","608":"96","609":"12","610":"03","611":"16","612":"29","613":"42","614":"55","615":"68","616":"81","617":"94","618":"10","619":"23","620":"14","621":"27","622":"40","623":"53","624":"66","625":"79","626":"92","627":"08","628":"21","629":"34","630":"25","631":"38","632":"51","633":"64","634":"77","635":"90","636":"06","637":"19","638":"32","639":"45","640":"36","641":"49","642":"62","643":"75","644":"88","645":"04","646":"17","647":"30","648":"43","649":"56","650":"47","651":"60","652":"73","653":"86","654":"02","655":"15","656":"28","657":"41","658":"54","659":"67","700":"12","701":"12","702":"25","703":"38","704":"51","705":"64","706":"77","707":"90","708":"06","709":"19","710":"10","711":"23","712":"36","713":"49","714":"62","715":"75","716":"88","717":"04","718":"17","719":"30","720":"21","721":"34","722":"47","723":"60","724":"73","725":"86","726":"02","727":"15","728":"28","729":"41","730":"32","731":"45","732":"58","733":"71","734":"84","735":"00","736":"13","737":"26","738":"39","739":"52","740":"43","741":"56","742":"69","743":"82","744":"95","745":"11","746":"24","747":"37","748":"50","749":"63","750":"54","751":"67","752":"80","753":"93","754":"09","755":"22","756":"35","757":"48","758":"61","759":"74","760":"65","761":"78","762":"91","763":"07","764":"20","765":"33","766":"46","767":"59","768":"72","769":"85","770":"76","771":"89","772":"05","773":"18","774":"31","775":"44","776":"57","777":"70","778":"83","779":"96","780":"87","781":"03","782":"16","783":"29","784":"42","785":"55","786":"68","787":"81","788":"94","789":"10","790":"01","791":"14","792":"27","793":"40","794":"53","795":"66","796":"79","797":"92","798":"08","799":"21","800":"06","801":"19","802":"32","803":"45","804":"58","805":"71","806":"84","807":"00","808":"13","809":"26","810":"17","811":"30","812":"43","813":"56","814":"69","815":"82","816":"95","817":"11","818":"24","819":"37","820":"28","821":"41","822":"54","823":"67","824":"80","825":"93","826":"09","827":"22","828":"35","829":"48","830":"39","831":"52","832":"65","833":"78","834":"91","835":"07","836":"20","837":"33","838":"46","839":"59","840":"50","841":"63","842":"76","843":"89","844":"05","845":"18","846":"31","847":"44","848":"57","849":"70","850":"61","851":"74","852":"87","853":"03","854":"16","855":"29","856":"42","857":"55","858":"68","859":"81","860":"72","861":"85","862":"01","863":"14"};
const KEYS = Object.keys(DATA).sort(function(a, b){ return Number(a) - Number(b); });
const DIGIT_WORDS = ['zero','one','two','three','four','five','six','seven','eight','nine'];
const WORD2DIGIT = {zero:'0',oh:'0',o:'0',nought:'0',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',eight:'8',nine:'9'};

const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const CAN_SPEAK = ('speechSynthesis' in window);

const el = {
  input: document.getElementById('loc'),
  mic: document.getElementById('mic'),
  status: document.getElementById('status'),
  out: document.getElementById('out'),
  cd: document.getElementById('cd'),
  sub: document.getElementById('sub'),
  chips: document.getElementById('chips'),
  tListen: document.getElementById('tListen'),
  tSpeak: document.getElementById('tSpeak'),
  tPad: document.getElementById('tPad'),
  pad: document.getElementById('pad'),
  hist: document.getElementById('hist'),
  all: document.getElementById('all'),
  badge: document.getElementById('badge'),
  note: document.getElementById('note'),
  stage: document.getElementById('stage'),
  markers: document.getElementById('markers'),
  wrap: document.getElementById('planwrap'),
  planimg: document.getElementById('planimg'),
  planhint: document.getElementById('planhint'),
  find: document.getElementById('find'),
  rows: document.getElementById('rows'),
  planPanel: document.getElementById('planPanel'),
  listPanel: document.getElementById('listPanel')
};

const state = { listen:false, speak:true, pad:false, key:null, cd:null,
                rec:null, recActive:false, lastSpoken:'', wake:null,
                speaking:false, suppressUntil:0, spokenKey:null, spokenAt:0, lastHeard:'', lastHeardAt:0 };

/* ---------- prefs ---------- */
function savePrefs(){
  try{ localStorage.setItem('cd.prefs', JSON.stringify({listen:state.listen, speak:state.speak, pad:state.pad})); }catch(e){}
}
function loadPrefs(){
  try{
    const p = JSON.parse(localStorage.getItem('cd.prefs') || '{}');
    if(typeof p.speak === 'boolean') state.speak = p.speak;
    if(typeof p.pad === 'boolean') state.pad = p.pad;
    state.listen = false; // never auto-open the mic without a tap
  }catch(e){}
}

/* ---------- helpers ---------- */
function pad3(v){ return String(v).padStart(3,'0'); }
function setInput(v){ el.input.value = String(v).replace(/\D/g,'').slice(0,3); }
function setStatus(t){ el.status.textContent = t; }

function spell(s){
  return String(s).split('').map(ch => /\d/.test(ch) ? DIGIT_WORDS[+ch] : ch).join(' ');
}

function parsePhrase(text){
  let t = String(text).toLowerCase().replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
  if(!t) return '';
  t = t.replace(/\b(double|triple)\s+([a-z0-9]+)/g, function(m, w, d){
    const c = (WORD2DIGIT[d] !== undefined) ? WORD2DIGIT[d] : (/^\d$/.test(d) ? d : null);
    if(c === null) return m;
    return w === 'double' ? c + ' ' + c : c + ' ' + c + ' ' + c;
  });
  let digits = '';
  t.split(' ').forEach(function(tk){
    if(/^\d+$/.test(tk)) digits += tk;
    else if(WORD2DIGIT[tk] !== undefined) digits += WORD2DIGIT[tk];
  });
  digits = digits.replace(/\D/g,'');
  return digits.slice(-3);
}

/* ---------- speech out ---------- */
let speechTimer = null;
function say(text){
  if(!state.speak || !CAN_SPEAK || !text) return;
  if(state.recActive) stopRec();
  state.lastSpoken = text;
  state.speaking = true;
  let finished = false;
  function done(){
    if(finished) return;
    finished = true;
    state.speaking = false;
    /* brief window after speech where anything the mic picks up is our own echo */
    state.suppressUntil = Date.now() + 900;
    if(state.listen) setTimeout(function(){ if(state.listen && !state.speaking) startRec(); }, 550);
  }
  try{
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB'; u.rate = 0.95; u.pitch = 1;
    u.onend = done;
    u.onerror = done;
    window.speechSynthesis.speak(u);
    if(speechTimer) clearTimeout(speechTimer);
    /* watchdog: a silent or stuck engine must not keep the mic shut forever */
    speechTimer = setTimeout(done, 8000);
  }catch(e){ done(); }
}

function speakRow(key, cd){
  state.spokenKey = String(key);
  state.spokenAt = Date.now();
  say('M A ' + spell(key) + '. C D ' + spell(cd) + '.');
}

/* ---------- history ---------- */
function histGet(){
  try{ return JSON.parse(localStorage.getItem('cd.hist') || '[]'); }catch(e){ return []; }
}
function histPush(key, cd){
  let h = histGet().filter(function(x){ return x.k !== key; });
  h.unshift({k:key, c:cd, t:Date.now()});
  h = h.slice(0,100);
  try{ localStorage.setItem('cd.hist', JSON.stringify(h)); }catch(e){}
  drawHist();
}
/* wait for typing to settle before recording, so 8-3-1 records MA831 once */
let histTimer = null;
function histQueue(key, cd, immediate){
  if(histTimer){ clearTimeout(histTimer); histTimer = null; }
  if(immediate){ histPush(key, cd); return; }
  histTimer = setTimeout(function(){ histPush(key, cd); }, 650);
}
function timeAgo(t){
  if(!t) return '';
  const d = new Date(t), now = new Date();
  const s = Math.floor((now - d) / 1000);
  if(s < 45) return 'just now';
  if(s < 3600) return Math.floor(s / 60) + 'm ago';
  const hm = d.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'});
  if(d.toDateString() === now.toDateString()) return hm;
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if(d.toDateString() === y.toDateString()) return 'Yesterday ' + hm;
  return d.toLocaleDateString([], {weekday: 'short'}) + ' ' + hm;
}

function drawHist(){
  const h = histGet().slice(0,50);
  if(!h.length){ el.hist.innerHTML = '<div class="empty">Nothing yet</div>'; return; }
  el.hist.innerHTML = h.map(function(x){
    const note = noteFor(x.k);
    return '<div class="hrow" data-k="' + x.k + '"><span class="hl">MA' + x.k + '</span>' +
           '<span class="ht">' + timeAgo(x.t) + '</span>' +
           (note ? '<button class="np" data-nk="' + x.k + '" title="Note">✎</button>' : '') +
           '<span class="hc">' + x.c + '</span><span class="sp">🔊</span></div>';
  }).join('');
  Array.prototype.forEach.call(el.hist.querySelectorAll('.hrow'), function(row){
    row.onclick = function(){ setInput(row.dataset.k); render(true); };
  });
  Array.prototype.forEach.call(el.hist.querySelectorAll('.np'), function(b){
    b.onclick = function(ev){ ev.stopPropagation(); noteOpen(b.dataset.nk); };
  });
}

/* ---------- render ---------- */
function render(spoken){
  const raw = el.input.value.replace(/\D/g,'').slice(0,3);
  el.input.value = raw;
  el.chips.innerHTML = '';
  if(!raw){
    el.out.className = 'out idle'; el.cd.textContent = '—';
    el.sub.textContent = 'Type or say a location number';
    state.key = state.cd = null;
    drawNoteArea();
    return;
  }
  const key = pad3(raw);
  const cd = DATA[key];
  state.key = key;
  if(cd !== undefined){
    state.cd = cd;
    el.out.className = 'out ok';
    el.cd.textContent = cd;
    el.sub.textContent = 'MA' + key;
    histQueue(key, cd, !!spoken);
    drawNoteArea();
    if(spoken) speakRow(key, cd);
    return;
  }
  state.cd = null;
  drawNoteArea();
  el.out.className = 'out miss';
  el.cd.textContent = 'Not on the sheet';
  el.sub.textContent = 'MA' + key + ' isn’t listed';
  const n = parseInt(key,10);
  const near = KEYS.map(Number).filter(function(v){ return Math.abs(v-n) <= 8; })
                    .sort(function(a,b){ return Math.abs(a-n) - Math.abs(b-n); }).slice(0,6);
  if(near.length){
    el.chips.innerHTML = near.map(function(v){
      const k = pad3(v);
      return '<div class="chip" data-v="' + k + '">MA' + k + ' · ' + DATA[k] + '</div>';
    }).join('');
    Array.prototype.forEach.call(el.chips.querySelectorAll('.chip'), function(c){
      c.onclick = function(){ setInput(c.dataset.v); render(true); };
    });
  }
  if(spoken && state.speak) say('M A ' + spell(key) + ' is not on the sheet.');
}

/* ---------- phrase handling ---------- */
function handlePhrase(text){
  const t = String(text).toLowerCase().trim();
  if(!t) return;
  if(state.speaking) return;                     /* never react to our own voice */
  if(Date.now() < state.suppressUntil) return;   /* echo window right after an answer */
  const probe = parsePhrase(t);
  if(probe && probe === state.spokenKey && (Date.now() - state.spokenAt) < 5000){
    return;                                      /* heard our own announcement */
  }
  const hasDigitish = /[0-9]/.test(t) || t.split(' ').some(function(w){ return WORD2DIGIT[w] !== undefined; });
  if(!hasDigitish){
    if(/\b(repeat|again|say again)\b/.test(t)){ if(state.lastSpoken) say(state.lastSpoken); setStatus('Repeating'); return; }
    if(/\b(clear|reset)\b/.test(t)){ setInput(''); render(); setStatus('Cleared'); return; }
    if(/\b(stop|quiet|silence|hush)\b/.test(t)){ setListen(false); setStatus('Listening off'); return; }
    if(/\b(listen|start|go)\b/.test(t)){ setListen(true); return; }
  }
  const digits = parsePhrase(t);
  if(!digits){ setStatus('Didn’t catch a number — try “six oh four”'); return; }
  const now = Date.now();
  const same = (digits === el.input.value && now - (state.lastPhraseAt||0) < 1500);
  state.lastPhraseAt = now;
  setInput(digits);
  render(!same);
  setStatus('Heard “' + t + '”');
}

/* ---------- speech in ---------- */
function startRec(){
  if(!SR) return;
  if(state.speaking) return;   /* mic stays shut until the answer has been spoken */
  if(state.recActive) return;
  try{
    const r = new SR();
    r.lang = 'en-GB'; r.continuous = true; r.interimResults = true; r.maxAlternatives = 1;
    r.onresult = function(e){
      if(state.speaking) return;
      let finalTxt = '', interimTxt = '';
      for(let i = e.resultIndex; i < e.results.length; i++){
        const tr = e.results[i][0].transcript;
        if(e.results[i].isFinal) finalTxt += tr + ' '; else interimTxt += tr + ' ';
      }
      if(interimTxt.trim()) setStatus('“' + interimTxt.trim() + '”');
      if(finalTxt.trim()) handlePhrase(finalTxt.trim());
    };
    r.onerror = function(ev){
      if(ev.error === 'not-allowed' || ev.error === 'service-not-allowed'){
        setListen(false);
        setStatus('Mic blocked — allow microphone for this site, then tap the mic again');
      } else if(ev.error === 'audio-capture'){
        setListen(false); setStatus('No microphone found on this device');
      }
    };
    r.onend = function(){
      state.recActive = false;
      if(state.listen && !state.speaking) setTimeout(function(){ if(state.listen && !state.speaking) startRec(); }, 300);
    };
    state.rec = r;
    r.start();
    state.recActive = true;
    el.mic.classList.add('on');
    el.out.classList.add('listening');
    setStatus('Listening… say a number');
  }catch(e){
    state.recActive = false;
    setStatus('Couldn’t start the mic');
  }
}
function stopRec(){
  try{ if(state.rec) state.rec.stop(); }catch(e){}
  try{ if(state.rec) state.rec.abort && state.rec.abort(); }catch(e){}
  state.recActive = false;
  el.mic.classList.remove('on');
  el.out.classList.remove('listening');
}

/* ---------- toggles ---------- */
async function reqWake(){
  try{ if('wakeLock' in navigator){ state.wake = await navigator.wakeLock.request('screen'); } }catch(e){}
}
function relWake(){ try{ if(state.wake) state.wake.release(); }catch(e){} state.wake = null; }

function setListen(on){
  state.listen = !!on;
  el.tListen.classList.toggle('on', state.listen);
  savePrefs();
  if(state.listen){
    if(!SR){ setStatus('This browser has no voice engine — use the keyboard mic'); return; }
    startRec(); reqWake();
  } else {
    stopRec(); relWake(); setStatus('Listening off');
  }
}

el.tListen.onclick = function(){ setListen(!state.listen); };
el.tSpeak.onclick = function(){
  state.speak = !state.speak;
  el.tSpeak.classList.toggle('on', state.speak);
  if(!state.speak && CAN_SPEAK){ try{ window.speechSynthesis.cancel(); }catch(e){} }
  savePrefs();
};
el.tPad.onclick = function(){
  state.pad = !state.pad;
  el.pad.classList.toggle('show', state.pad);
  el.tPad.classList.toggle('on', state.pad);
  savePrefs();
};

el.mic.onclick = function(){
  if(!SR){ setStatus('No voice engine here — tap the mic on your keyboard instead'); return; }
  if(state.listen){ setListen(false); }
  else { setListen(true); }
};

/* ---------- keypad ---------- */
Array.prototype.forEach.call(el.pad.querySelectorAll('button'), function(b){
  const btnA = b.dataset.a;
  let holdTimer = null, held = false;
  if(btnA === 'del'){
    b.title = 'Tap: delete one digit. Hold: clear all.';
    b.addEventListener('pointerdown', function(){
      held = false;
      holdTimer = setTimeout(function(){ held = true; setInput(''); render(); }, 550);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function(ev){
      b.addEventListener(ev, function(){ if(holdTimer){ clearTimeout(holdTimer); holdTimer = null; } });
    });
  }
  b.onclick = function(){
    if(held){ held = false; return; }
    const d = b.dataset.d, a = b.dataset.a;
    let v = el.input.value.replace(/\D/g,'');
    if(d !== undefined){ v = (v.length >= 3) ? d : (v + d); }
    else if(a === 'del'){ v = v.slice(0,-1); }
    else if(a === 'clear'){ v = ''; }
    setInput(v); render();
    if(v.length === 3){ try{ el.input.setSelectionRange(0, 3); }catch(e){} }
  };
});

/* ---------- misc wiring ---------- */
el.input.addEventListener('input', function(){
  render();
  /* full number: highlight it so the next keystroke types over it */
  if(el.input.value.length === 3){
    try{ el.input.setSelectionRange(0, 3); }catch(e){}
  }
});
el.input.addEventListener('keydown', function(e){
  if(e.key === 'Backspace'){
    e.preventDefault();
    const v = el.input.value;
    const s = el.input.selectionStart, en = el.input.selectionEnd;
    /* a partial selection deletes just that part; the auto-highlight deletes the last digit */
    const nv = (s !== en && !(s === 0 && en === v.length)) ? (v.slice(0, s) + v.slice(en)) : v.slice(0, -1);
    setInput(nv); render();
    try{ el.input.setSelectionRange(el.input.value.length, el.input.value.length); }catch(err){}
    return;
  }
  if(e.key === 'Enter'){ render(true); }
});

/* ---------- floor plan ---------- */
const PLAN = {"image":"./plan.png","w":1800,"h":1300,"points":{"001":[3.57,3.6],"002":[10.71,3.6],"003":[17.86,3.6],"004":[25.0,3.6],"005":[32.14,3.6],"006":[39.29,3.6],"007":[46.43,3.6],"008":[53.57,3.6],"009":[60.71,3.6],"010":[67.86,3.6],"011":[75.0,3.6],"012":[82.14,3.6],"013":[89.29,3.6],"014":[96.43,3.6],"015":[3.57,7.6],"016":[10.71,7.6],"017":[17.86,7.6],"018":[25.0,7.6],"019":[32.14,7.6],"020":[39.29,7.6],"500":[46.43,7.6],"501":[53.57,7.6],"502":[60.71,7.6],"503":[67.86,7.6],"504":[75.0,7.6],"505":[82.14,7.6],"506":[89.29,7.6],"507":[96.43,7.6],"508":[3.57,11.6],"509":[10.71,11.6],"510":[17.86,11.6],"511":[25.0,11.6],"512":[32.14,11.6],"513":[39.29,11.6],"514":[46.43,11.6],"515":[53.57,11.6],"516":[60.71,11.6],"517":[67.86,11.6],"518":[75.0,11.6],"519":[82.14,11.6],"520":[89.29,11.6],"521":[96.43,11.6],"522":[3.57,15.6],"523":[10.71,15.6],"524":[17.86,15.6],"525":[25.0,15.6],"526":[32.14,15.6],"527":[39.29,15.6],"528":[46.43,15.6],"529":[53.57,15.6],"530":[60.71,15.6],"531":[67.86,15.6],"532":[75.0,15.6],"533":[82.14,15.6],"534":[89.29,15.6],"535":[96.43,15.6],"536":[3.57,19.6],"537":[10.71,19.6],"538":[17.86,19.6],"539":[25.0,19.6],"540":[32.14,19.6],"541":[39.29,19.6],"542":[46.43,19.6],"543":[53.57,19.6],"544":[60.71,19.6],"545":[67.86,19.6],"546":[75.0,19.6],"547":[82.14,19.6],"548":[89.29,19.6],"549":[96.43,19.6],"550":[3.57,23.6],"551":[10.71,23.6],"552":[17.86,23.6],"553":[25.0,23.6],"554":[32.14,23.6],"555":[39.29,23.6],"556":[46.43,23.6],"557":[53.57,23.6],"558":[60.71,23.6],"559":[67.86,23.6],"560":[75.0,23.6],"561":[82.14,23.6],"562":[89.29,23.6],"563":[96.43,23.6],"564":[3.57,27.6],"565":[10.71,27.6],"566":[17.86,27.6],"567":[25.0,27.6],"568":[32.14,27.6],"569":[39.29,27.6],"570":[46.43,27.6],"571":[53.57,27.6],"572":[60.71,27.6],"573":[67.86,27.6],"574":[75.0,27.6],"575":[82.14,27.6],"576":[89.29,27.6],"577":[96.43,27.6],"578":[3.57,31.6],"579":[10.71,31.6],"580":[17.86,31.6],"581":[25.0,31.6],"582":[32.14,31.6],"583":[39.29,31.6],"584":[46.43,31.6],"585":[53.57,31.6],"586":[60.71,31.6],"587":[67.86,31.6],"588":[75.0,31.6],"589":[82.14,31.6],"590":[89.29,31.6],"591":[96.43,31.6],"592":[3.57,35.6],"593":[10.71,35.6],"594":[17.86,35.6],"595":[25.0,35.6],"596":[32.14,35.6],"597":[39.29,35.6],"598":[46.43,35.6],"599":[53.57,35.6],"600":[60.71,35.6],"601":[67.86,35.6],"602":[75.0,35.6],"603":[82.14,35.6],"604":[89.29,35.6],"606":[96.43,35.6],"607":[3.57,39.6],"608":[10.71,39.6],"609":[17.86,39.6],"610":[25.0,39.6],"611":[32.14,39.6],"612":[39.29,39.6],"613":[46.43,39.6],"614":[53.57,39.6],"615":[60.71,39.6],"616":[67.86,39.6],"617":[75.0,39.6],"618":[82.14,39.6],"619":[89.29,39.6],"620":[96.43,39.6],"621":[3.57,43.6],"622":[10.71,43.6],"623":[17.86,43.6],"624":[25.0,43.6],"625":[32.14,43.6],"626":[39.29,43.6],"627":[46.43,43.6],"628":[53.57,43.6],"629":[60.71,43.6],"630":[67.86,43.6],"631":[75.0,43.6],"632":[82.14,43.6],"633":[89.29,43.6],"634":[96.43,43.6],"635":[3.57,47.6],"636":[10.71,47.6],"637":[17.86,47.6],"638":[25.0,47.6],"639":[32.14,47.6],"640":[39.29,47.6],"641":[46.43,47.6],"642":[53.57,47.6],"643":[60.71,47.6],"644":[67.86,47.6],"645":[75.0,47.6],"646":[82.14,47.6],"647":[89.29,47.6],"648":[96.43,47.6],"649":[3.57,51.6],"650":[10.71,51.6],"651":[17.86,51.6],"652":[25.0,51.6],"653":[32.14,51.6],"654":[39.29,51.6],"655":[46.43,51.6],"656":[53.57,51.6],"657":[60.71,51.6],"658":[67.86,51.6],"659":[75.0,51.6],"700":[82.14,51.6],"701":[89.29,51.6],"702":[96.43,51.6],"703":[3.57,55.6],"704":[10.71,55.6],"705":[17.86,55.6],"706":[25.0,55.6],"707":[32.14,55.6],"708":[39.29,55.6],"709":[46.43,55.6],"710":[53.57,55.6],"711":[60.71,55.6],"712":[67.86,55.6],"713":[75.0,55.6],"714":[82.14,55.6],"715":[89.29,55.6],"716":[96.43,55.6],"717":[3.57,59.6],"718":[10.71,59.6],"719":[17.86,59.6],"720":[25.0,59.6],"721":[32.14,59.6],"722":[39.29,59.6],"723":[46.43,59.6],"724":[53.57,59.6],"725":[60.71,59.6],"726":[67.86,59.6],"727":[75.0,59.6],"728":[82.14,59.6],"729":[89.29,59.6],"730":[96.43,59.6],"731":[3.57,63.6],"732":[10.71,63.6],"733":[17.86,63.6],"734":[25.0,63.6],"735":[32.14,63.6],"736":[39.29,63.6],"737":[46.43,63.6],"738":[53.57,63.6],"739":[60.71,63.6],"740":[67.86,63.6],"741":[75.0,63.6],"742":[82.14,63.6],"743":[89.29,63.6],"744":[96.43,63.6],"745":[3.57,67.6],"746":[10.71,67.6],"747":[17.86,67.6],"748":[25.0,67.6],"749":[32.14,67.6],"750":[39.29,67.6],"751":[46.43,67.6],"752":[53.57,67.6],"753":[60.71,67.6],"754":[67.86,67.6],"755":[75.0,67.6],"756":[82.14,67.6],"757":[89.29,67.6],"758":[96.43,67.6],"759":[3.57,71.6],"760":[10.71,71.6],"761":[17.86,71.6],"762":[25.0,71.6],"763":[32.14,71.6],"764":[39.29,71.6],"765":[46.43,71.6],"766":[53.57,71.6],"767":[60.71,71.6],"768":[67.86,71.6],"769":[75.0,71.6],"770":[82.14,71.6],"771":[89.29,71.6],"772":[96.43,71.6],"773":[3.57,75.6],"774":[10.71,75.6],"775":[17.86,75.6],"776":[25.0,75.6],"777":[32.14,75.6],"778":[39.29,75.6],"779":[46.43,75.6],"780":[53.57,75.6],"781":[60.71,75.6],"782":[67.86,75.6],"783":[75.0,75.6],"784":[82.14,75.6],"785":[89.29,75.6],"786":[96.43,75.6],"787":[3.57,79.6],"788":[10.71,79.6],"789":[17.86,79.6],"790":[25.0,79.6],"791":[32.14,79.6],"792":[39.29,79.6],"793":[46.43,79.6],"794":[53.57,79.6],"795":[60.71,79.6],"796":[67.86,79.6],"797":[75.0,79.6],"798":[82.14,79.6],"799":[89.29,79.6],"800":[96.43,79.6],"801":[3.57,83.6],"802":[10.71,83.6],"803":[17.86,83.6],"804":[25.0,83.6],"805":[32.14,83.6],"806":[39.29,83.6],"807":[46.43,83.6],"808":[53.57,83.6],"809":[60.71,83.6],"810":[67.86,83.6],"811":[75.0,83.6],"812":[82.14,83.6],"813":[89.29,83.6],"814":[96.43,83.6],"815":[3.57,87.6],"816":[10.71,87.6],"817":[17.86,87.6],"818":[25.0,87.6],"819":[32.14,87.6],"820":[39.29,87.6],"821":[46.43,87.6],"822":[53.57,87.6],"823":[60.71,87.6],"824":[67.86,87.6],"825":[75.0,87.6],"826":[82.14,87.6],"827":[89.29,87.6],"828":[96.43,87.6],"829":[3.57,91.6],"830":[10.71,91.6],"831":[17.86,91.6],"832":[25.0,91.6],"833":[32.14,91.6],"834":[39.29,91.6],"835":[46.43,91.6],"836":[53.57,91.6],"837":[60.71,91.6],"838":[67.86,91.6],"839":[75.0,91.6],"840":[82.14,91.6],"841":[89.29,91.6],"842":[96.43,91.6],"843":[3.57,95.6],"844":[10.71,95.6],"845":[17.86,95.6],"846":[25.0,95.6],"847":[32.14,95.6],"848":[39.29,95.6],"849":[46.43,95.6],"850":[53.57,95.6],"851":[60.71,95.6],"852":[67.86,95.6],"853":[75.0,95.6],"854":[82.14,95.6],"855":[89.29,95.6],"856":[96.43,95.6],"857":[3.57,99.6],"858":[10.71,99.6],"859":[17.86,99.6],"860":[25.0,99.6],"861":[32.14,99.6],"862":[39.29,99.6],"863":[46.43,99.6]},"placeholder":true};
const view = { s: 1, x: 0, y: 0 };

function applyView(){
  el.stage.style.transform = 'translate(' + view.x + 'px,' + view.y + 'px) scale(' + view.s + ')';
  el.stage.style.setProperty('--s', view.s);
  /* shrink with the map when zoomed out, hold size when zoomed in */
  el.stage.style.setProperty('--inv', String(Math.min(1, 1 / view.s)));
  el.stage.classList.toggle('small', view.s < 0.55);
}
function clampS(s){ return Math.min(8, Math.max(0.05, s)); }
function zoomBy(f){
  const rect = el.wrap.getBoundingClientRect();
  const cx = rect.width / 2, cy = rect.height / 2;
  const ns = clampS(view.s * f);
  view.x = cx - (cx - view.x) * (ns / view.s);
  view.y = cy - (cy - view.y) * (ns / view.s);
  view.s = ns;
  applyView();
}
function fitPlan(){
  const rect = el.wrap.getBoundingClientRect();
  const s = Math.min(rect.width / PLAN.w, rect.height / PLAN.h) * 0.98;
  view.s = clampS(s);
  view.x = (rect.width - PLAN.w * view.s) / 2;
  view.y = (rect.height - PLAN.h * view.s) / 2;
  applyView();
}
function focusKey(k){
  const p = PLAN.points[k];
  if(!p) return;
  const rect = el.wrap.getBoundingClientRect();
  /* when the whole plan already fits, panning to a marker would shove it off-centre */
  if(PLAN.w * view.s <= rect.width && PLAN.h * view.s <= rect.height) return;
  view.x = rect.width / 2 - (p[0] / 100) * PLAN.w * view.s;
  view.y = rect.height / 2 - (p[1] / 100) * PLAN.h * view.s;
  applyView();
}

function selectKey(k, spoken){
  Array.prototype.forEach.call(el.markers.querySelectorAll('.mk'), function(m){
    m.classList.toggle('sel', m.dataset.k === k);
  });
  setInput(k); render(!!spoken);
  focusKey(k);
}

function buildPlan(){
  el.stage.style.width = PLAN.w + 'px';
  el.stage.style.height = PLAN.h + 'px';
  const placed = KEYS.filter(function(k){ return PLAN.points[k]; });
  el.markers.innerHTML = placed.map(function(k){
    const p = PLAN.points[k];
    return '<button class="mk" data-k="' + k + '" style="left:' + p[0] + '%;top:' + p[1] + '%">' +
           '<span class="mkl">MA' + k + '</span><span class="mkc">' + DATA[k] + '</span></button>';
  }).join('');
  Array.prototype.forEach.call(el.markers.querySelectorAll('.mk'), function(m){
    m.onclick = function(){ selectKey(m.dataset.k, true); };
  });
  const missing = KEYS.length - placed.length;
  el.planhint.textContent = (PLAN.placeholder
      ? placed.length + ' markers · placeholder layout until the drawing arrives'
      : placed.length + ' locations on the plan' + (missing ? ' · ' + missing + ' not placed yet' : ''));
  el.planimg.onload = fitPlan;
  if(el.planimg.complete) fitPlan(); else setTimeout(fitPlan, 300);

  el.rows.innerHTML = KEYS.map(function(k){
    return '<div class="row" data-k="' + k + '"><span>MA' + k + '</span><b>' + DATA[k] + '</b></div>';
  }).join('');
  Array.prototype.forEach.call(el.rows.querySelectorAll('.row'), function(r){
    r.onclick = function(){ selectKey(r.dataset.k, true); };
  });
}

/* drag / wheel / pinch */
let drag = null, pinch = null, pts = {};
function tdist(t){ const a = t[0], b = t[1]; return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) || 1; }
el.wrap.addEventListener('pointerdown', function(e){
  if(e.target.closest('.mk') || e.target.closest('.zoombar')) return;
  drag = {x: e.clientX - view.x, y: e.clientY - view.y};
  try{ el.wrap.setPointerCapture(e.pointerId); }catch(err){}
});
el.wrap.addEventListener('pointermove', function(e){
  if(!drag) return;
  view.x = e.clientX - drag.x; view.y = e.clientY - drag.y; applyView();
});
el.wrap.addEventListener('pointerup', function(){ drag = null; });
el.wrap.addEventListener('pointercancel', function(){ drag = null; });
el.wrap.addEventListener('wheel', function(e){
  e.preventDefault(); zoomBy(e.deltaY > 0 ? 0.88 : 1.14);
}, {passive: false});
el.wrap.addEventListener('touchstart', function(e){
  if(e.touches.length === 2) pinch = {d: tdist(e.touches), s: view.s};
}, {passive: true});
el.wrap.addEventListener('touchmove', function(e){
  if(pinch && e.touches.length === 2){
    e.preventDefault();
    view.s = clampS(pinch.s * tdist(e.touches) / pinch.d);
    applyView();
  }
}, {passive: false});
el.wrap.addEventListener('touchend', function(){ pinch = null; });

if('ResizeObserver' in window){
  new ResizeObserver(function(){
    if(el.planPanel.classList.contains('show')) fitPlan();
  }).observe(el.wrap);
}
window.addEventListener('resize', function(){
  if(el.planPanel.classList.contains('show')) fitPlan();
});
window.addEventListener('orientationchange', function(){
  setTimeout(function(){ if(el.planPanel.classList.contains('show')) fitPlan(); }, 250);
});

document.getElementById('zin').onclick = function(){ zoomBy(1.25); };
document.getElementById('zout').onclick = function(){ zoomBy(0.8); };
document.getElementById('zfit').onclick = fitPlan;

/* plan / list switch */
function showPanel(which){
  const showing = (which === 'plan' && el.planPanel.classList.contains('show')) ||
                  (which === 'list' && el.listPanel.classList.contains('show'));
  const target = showing ? null : which;   /* same pill again = collapse */
  el.planPanel.classList.toggle('show', target === 'plan');
  el.listPanel.classList.toggle('show', target === 'list');
  document.getElementById('segPlan').classList.toggle('on', target === 'plan');
  document.getElementById('segList').classList.toggle('on', target === 'list');
  if(target === 'plan') setTimeout(fitPlan, 30);
}
document.getElementById('segPlan').onclick = function(){ showPanel('plan'); };
document.getElementById('segList').onclick = function(){ showPanel('list'); };

/* search: location or CD */
el.find.addEventListener('input', function(){
  const q = el.find.value.trim().toLowerCase();
  let firstHit = null;
  Array.prototype.forEach.call(el.markers.querySelectorAll('.mk'), function(m){
    const k = m.dataset.k, c = DATA[k];
    const hit = !q || k.indexOf(q) !== -1 || c === q || c.indexOf(q) === 0;
    m.classList.toggle('dim', !hit);
    m.classList.toggle('hit', !!q && hit);
    if(q && hit && !firstHit) firstHit = k;
  });
  Array.prototype.forEach.call(el.rows.querySelectorAll('.row'), function(r){
    const k = r.dataset.k, c = DATA[k];
    const hit = !q || k.indexOf(q) !== -1 || c === q || c.indexOf(q) === 0;
    r.style.display = hit ? '' : 'none';
  });
  if(q && firstHit){ focusKey(firstHit); }
});
document.getElementById('hclear').onclick = function(){
  try{ localStorage.removeItem('cd.hist'); }catch(e){}
  drawHist();
};

document.addEventListener('visibilitychange', function(){
  if(document.visibilityState === 'visible' && state.listen) reqWake();
  if(document.visibilityState === 'visible') drawHist();
});
setInterval(function(){ if(!document.hidden) drawHist(); }, 30000);

/* ---------- boot ---------- */
loadPrefs();
el.tSpeak.classList.toggle('on', state.speak);
el.tPad.classList.toggle('on', state.pad);
el.pad.classList.toggle('show', state.pad);
drawHist();
el.badge.textContent = KEYS.length + ' rows';

const notes = [];
if(!SR) notes.push('Voice input isn’t available in this browser — on iPhone tap the 🎤 key on the keyboard, or type the number.');
if(!CAN_SPEAK) notes.push('Spoken answers aren’t supported in this browser.');
if(SR && location.protocol !== 'https:' && !/^(localhost|127\.0\.0\.1)$/.test(location.hostname)){
  notes.push('Voice needs HTTPS — open this page over https.');
}
el.note.textContent = notes.join(' ');

buildPlan();

const q = new URLSearchParams(location.search).get('loc');
if(q){ setInput(q); }
render();

if('serviceWorker' in navigator){
  window.addEventListener('load', function(){ navigator.serviceWorker.register('./sw.js').catch(function(){}); });
}

/* ---------- location notes ---------- */
const NOTES_KEY = 'cd.notes';
function notesGet(){ try{ return JSON.parse(localStorage.getItem(NOTES_KEY) || '{}'); }catch(e){ return {}; } }
function notesSave(n){ try{ localStorage.setItem(NOTES_KEY, JSON.stringify(n)); }catch(e){} }
function noteFor(k){ const n = notesGet(); return (n[k] || '').trim(); }
let noteKey = null;

function drawNoteArea(){
  const area = document.getElementById('noteArea');
  if(!area) return;
  const k = state.key;
  if(!k || state.cd === null || state.cd === undefined){ area.innerHTML = ''; return; }
  const txt = noteFor(k);
  if(txt){
    area.innerHTML = '<div class="notecard"><span class="ni">✎</span><span class="nt"></span>' +
                     '<button class="ne" id="noteEditBtn">edit</button></div>';
    area.querySelector('.nt').textContent = txt;
    document.getElementById('noteEditBtn').onclick = function(){ noteOpen(k); };
  } else {
    area.innerHTML = '<button class="noteadd" id="noteAddBtn">＋ Add a note for MA' + k + '</button>';
    document.getElementById('noteAddBtn').onclick = function(){ noteOpen(k); };
  }
}

function noteOpen(k){
  if(!k) return;
  noteKey = k;
  document.getElementById('noteSub').textContent = 'MA' + k + (DATA[k] ? '  ·  CD ' + DATA[k] : '');
  document.getElementById('noteInput').value = noteFor(k);
  document.getElementById('noteModal').classList.add('show');
  setTimeout(function(){ const t = document.getElementById('noteInput'); if(t) t.focus(); }, 140);
}
function noteClose(){
  document.getElementById('noteModal').classList.remove('show');
  noteKey = null;
}
function noteCommit(){
  if(!noteKey) return;
  const v = document.getElementById('noteInput').value.trim();
  const n = notesGet();
  if(v) n[noteKey] = v; else delete n[noteKey];
  notesSave(n);
  const k = noteKey;
  noteClose();
  if(state.key === k) drawNoteArea();
  drawHist();
}

document.getElementById('noteClose').onclick = noteClose;
document.getElementById('noteModal').addEventListener('click', function(e){
  if(e.target.id === 'noteModal') noteClose();
});
document.getElementById('noteSave').onclick = noteCommit;
document.getElementById('noteDelete').onclick = function(){
  if(!noteKey) return;
  document.getElementById('noteInput').value = '';
  noteCommit();
};

/* ---------- CPM calculator ---------- */
const CPM_KEY = 'cd.cpm';
const DOW_SHORT = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

function weekStart(d){
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  x.setDate(x.getDate() - x.getDay());     /* Sunday */
  return x;
}
function ymd(d){ return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }
function cpmStore(){ try{ return JSON.parse(localStorage.getItem(CPM_KEY) || '{}'); }catch(e){ return {}; } }
function cpmSave(){
  try{
    const keys = Object.keys(cpmDb).sort();
    while(keys.length > 260){ delete cpmDb[keys.shift()]; }  /* ~5 years */
    localStorage.setItem(CPM_KEY, JSON.stringify(cpmDb));
  }catch(e){}
}
function weekAvg(vals){
  const v = (vals || []).filter(function(x){ return x !== null && x !== undefined && x !== ''; }).map(Number);
  if(!v.length) return null;
  return v.reduce(function(a,b){ return a+b; }, 0) / v.length;
}
function fmtAvg(a){ return (a === null || a === undefined) ? '—' : String(Math.round(a * 10) / 10); }
function wkLabel(key){
  const d = new Date(key + 'T00:00:00');
  const e = new Date(d.getTime()); e.setDate(e.getDate() + 6);
  const o = {day:'numeric', month:'short'};
  return 'Sun ' + d.toLocaleDateString([], o) + ' – Sat ' + e.toLocaleDateString([], o);
}

const week = weekStart(new Date());
const weekKey = ymd(week);
const cpmDb = cpmStore();
let viewKey = weekKey;

function cpmVals(){
  if(viewKey === weekKey && !Array.isArray(cpmDb[weekKey])) cpmDb[weekKey] = [null,null,null,null,null,null,null];
  return Array.isArray(cpmDb[viewKey]) ? cpmDb[viewKey] : [null,null,null,null,null,null,null];
}
function cpmAverageFor(k){ return weekAvg(Array.isArray(cpmDb[k]) ? cpmDb[k] : []); }
function cpmAverage(){ return cpmAverageFor(weekKey); }

function cpmRenderButton(){
  const avg = cpmAverage();
  const el = document.getElementById('cpmBtnVal');
  el.textContent = fmtAvg(avg);
  el.classList.toggle('none', avg === null);
}

function cpmRenderSheet(){
  const vals = cpmVals();
  const avg = weekAvg(vals);
  const n = vals.filter(function(x){ return x !== null && x !== undefined && x !== ''; }).length;
  document.getElementById('cpmAvg').textContent = fmtAvg(avg);
  document.getElementById('cpmAvgSub').textContent = (avg === null)
    ? 'enter a daily CPM below'
    : 'average · ' + n + ' of 7 days';
  document.getElementById('cpmRange').textContent = wkLabel(viewKey) + (viewKey === weekKey ? '  ·  this week' : '  ·  completed');
  document.getElementById('cpmClear').style.display = (viewKey === weekKey) ? '' : 'none';
}

function cpmBuild(){
  const box = document.getElementById('cpmDays');
  const base = new Date(viewKey + 'T00:00:00');
  const today = new Date().toDateString();
  const vals = cpmVals();
  const ro = (viewKey !== weekKey);
  box.innerHTML = DOW_SHORT.map(function(name, i){
    const d = new Date(base.getTime()); d.setDate(d.getDate() + i);
    const val = vals[i];
    const cls = 'day' + (d.toDateString() === today ? ' today' : '');
    return '<label class="' + cls + '">' +
             '<span class="dl">' + name + '<span class="dd">' + d.getDate() + '</span></span>' +
             '<input data-i="' + i + '" inputmode="numeric" maxlength="3" placeholder="000"' +
               (ro ? ' disabled' : '') + ' value="' + (val === null || val === undefined ? '' : val) + '">' +
           '</label>';
  }).join('');

  Array.prototype.forEach.call(box.querySelectorAll('input'), function(inp){
    inp.addEventListener('input', function(){
      const v = inp.value.replace(/\D/g, '').slice(0, 3);
      inp.value = v;
      const i = Number(inp.dataset.i);
      cpmVals()[i] = (v === '') ? null : Number(v);
      cpmSave();
      cpmRenderSheet();
      cpmRenderButton();
      if(v.length === 3){
        const next = box.querySelector('input[data-i="' + (i + 1) + '"]');
        if(next){ next.focus(); if(next.select) next.select(); } else { inp.blur(); }
      }
    });
    inp.addEventListener('keydown', function(e){ if(e.key === 'Enter') inp.blur(); });
  });
}

function cpmPast(){
  return Object.keys(cpmDb)
    .filter(function(k){ return k < weekKey && cpmAverageFor(k) !== null; })
    .sort(function(a,b){ return a < b ? 1 : -1; })
    .slice(0, 52)
    .map(function(k){ return {k: k, avg: cpmAverageFor(k)}; });
}

function drawWeeks(){
  const box = document.getElementById('wks');
  const list = cpmPast();
  if(!list.length){ box.innerHTML = '<div class="empty">No completed weeks yet</div>'; return; }
  box.innerHTML = list.map(function(w){
    return '<div class="hrow" data-wk="' + w.k + '"><span class="hw">' + wkLabel(w.k) + '</span>' +
           '<span class="hc">' + fmtAvg(w.avg) + '</span><span class="sp">›</span></div>';
  }).join('');
  Array.prototype.forEach.call(box.querySelectorAll('.hrow'), function(r){
    r.onclick = function(){ cpmOpen(r.dataset.wk); };
  });
}

function cpmOpen(k){
  viewKey = (k && cpmDb[k]) ? k : weekKey;
  cpmBuild(); cpmRenderSheet();
  document.getElementById('cpmModal').classList.add('show');
}
function cpmClose(){
  document.getElementById('cpmModal').classList.remove('show');
  viewKey = weekKey;
  cpmRenderButton(); drawWeeks();
}

document.getElementById('cpmBtn').onclick = function(){ cpmOpen(); };
document.getElementById('cpmClose').onclick = cpmClose;
document.getElementById('cpmModal').addEventListener('click', function(e){
  if(e.target.id === 'cpmModal') cpmClose();
});
document.getElementById('cpmClear').onclick = function(){
  cpmDb[weekKey] = [null,null,null,null,null,null,null];
  cpmSave(); cpmBuild(); cpmRenderSheet(); cpmRenderButton(); drawWeeks();
};
document.getElementById('wksClear').onclick = function(){
  Object.keys(cpmDb).forEach(function(k){ if(k < weekKey) delete cpmDb[k]; });
  cpmSave(); drawWeeks();
};
document.addEventListener('keydown', function(e){
  if(e.key === 'Escape'){
    if(document.getElementById('noteModal').classList.contains('show')){ noteClose(); return; }
    cpmClose();
  }
});

cpmRenderButton();
drawWeeks();
drawNoteArea();

window.CD = { parsePhrase: parsePhrase, handlePhrase: handlePhrase, state: state, say: say, startRec: startRec,
              cpm: { average: cpmAverage, vals: cpmVals, key: weekKey, db: cpmDb, open: cpmOpen, close: cpmClose },
              data: DATA, render: render, setListen: setListen, hasSR: !!SR, canSpeak: CAN_SPEAK };
