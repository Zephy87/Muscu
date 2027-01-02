// 1. La liste des exercices : [nom, groupe, type]
// type : "w" = charge, "b" = poids du corps, "t" = durée
const BASE = [
 ["Montées de marche","Endurance","t"],["Vélo fixe","Endurance","t"],
 ["Dips","Haut du corps","b"],["Pompes","Haut du corps","b"],["Tractions","Haut du corps","b"],
 ["Presse","Jambes","w"],["Squats","Jambes","w"],["Fentes","Jambes","w"],
 ["Gainage","Abdos","t"]
];
// Pictogrammes néon, rangés par nom d'origine de l'exercice
const PICTOS = {
 'Montées de marche':'<g class="eq"><path d="M6 94H30V80H52V66H74V52H94"/></g><circle cx="52" cy="13" r="7"/><path d="M50 22L46 46L64 46L62 66M46 46L46 64L38 80M49 29L60 41L70 35M49 29L37 39L42 50"/>',
 'Vélo fixe':'<g class="eq"><circle cx="26" cy="74" r="16"/><circle cx="76" cy="74" r="16"/><path d="M26 74L44 58H68L76 74M44 58L52 74M68 58L64 40H74"/></g><circle cx="52" cy="16" r="7"/><path d="M48 24L38 52L60 54L52 74M46 30L66 40"/>',
 'Dips':'<g class="eq"><path d="M8 52H34M66 52H92M18 52V94M82 52V94"/></g><circle cx="50" cy="16" r="7"/><path d="M50 24V58M50 30L34 38L30 52M50 30L66 38L70 52M50 58L42 74L45 88M50 58L58 74L55 88"/>',
 'Pompes':'<g class="eq"><path d="M6 88H94"/></g><circle cx="82" cy="38" r="7"/><path d="M74 48L44 66L12 84M70 50L55 66L72 84"/>',
 'Tractions':'<g class="eq"><path d="M8 10H92M10 10V4M90 10V4"/></g><circle cx="50" cy="24" r="7"/><path d="M30 10L34 32L50 40L66 32L70 10M50 38V64M50 64L42 78L46 92M50 64L58 78L54 92"/>',
 'Presse':'<g class="eq"><path d="M66 10L94 44M6 52L22 86H48"/></g><circle cx="16" cy="34" r="7"/><path d="M21 43L34 76L47 43L80 28M24 52L40 70"/>',
 'Squats':'<g class="eq"><path d="M8 94H92"/></g><circle cx="60" cy="16" r="7"/><path d="M54 24L36 56L68 66L56 92H68M50 32L82 34"/>',
 'Fentes':'<g class="eq"><path d="M6 94H94"/></g><circle cx="46" cy="12" r="7"/><path d="M46 21V52M46 52L70 62V92H80M46 52L40 84L16 88M46 30L36 48M46 30L58 48"/>',
 'Gainage':'<g class="eq"><path d="M6 84H94"/></g><circle cx="86" cy="48" r="7"/><path d="M76 54L44 64L14 76L12 84M72 56V82H90"/>'
};
const PICTO_DEFAUT = '<circle cx="50" cy="16" r="7"/><path d="M50 24V58M50 32L32 44M50 32L68 44M50 58L36 90M50 58L64 90"/>';
const picto = e => `<svg class="picto" viewBox="0 0 100 100" aria-hidden="true">${PICTOS[e[3] || e[0]] || PICTO_DEFAUT}</svg>`;

// 2. Les options à choisir pour certains exercices
const OPTIONS = {
 "Dips":[["Sans assistance","Avec assistance"]],
 "Tractions":[["Sans assistance","Avec assistance"],["Pronation","Supination"],
   ["Mains serrées","Largeur d’épaules","Mains écartées"],["Bras tendus","Coudes fléchis"]],
 "Pompes":[["Larges","Serrées"]]
};

// Muscles travaillés : p = principaux, s = secondaires
const MUSCLES = ["Pectoraux","Dos","Épaules","Biceps","Triceps","Avant-bras","Abdominaux","Lombaires","Fessiers","Quadriceps","Ischio-jambiers","Mollets"];
const M = (p, s) => ({p:p.split(","), s:s.split(",")});
const MUSCLES_BASE = {
 "Montées de marche":M("Quadriceps,Fessiers","Mollets"),
 "Vélo fixe":M("Quadriceps","Fessiers,Ischio-jambiers,Mollets"),
 "Dips":M("Pectoraux,Triceps","Épaules"),
 "Pompes":M("Pectoraux","Triceps,Épaules,Abdominaux"),
 "Tractions":M("Dos","Biceps,Avant-bras"),
 "Presse":M("Quadriceps,Fessiers","Ischio-jambiers"),
 "Squats":M("Quadriceps,Fessiers","Ischio-jambiers,Abdominaux,Lombaires"),
 "Fentes":M("Quadriceps,Fessiers","Ischio-jambiers,Mollets"),
 "Gainage":M("Abdominaux","Lombaires,Épaules")
};

// 3. La sauvegarde dans le téléphone
const KEY = "muscu-v1";
let data = {custom:[], sessions:[], cur:null, choix:{}};
let lectureOk = true;
try { data = JSON.parse(localStorage.getItem(KEY)) || data; } catch(e) { lectureOk = false; }
function save(){
  if(!lectureOk) return;
  try { localStorage.setItem(KEY, JSON.stringify(data)); }
  catch(e) { alert("Sauvegarde impossible sur cet appareil."); }
}

const app = document.getElementById("app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
// Les exercices de base (moins ceux supprimés, avec tes modifications) + les tiens.
// La 4e valeur garde le nom d'origine, pour conserver les options.
const all = () => BASE.filter(b => !(data.masques || []).includes(b[0]))
  .map(b => [...((data.modifs || {})[b[0]] || b), b[0]]).concat(data.custom);
const nb = v => parseFloat(String(v).replace(",", ".")) || 0;
const jour = t => new Date(t).toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"long"});
function texte(s, type){
  if(type === "t") return mmss(Math.round(s.val * 60)) + (s.repos ? ", repos " + mmss(s.repos) : "");
  let kg = s.kg ? (s.assist ? " (assistance " : " à ") + s.kg + " kg" + (s.assist ? ")" : "") : "";
  return s.val + " rép." + kg + (s.repos ? ", repos " + mmss(s.repos) : "");
}
let retourVers;
function ecran(html){
  document.getElementById("series").innerHTML = ""; app.innerHTML = html; window.scrollTo(0,0);
  retourVers = accueil; document.getElementById("nav").hidden = false;
}
function bouton(id, action){ document.getElementById(id).onclick = action; }
function resume(items){
  return items.map(i => `<div class="box"><b>${esc(i.key)}</b><div class="dim">${i.sets.map(s => esc(texte(s,i.type))).join("<br>")}${i.ressenti ? "<br>Ressenti : " + i.ressenti : ""}</div></div>`).join("");
}

// 4. Le chrono de repos, le son et l'écran allumé
function mmss(t){ return Math.floor(t/60) + ":" + String(t%60).padStart(2,"0"); }
let audio, verrou;
// iOS peut bloquer le son après une mise en veille : on le relance, ou on le recrée
function reveiller(){
  try {
    if(audio && (audio.state === "interrupted" || audio.state === "closed")){ if(audio.state !== "closed") audio.close(); audio = null; }
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if(audio.state !== "running") audio.resume();
  } catch(e) {}
}
document.addEventListener("touchend", reveiller);
function preparer(){
  reveiller();
  allumer();
}
async function allumer(){
  if(!data.cur || (verrou && !verrou.released)) return;
  try { verrou = await navigator.wakeLock.request("screen"); } catch(e) {}
}
document.addEventListener("visibilitychange", () => { if(!document.hidden) allumer(); });
function bip(){
  if(data.muet || !audio) return;
  [0,.3,.6].forEach(d => {
    const o = audio.createOscillator(); o.connect(audio.destination); o.frequency.value = 880;
    o.start(audio.currentTime + d); o.stop(audio.currentTime + d + .2);
  });
}
let sonne = false;
function tic(){
  const rp = data.cur && data.cur.repos;
  document.getElementById("series").className = rp && Date.now() - rp.start >= rp.prevu * 1000 ? "pret" : "";
  const fini = !rp || Date.now() - rp.start > (rp.prevu + 10) * 1000;
  if(rp && Date.now() - rp.start >= rp.prevu * 1000 && !sonne){ sonne = true; bip(); }
  document.getElementById("chrono").hidden = fini;
  if(fini) return;
  const passe = Math.floor((Date.now() - rp.start) / 1000), reste = rp.prevu - passe;
  document.getElementById("temps").textContent = mmss(Math.max(0, reste));
  document.getElementById("info").textContent = reste > 0 ? (rp.entre ? "de repos avant l’exercice suivant" : "de repos avant la série suivante") : "C’est reparti !";
  if(reste > 0) sonne = false;
}
function regler(d){
  const rp = data.cur.repos;
  rp.prevu = Math.max(15, rp.prevu + d); if(rp.entre){ data.pause = data.cur.pause = rp.prevu; }
  else {
    data.duree = data.duree || {}; data.duree[rp.nom] = rp.prevu;
    data.cur.items.forEach(i => i.sets.forEach(x => { if(x.id === rp.id) x.repos = rp.prevu; }));
  }
  save(); tic();
}
document.getElementById("moins").onclick = () => regler(-15);
document.getElementById("plus").onclick = () => regler(15);
setInterval(tic, 250);

// Halo lumineux : dessiné par-dessus, il reste visible même si l'écran change
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("button");
  if(!b) return;
  const z = b.getBoundingClientRect(), l = document.createElement("div");
  l.className = "lueur";
  Object.assign(l.style, {left:z.left+"px", top:z.top+"px", width:z.width+"px", height:z.height+"px"});
  document.body.appendChild(l);
  setTimeout(() => l.remove(), 500);
}, true);

// 5. Les écrans
function accueil(){
  ecran(`<h1>Mon carnet de muscu</h1>
  <button class="go" id="new">${data.cur ? "Reprendre la séance" : "Créer une séance"}</button>
  ${data.cur ? '<button id="autre">Créer une nouvelle séance</button><button id="jeter">Supprimer la séance en cours</button>' : ""}
  <div class="ligne"><button id="cal">Calendrier</button><button id="stats">Statistiques</button></div>
  <button id="gerer">Mes exercices</button>
  <button id="types">Séances types</button>
  <button id="reglages">⚙︎ Paramètres</button>`);
  bouton("new", () => { if(!data.cur){ data.cur = {start:Date.now(), items:[]}; save(); } gestion = false; if(data.cur.guide) suite(); else liste(); });
  if(data.cur){
    bouton("autre", () => {
      if(!confirm("La séance en cours sera rangée dans l’historique. Continuer ?")) return;
      if(data.cur.items.length) data.sessions.push(data.cur);
      data.cur = {start:Date.now(), items:[]}; save(); tic(); gestion = false; liste();
    });
    bouton("jeter", () => {
      if(!confirm("Supprimer définitivement la séance en cours ?")) return;
      data.cur = null; save(); tic(); accueil();
    });
  }
  document.getElementById("nav").hidden = true;
  bouton("types", () => types());
  bouton("reglages", parametres);
  bouton("cal", () => calendrier(new Date()));
  bouton("gerer", () => { gestion = true; liste(); });
  bouton("stats", () => statistiques());

}

function parametres(){
  ecran(`<h1>Paramètres</h1>
  <button id="exp">Exporter ma sauvegarde</button>
  <button id="imp">Restaurer ma sauvegarde</button>
  <input type="file" id="fichier" accept=".json,application/json" hidden>
  <button id="ia">Copier l’historique pour une IA</button>`);
  bouton("ia", exporterIA);
  const fichier = document.getElementById("fichier");
  bouton("imp", () => fichier.click());
  fichier.onchange = async () => {
    try { restaurer(JSON.parse(await fichier.files[0].text())); }
    catch(e) { alert("Ce fichier n’est pas une sauvegarde valide."); }
  };
  bouton("exp", () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], {type:"application/json"}));
    a.download = "muscu-sauvegarde.json"; a.click();
  });
}

// Ajoute le contenu d'une sauvegarde sans rien effacer de ce qui est déjà là
function restaurer(s){
  if(!s || !Array.isArray(s.sessions) || !s.sessions.every(x => Array.isArray(x.items))) throw new Error("format");
  const deja = new Set(data.sessions.concat(data.cur || []).map(x => x.start));
  const nouvelles = s.sessions.filter(x => !deja.has(x.start));
  data.sessions = data.sessions.concat(nouvelles).sort((a,b) => a.start - b.start);
  if(!data.cur && s.cur && !deja.has(s.cur.start)) data.cur = s.cur;
  const noms = new Set(all().map(e => e[0].toLowerCase()));
  data.custom = data.custom.concat((s.custom || []).filter(e => !noms.has(e[0].toLowerCase())));
  ["choix","duree","cible"].forEach(k => data[k] = Object.assign({}, s[k], data[k]));
  data.pause = data.pause || s.pause;
  data.modifs = Object.assign({}, s.modifs, data.modifs);
  data.muscles = Object.assign({}, s.muscles, data.muscles);
  data.types = (data.types || []).concat((s.types || []).filter(t => !(data.types || []).some(x => x.nom === t.nom)));
  data.masques = [...new Set((data.masques || []).concat(s.masques || []))];
  save(); accueil();
  alert(nouvelles.length + " séance(s) ajoutée(s) à l’historique.");
}

// Appui court : ouvrir. Appui d'une demi-seconde : modifier ou supprimer.
function appuiLong(b, ex){
  let minuteur, long = false, x = 0, y = 0;
  const lacher = () => { clearTimeout(minuteur); if(b.classList) b.classList.remove("presse"); };
  b.onpointerdown = e => {
    long = false; x = e.clientX; y = e.clientY;
    if(b.classList) b.classList.add("presse");
    minuteur = setTimeout(() => { long = true; lacher(); menuExercice(ex); }, 500);
  };
  b.onpointermove = e => { if(Math.hypot(e.clientX - x, e.clientY - y) > 10) lacher(); };
  b.onpointerup = b.onpointercancel = b.onpointerleave = lacher;
  b.oncontextmenu = e => e.preventDefault();
  b.onclick = () => { if(!long) exercice(ex); long = false; };
}
function menuExercice(ex){
  const f = document.getElementById("fenetre");
  f.innerHTML = `<div><h2>${esc(ex[0])}</h2><button id="modif">Modifier</button><button id="suppr">Supprimer</button><button id="annule">Annuler</button></div>`;
  f.hidden = false; f.onclick = null;
  bouton("annule", () => { f.hidden = true; });
  bouton("modif", () => formulaire(ex[1], ex));
  bouton("suppr", () => {
    if(!confirm("Supprimer « " + ex[0] + " » de la liste ? Son historique sera conservé.")) return;
    if(ex[3]){ data.masques = (data.masques || []).concat(ex[3]); }
    else data.custom = data.custom.filter(e => e[0] !== ex[0]);
    save(); f.hidden = true; liste();
  });
}
// Un renommage suit dans l'historique, pour que les statistiques restent reliées
function renommer(ancien, neuf){
  data.sessions.concat(data.cur || []).forEach(x => x.items.forEach(i => {
    if(i.name === ancien){ i.name = neuf; i.key = neuf + i.key.slice(ancien.length); }
  }));
  if(data.cur && data.cur.plan) Object.keys(data.cur.plan).forEach(k => {
    if(k === ancien || k.startsWith(ancien + " : ")){ data.cur.plan[neuf + k.slice(ancien.length)] = data.cur.plan[k]; delete data.cur.plan[k]; }
  });
  const remplace = l => l && l.forEach((v,i) => { if(v === ancien) l[i] = neuf; });
  (data.types || []).forEach(t => remplace(t.exos));
  if(data.cur){ remplace(data.cur.guide); remplace(data.cur.finis); }
  ["choix","duree","cible"].forEach(c => { if(data[c] && ancien in data[c]){ data[c][neuf] = data[c][ancien]; delete data[c][ancien]; } });
}
const muscles = nom => (data.muscles || {})[nom] || MUSCLES_BASE[nom] || {p:[], s:[]};
function semaineMuscles(recul){
  const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 - 7 * recul);
  const fin = new Date(d); fin.setDate(fin.getDate() + 7);
  const total = {}, inconnus = new Set();
  seances().filter(x => x.start >= d && x.start < fin).forEach(x => x.items.forEach(i => {
    const m = muscles(i.name);
    if(!m.p.length && !m.s.length) inconnus.add(i.name);
    ["p","s"].forEach(role => m[role].forEach(n => {
      total[n] = total[n] || {p:0, s:0, series:0};
      if(i.type !== "t") total[n][role] += i.sets.reduce((t,v) => t + v.val, 0);
      if(role === "p") total[n].series += i.sets.length;
    }));
  }));
  return {d, total, inconnus};
}
const ICONES = {
  courbe:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 3v18h18M6 16l5-6 4 3 6-7"/></svg>',
  tableau:'<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 4h18v16H3zM3 10h18M3 15h18M10 4v16"/></svg>'
};
function parMuscle(recul = 0){
  const vue = data.vue || "tableau";
  const {d, total, inconnus} = semaineMuscles(recul);
  let corps;
  if(vue === "courbe"){
    const huit = [...Array(8)].map((_,n) => semaineMuscles(recul + 7 - n));
    corps = MUSCLES.filter(m => huit.some(w => w.total[m])).map(m => `<h2>${m}</h2>${courbe(huit.map(w => w.d), huit.map(w => (w.total[m] || {p:0}).p), String)}`).join("")
      || '<p class="dim">Rien sur ces 8 semaines.</p>';
  } else {
    corps = MUSCLES.filter(n => total[n]).sort((a,b) => total[b].p - total[a].p).map(n => `<div class="box"><b>${n}</b> : ${total[n].p} rép.<div class="dim">${total[n].series} série(s) en principal, ${total[n].s} rép. en secondaire</div></div>`).join("") || '<p class="dim">Rien cette semaine.</p>';
  }
  ecran(`<h1>Par muscle</h1>
  <div class="ligne vues">${["tableau","courbe"].map(v => `<button id="v-${v}" aria-label="Affichage ${v}" class="${v === vue ? "repere" : ""}">${ICONES[v]}</button>`).join("")}</div>
  <div class="ligne"><button id="avant" aria-label="Semaine précédente">‹</button><button disabled>${vue === "courbe" ? "Jusqu’au" : "Semaine du"} ${d.toLocaleDateString("fr-FR",{day:"numeric",month:"short"})}</button><button id="apres" aria-label="Semaine suivante" ${recul ? "" : "disabled"}>›</button></div>
  ${corps}
  ${inconnus.size ? `<p class="dim">Muscles à définir (Mes exercices) : ${esc([...inconnus].join(", "))}</p>` : ""}
  <button id="ret">Retour</button>`);
  retourVers = () => statistiques();
  ["tableau","courbe"].forEach(v => bouton("v-" + v, () => { data.vue = v; save(); parMuscle(recul); }));
  bouton("avant", () => parMuscle(recul + 1));
  bouton("apres", () => parMuscle(recul - 1));
}

// Courbe dessinée à la largeur de l'écran
function courbe(dates, valeurs, format){
  const max = Math.max(...valeurs, 1), n = valeurs.length;
  const X = i => n > 1 ? 24 + i * 292 / (n-1) : 170, Y = v => 128 - v / max * 100;
  const court = d => new Date(d).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit"});
  const montre = i => i === 0 || i === n-1 || valeurs[i] === max && valeurs.indexOf(max) === i;
  return `<svg class="courbe box" viewBox="0 0 340 160" role="img" aria-label="Courbe : ${valeurs.map(format).join(", ")}">
  <path d="M10 128H330" stroke="#7A2E8E"/>
  <polyline fill="none" stroke="#FF2BD6" stroke-width="3" points="${valeurs.map((v,i) => X(i) + "," + Y(v)).join(" ")}"/>
  ${valeurs.map((v,i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="#22E9FF"/>${montre(i) ? `<text x="${X(i)}" y="${Y(v)-10}" text-anchor="middle">${format(v)}</text>` : ""}`).join("")}
  <text x="10" y="150">${court(dates[0])}</text>${n > 1 ? `<text x="330" y="150" text-anchor="end">${court(dates[n-1])}</text>` : ""}</svg>`;
}

function nouvelExercice(groupe){ formulaire(groupe); }

function formulaire(groupe, ex){
  const f = document.getElementById("fenetre");
  const defaut = ex ? ex[2] : groupe === "Endurance" ? "t" : groupe === "Jambes" ? "w" : "b";
  const groupes = [...new Set(BASE.concat(all()).map(e => e[1]))];
  const choisis = {};
  if(ex) ["p","s"].forEach(role => muscles(ex[0])[role].forEach(m => choisis[m] = role));
  f.innerHTML = `<div><h2>${ex ? "Modifier l’exercice" : "Nouvel exercice : " + esc(groupe)}</h2><input id="nom" placeholder="Nom de l’exercice" value="${ex ? esc(ex[0]) : ""}">
  ${ex ? `<select id="groupe">${groupes.map(g => `<option ${g === groupe ? "selected" : ""}>${esc(g)}</option>`).join("")}</select>` : ""}
  <select id="type">${[["w","Avec charge"],["b","Poids du corps"],["t","Durée"]].map(t => `<option value="${t[0]}" ${t[0] === defaut ? "selected" : ""}>${t[1]}</option>`).join("")}</select>
  <p class="dim">Muscles : touche une fois pour principal (★), deux fois pour secondaire.</p>
  <div class="grille" style="grid-template-columns:1fr 1fr">${MUSCLES.map(m => `<button data-m="${m}" class="${choisis[m] === "p" ? "repere" : choisis[m] === "s" ? "second" : ""}">${(choisis[m] === "p" ? "★ " : "") + m}</button>`).join("")}</div>
  <button class="go" id="add">${ex ? "Enregistrer" : "Ajouter"}</button><button id="annule">Annuler</button></div>`;
  f.hidden = false;
  f.onclick = e => {
    const b = e.target, m = b.dataset && b.dataset.m;
    if(!m) return;
    choisis[m] = !choisis[m] ? "p" : choisis[m] === "p" ? "s" : "";
    b.className = choisis[m] === "p" ? "repere" : choisis[m] === "s" ? "second" : "";
    b.textContent = (choisis[m] === "p" ? "★ " : "") + m;
  };
  bouton("annule", () => { f.hidden = true; });
  bouton("add", () => {
    const n = document.getElementById("nom").value.trim();
    if(!n) return;
    if(all().some(e => e[0].toLowerCase() === n.toLowerCase() && !(ex && e[0] === ex[0]))) return alert("Cet exercice existe déjà.");
    const type = document.getElementById("type").value;
    if(ex){
      const fiche = [n, document.getElementById("groupe").value, type];
      if(ex[3]){ data.modifs = data.modifs || {}; data.modifs[ex[3]] = fiche; }
      else data.custom = data.custom.map(e => e[0] === ex[0] ? fiche : e);
      if(n !== ex[0]) renommer(ex[0], n);
    } else {
      const supprime = (data.masques || []).find(m => ((data.modifs || {})[m] || [m])[0].toLowerCase() === n.toLowerCase());
      if(supprime) data.masques = data.masques.filter(m => m !== supprime);
      else data.custom.push([n, groupe, type]);
    }
    data.muscles = data.muscles || {};
    data.muscles[n] = {p:MUSCLES.filter(m => choisis[m] === "p"), s:MUSCLES.filter(m => choisis[m] === "s")};
    save(); f.hidden = true; liste();
  });
}

let gestion = false; // true : on gère les exercices, hors séance
function liste(){
  const faits = !gestion && data.cur ? data.cur.items : [];
  const groupes = [...new Set(BASE.concat(all()).map(e => e[1]))];
  ecran(`<h1>${gestion ? "Mes exercices" : "Choisir un exercice"}</h1>
  ${gestion ? '<p class="dim">Touche un exercice pour le modifier ou le supprimer.</p>' : ""}
  ${groupes.map(g => `<h2>${esc(g)}</h2><div class="damier">` + all().map((e,i) => e[1] === g ? `<button data-i="${i}" class="${faits.some(x => x.name === e[0]) ? "fait" : ""}">${picto(e)}<span>${esc(e[0])}${faits.some(x => x.name === e[0]) ? " ✓" : ""}</span></button>` : "").join("") + `<button class="plus" data-plus="${esc(g)}" aria-label="Ajouter un exercice : ${esc(g)}">+</button>`.repeat(all().filter(e => e[1] === g).length % 2 ? 1 : 2) + "</div>").join("")}
  ${faits.length ? "<h2>Dans cette séance</h2>" + faits.map((i,k) => `<button data-suppr="${k}">${esc(i.key)} (${i.sets.length} série(s)) ✕</button>`).join("") : ""}
  ${!gestion && data.cur.guide ? '<button class="go" id="prog">Continuer le programme</button>' : ""}
  ${gestion ? "" : '<button class="go" id="fin">Terminer la séance</button>'}
  <button id="ret">Accueil</button>`);
  app.querySelectorAll("[data-i]").forEach(b => {
    if(gestion) b.onclick = () => menuExercice(all()[b.dataset.i]);
    else appuiLong(b, all()[b.dataset.i]);
  });
  app.querySelectorAll("[data-suppr]").forEach(b => b.onclick = () => {
    if(!confirm("Supprimer cet exercice de la séance ?")) return;
    const [retire] = data.cur.items.splice(Number(b.dataset.suppr), 1);
    if(data.cur.plan) delete data.cur.plan[retire.key];
    if(data.cur.repos && retire.sets.some(x => x.id === data.cur.repos.id)) data.cur.repos = null;
    save(); tic(); liste();
  });
  app.querySelectorAll("[data-plus]").forEach(b => b.onclick = () => nouvelExercice(b.dataset.plus));
  bouton("ret", accueil);
  bouton("fin", terminer);
  if(!gestion && data.cur.guide) bouton("prog", () => suite());
}

let lancerRepos;
function choisirRepos(titre, defaut, sansChrono){
  const f = document.getElementById("fenetre");
  f.innerHTML = `<div><h2>${titre}</h2><div class="grille">${[...Array(20)].map((_,n) => (n+1)*15).map(d => `<button data-d="${d}" ${d === defaut ? 'class="repere"' : ""}>${mmss(d)}</button>`).join("")}</div><button data-d="0">Sans chrono</button></div>`;
  f.hidden = false;
  f.onclick = e => {
    const d = e.target.dataset.d;
    if(d === undefined) return;
    f.hidden = true;
    if(Number(d)) lancerRepos(Number(d)); else if(sansChrono) sansChrono();
  };
}

function exercice(ex, garder){
  const [nom, , type] = ex, y = window.scrollY;
  const origine = ex[3] || nom;
  const opts = OPTIONS[origine] || [];
  const choix = data.choix[nom] || opts.map(o => o[0]);
  const key = opts.length ? nom + " : " + choix.join(", ") : nom;
  const assist = choix.includes("Avec assistance");
  const item = data.cur.items.find(i => i.key === key);
  const avant = data.sessions.slice().reverse().map(s => s.items.find(i => i.key === key && i.type === type)).find(Boolean);
  const faites = item ? item.sets.length : 0;
  const total = Math.max((data.cur.plan || {})[key] || (avant ? avant.sets.length : 3), faites);
  const fini = faites >= total;
  const ancienne = avant && (avant.sets[faites] || avant.sets.at(-1));
  const derniereSaisie = item && item.sets.at(-1);
  let kg = (derniereSaisie || ancienne || {kg:0}).kg || 0;
  const ressenti = type !== "t" && avant && avant.ressenti;
  const bonus = {facile:2, normal:1, difficile:0}[ressenti] || 0;
  const repere = Math.min(60, Math.round((ancienne || derniereSaisie || {val:10}).val) + (ancienne ? bonus : 0));
  const guide = data.cur.guide, rang = guide ? guide.indexOf(nom) : -1;
  const repos = (data.duree || {})[nom] || 90;
  const u = origine === "Gainage" ? 1 : 60;
  const cible = (data.cible || {})[nom] || (u === 1 ? 60 : 600);
  const durees = [...Array(u === 1 ? 20 : 60)].map((_,n) => (n+1) * (u === 1 ? 15 : 60));
  const charges = [...new Set([...Array(31).keys(), ...[...Array(121)].map((_,n) => n * 2.5), kg])].sort((a,b) => a-b);
  const roue = (nomRoue, valeurs, choisi, texteDe) => `<div class="roue" id="r-${nomRoue}">${valeurs.map(v => `<button data-${nomRoue}="${v}" ${v === choisi ? 'class="repere" data-c="1"' : ""}>${texteDe ? texteDe(v) : String(v).replace(".", ",")}</button>`).join("")}</div>`;
  const nombres = n => [...Array(n)].map((_,i) => i+1);
  const dessine = () => exercice(ex, true);
  ecran(`<h1>${esc(nom)}</h1>
  ${rang >= 0 ? `<p class="dim">${esc(data.cur.type)} : exercice ${rang+1} sur ${guide.length}</p>` : ""}
  ${ressenti ? `<p class="dim">La dernière fois : ${ressenti}. Répétitions proposées : ${repere}.</p>` : ""}
  ${opts.map((o,n) => `<select data-o="${n}" aria-label="Option ${n+1}">${o.map(v => `<option ${v === choix[n] ? "selected" : ""}>${v}</option>`).join("")}</select>`).join("")}
  <div class="box"><b>Dernière fois</b><div class="dim">${avant ? avant.sets.map(s => esc(texte(s,type))).join("<br>") : "Première fois pour cette variante."}</div></div>
  <h2>Nombre de séries</h2>${roue("nbs", nombres(12).filter(n => n >= faites), total)}
  ${fini ? `<p>Les ${total} séries sont faites. Bravo !</p>` : `<h2>Série ${faites+1} sur ${total}</h2>
    ${type === "t" ? `<label>Temps visé (min:s)<select id="cible">${[...new Set([...durees, cible])].sort((a,b) => a-b).map(v => `<option value="${v}" ${v === cible ? "selected" : ""}>${mmss(v)}</option>`).join("")}</select></label>
      <button id="go">Démarrer le chrono de l’exercice</button>
      <label>${u === 1 ? "Durée tenue (secondes)" : "Durée (minutes)"}<input id="val" inputmode="decimal" placeholder="À remplir"></label>
      <button class="go" id="ok">Série terminée</button>`
    : `<h2>${assist ? "Assistance (kg)" : "Charge (kg)"}</h2>${roue("kg", charges, kg)}
      <h2>Répétitions</h2>${roue("r", nombres(60), repere)}`}`}
  ${item ? item.sets.map((s,n) => `<button data-s="${n}">Série ${n+1} : ${esc(texte(s,type))} ✕</button>`).join("") : ""}
  <h2>Repos : touche une durée pour lancer le chrono</h2>${roue("repos", nombres(20).map(n => n*15), repos, mmss)}
  <button id="son">Son de fin de repos : ${data.muet ? "coupé" : "activé"}</button>
  ${rang >= 0 && !fini ? '<button id="passer">Passer cet exercice</button>' : ""}
  <button id="ret" ${fini ? 'class="go suite"' : ""}>${fini ? "Passer à l’exercice suivant" : "Revenir au menu"}</button>`);
  document.getElementById("series").innerHTML = nombres(total).map(n =>
    `<span class="${n <= faites ? "faite" : n === faites+1 ? "encours" : ""}" aria-label="Série ${n}${n <= faites ? " faite" : ""}">${n <= faites ? "✓" : n}</span>`).join("");
  retourVers = liste;
  if(garder) window.scrollTo(0, y);
  if(rang >= 0 && !fini) bouton("passer", () => { fait(nom); suite(); });
  const chaque = (attr, f) => app.querySelectorAll("[data-" + attr + "]").forEach(x => x.onclick = () => f(x.dataset[attr], x));
  app.querySelectorAll("[data-o]").forEach(sel => sel.onchange = () => {
    choix[sel.dataset.o] = sel.value; data.choix[nom] = choix.slice(); save(); dessine();
  });
  chaque("nbs", v => { data.cur.plan = data.cur.plan || {}; data.cur.plan[key] = Number(v); save(); dessine(); });
  chaque("kg", (v, x) => {
    kg = Number(v);
    app.querySelectorAll("[data-kg]").forEach(z => z.className = z === x ? "repere" : "");
  });
  const valider = val => {
    if(val <= 0) return;
    preparer();
    let it = item;
    if(!it){ it = {name:nom, key, type, sets:[]}; data.cur.items.push(it); }
    it.sets.push({id:Date.now(), val, kg: type === "t" ? 0 : kg, assist, repos:0});
    data.cur.repos = null; save(); tic(); dessine();
    const dernierTour = it.sets.length >= total;
    const repo = () => choisirRepos(dernierTour ? "Repos avant l’exercice suivant" : "Temps de repos", dernierTour ? data.pause || 120 : repos, dernierTour ? () => demanderRessenti(it, dessine) : null);
    if(dernierTour) fait(nom);
    repo();
  };
  chaque("r", v => valider(Number(v)));
  lancerRepos = v => {
    const d = Number(v), dernier = item && item.sets.at(-1);
    preparer();
    if(fini) data.pause = d; else { data.duree = data.duree || {}; data.duree[nom] = d; }
    if(dernier && !fini) dernier.repos = d;
    data.cur.repos = {id: dernier ? dernier.id : 0, nom, start:Date.now(), entre:fini, prevu:d};
    save(); sonne = false; if(!fini){ dessine(); tic(); return; }
    const aller = () => { suite(nom); tic(); };
    tic();
    if(item && !item.ressenti) demanderRessenti(item, aller); else aller();
  };
  chaque("repos", lancerRepos);
  chaque("s", n => {
    if(!confirm("Supprimer cette série ?")) return;
    item.sets.splice(Number(n), 1);
    if(!item.sets.length) data.cur.items.splice(data.cur.items.indexOf(item), 1);
    save(); dessine();
  });
  bouton("son", () => { data.muet = !data.muet; save(); reveiller(); bip(); dessine(); });
  if(type === "t" && !fini){
    document.getElementById("cible").onchange = e => {
      data.cible = data.cible || {}; data.cible[nom] = Number(e.target.value); save(); dessine();
    };
    let debut = 0, t;
    bouton("go", () => {
      preparer(); data.cur.repos = null; tic();
      const b = document.getElementById("go"), champ = document.getElementById("val");
      if(debut){ clearInterval(t); debut = 0; b.textContent = "Recommencer le chrono"; return; }
      debut = Date.now();
      const maj = () => {
        if(!b.isConnected){ clearInterval(t); return; }
        const sec = Math.min(cible, Math.floor((Date.now() - debut) / 1000));
        b.textContent = "Arrêter : " + mmss(cible - sec) + " restant";
        champ.value = Math.round(sec / u * 10) / 10;
        if(sec >= cible){ clearInterval(t); debut = 0; bip(); b.textContent = "Temps atteint !"; }
      };
      t = setInterval(maj, 250); maj();
    });
    bouton("ok", () => valider(nb(document.getElementById("val").value) / (60 / u)));
  }
  bouton("ret", () => {
    if(!fini) return liste();
    const aller = () => { fait(nom); suite(nom); };
    if(item && !item.ressenti) demanderRessenti(item, aller); else aller();
  });
  app.querySelectorAll(".roue").forEach(el => {
    const c = el.querySelector("[data-c]");
    if(c) el.scrollLeft = c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2;
  });
}

const seances = () => data.sessions.concat(data.cur && data.cur.items.length ? [data.cur] : []);
const pluriel = n => n + (n > 1 ? " séances" : " séance");

function calendrier(mois, choisi){
  const an = mois.getFullYear(), m = mois.getMonth();
  const duJour = d => seances().filter(x => new Date(x.start).toDateString() === d.toDateString());
  const decalage = (new Date(an, m, 1).getDay() + 6) % 7; // la semaine commence le lundi
  const jours = new Date(an, m+1, 0).getDate();
  let cases = ["L","M","M","J","V","S","D","Sem."].map(j => `<span class="dim">${j}</span>`).join("");
  for(let l = 0; l*7 < decalage + jours; l++){
    let semaine = 0;
    for(let c = 0; c < 7; c++){
      const d = new Date(an, m, l*7 + c - decalage + 1), n = duJour(d).length;
      semaine += n;
      cases += d.getMonth() !== m ? "<span></span>" : `<button data-j="${d.getDate()}" class="${n ? "fait" : ""} ${d.toDateString() === new Date().toDateString() ? "auj" : ""}">${d.getDate()}</button>`;
    }
    cases += `<b>${semaine || "·"}</b>`;
  }
  const total = seances().filter(x => { const d = new Date(x.start); return d.getFullYear() === an && d.getMonth() === m; }).length;
  ecran(`<h1>Calendrier</h1>
  <div class="ligne"><button id="avant" aria-label="Mois précédent">‹</button><button disabled>${mois.toLocaleDateString("fr-FR",{month:"long",year:"numeric"})}</button><button id="apres" aria-label="Mois suivant">›</button></div>
  <p>${pluriel(total)} ce mois-ci</p><div class="cal">${cases}</div>
  ${choisi ? `<h2>${jour(choisi)}</h2>` + (duJour(choisi).map((x,n) => `<section class="seance"><h2>Séance ${n+1} · ${new Date(x.start).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})}${x.type ? " · " + esc(x.type) : ""}</h2>` + x.items.map((i,k) => resume([i]) + `<button data-supx="${x.start}-${k}">Supprimer ${esc(i.key)}</button>`).join("") + (x.note ? `<p>« ${esc(x.note)} »</p>` : "") + `<button data-sup="${x.start}">Supprimer toute la séance</button></section>`).join("") || '<p class="dim">Pas de séance ce jour-là.</p>') : ""}
  <button class="go" id="ret">Accueil</button>`);
  bouton("avant", () => calendrier(new Date(an, m-1, 1)));
  bouton("apres", () => calendrier(new Date(an, m+1, 1)));
  bouton("ret", accueil);
  const supprimer = (debut, k) => {
    if(!confirm(k === undefined ? "Supprimer cette séance ?" : "Supprimer cet exercice de la séance ?")) return;
    const x = seances().find(z => z.start === debut) || data.cur;
    if(k !== undefined) x.items.splice(k, 1);
    if(k === undefined || !x.items.length){
      if(x === data.cur){ data.cur = null; tic(); } else data.sessions.splice(data.sessions.indexOf(x), 1);
    }
    save(); calendrier(mois, choisi);
  };
  app.querySelectorAll("[data-sup]").forEach(b => b.onclick = () => supprimer(Number(b.dataset.sup)));
  app.querySelectorAll("[data-supx]").forEach(b => b.onclick = () => supprimer(...b.dataset.supx.split("-").map(Number)));
  app.querySelectorAll("[data-j]").forEach(b => b.onclick = () => calendrier(mois, new Date(an, m, Number(b.dataset.j))));
}

function statistiques(cle, mesure){
  const tous = seances().slice().sort((a,b) => a.start - b.start);
  const cles = [...new Set(tous.flatMap(x => x.items.map(i => i.key)))].sort();
  if(!cles.length){
    ecran(`<h1>Statistiques</h1><p>Enregistre une première séance pour voir tes progrès.</p><button class="go" id="ret">Accueil</button>`);
    return bouton("ret", accueil);
  }
  cle = cles.includes(cle) ? cle : cles[0];
  const points = tous.flatMap(x => x.items.filter(i => i.key === cle).map(i => ({date:x.start, type:i.type, sets:i.sets})));
  const somme = (p, f) => p.sets.reduce((t,v) => t + f(v), 0);
  const assist = points.some(p => p.sets.some(v => v.assist));
  const temps = points[0].type === "t";
  const mesures = temps ? [["Durée totale", p => somme(p, v => v.val)], ["Meilleure durée", p => Math.max(...p.sets.map(v => v.val))]]
    : [["Répétitions totales", p => somme(p, v => v.val)], ["Meilleure série", p => Math.max(...p.sets.map(v => v.val))]];
  if(!temps && assist) mesures.unshift(["Assistance la plus basse (kg)", p => Math.min(...p.sets.map(v => v.kg))]);
  else if(!temps && points.some(p => p.sets.some(v => v.kg))) mesures.unshift(["Charge max (kg)", p => Math.max(...p.sets.map(v => v.kg))], ["Volume soulevé (kg)", p => somme(p, v => v.val * v.kg)]);
  mesure = mesure < mesures.length ? mesure : 0;
  const valeurs = points.map(mesures[mesure][1]);
  const max = Math.max(...valeurs, 1);
  const format = v => temps ? mmss(Math.round(v * 60)) : String(Math.round(v * 10) / 10).replace(".", ",");
  const ecart = valeurs.at(-1) - valeurs[0];
  const semaines = [...Array(8)].map((_,n) => {
    const d = new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate() - (d.getDay() + 6) % 7 - 7 * (7-n));
    const fin = new Date(d); fin.setDate(fin.getDate() + 7);
    return {date:d, n:tous.filter(x => x.start >= d && x.start < fin).length};
  });
  ecran(`<h1>Statistiques</h1>
  <button id="musc">Répétitions par muscle</button>
  <select id="exo" aria-label="Exercice">${cles.map(k => `<option ${k === cle ? "selected" : ""}>${esc(k)}</option>`).join("")}</select>
  <select id="mes" aria-label="Mesure">${mesures.map((x,n) => `<option value="${n}" ${n === mesure ? "selected" : ""}>${x[0]}</option>`).join("")}</select>
  <p>${points.length < 2 ? "Encore une séance sur cet exercice pour comparer." : "Depuis la première fois : " + (ecart < 0 ? "−" : "+") + format(Math.abs(ecart))}</p>
  ${courbe(points.slice(-10).map(p => p.date), valeurs.slice(-10), format)}
  <h2>Séances par semaine</h2>
  ${courbe(semaines.map(w => w.date), semaines.map(w => w.n), String)}
  <button id="ret">Accueil</button>`);
  bouton("musc", () => parMuscle(0));
  document.getElementById("exo").onchange = e => statistiques(e.target.value, 0);
  document.getElementById("mes").onchange = e => statistiques(cle, Number(e.target.value));
  bouton("ret", accueil);
}

function fait(nom){
  if(data.cur.guide && !data.cur.finis.includes(nom)){ data.cur.finis.push(nom); save(); }
}
let finTransition;
function transition(precedent, ex){
  const t = document.getElementById("transition"), guide = data.cur.guide;
  const avant = data.sessions.slice().reverse().map(x => x.items.find(i => i.name === ex[0])).find(Boolean);
  t.innerHTML = `<div class="a avant"><div style="font-size:72px">✓</div><div style="font-family:Orbitron,sans-serif;font-size:32px">${esc(precedent)}</div><div>terminé, bien joué</div></div>
  <div class="trait"></div><div class="a titre">EXERCICE SUIVANT</div><div class="a nom">${esc(ex[0])}</div>
  <div class="a infos"><div class="etapes">${guide.map((n,i) => `<i class="${data.cur.finis.includes(n) ? "faite" : n === ex[0] ? "encours" : ""}"></i>`).join("")}</div>
  <div>${guide.indexOf(ex[0]) + 1} sur ${guide.length}</div>
  <p class="dim">${avant ? "Dernière fois : " + esc(texte(avant.sets[0], avant.type)) : "Première fois"}</p></div>`;
  t.hidden = false;
  clearTimeout(finTransition);
  const fermer = () => { clearTimeout(finTransition); t.hidden = true; };
  t.onclick = fermer; // un toucher passe l'animation
  finTransition = setTimeout(fermer, 5000);
}
function suite(precedent){
  if(!data.cur || !data.cur.guide) return liste();
  const ex = data.cur.guide.filter(n => !data.cur.finis.includes(n)).map(n => all().find(e => e[0] === n)).find(Boolean);
  if(ex){ exercice(ex); if(typeof precedent === "string") transition(precedent, ex); } else terminer();
}
function demanderRessenti(item, apres){
  const f = document.getElementById("fenetre");
  f.innerHTML = `<div><h2>Cet exercice était…</h2><button data-res="facile">Facile</button><button data-res="normal">Normal</button><button data-res="difficile">Difficile</button></div>`;
  f.hidden = false;
  f.onclick = e => {
    const v = e.target.dataset.res;
    if(!v) return;
    item.ressenti = v; save(); f.hidden = true; apres();
  };
}
function terminer(){
  const vide = !data.cur.items.length;
  ecran(`<h1>Fin de séance</h1>
  <label>Tes impressions<textarea id="note" rows="5" placeholder="Forme, douleurs, motivation…">${esc(data.cur.note || "")}</textarea></label>
  <button class="go" id="valide">${vide ? "Quitter sans enregistrer" : "Enregistrer la séance"}</button>`);
  retourVers = liste;
  document.getElementById("note").oninput = e => { data.cur.note = e.target.value; save(); };
  bouton("valide", () => {
    data.cur.repos = null; const s = data.cur; data.cur = null; tic(); if(verrou) verrou.release();
    if(s.items.length){ s.end = Date.now(); data.sessions.push(s); }
    save(); recap(s);
  });
}

function types(){
  const liste_t = data.types || [];
  ecran(`<h1>Séances types</h1>
  ${liste_t.map((t,n) => `<div class="box"><b>${esc(t.nom)}</b><div class="dim">${esc(t.exos.join(", "))}</div>
    <button class="go" data-go="${n}">Démarrer</button><div class="ligne"><button data-mod="${n}">Modifier</button><button data-del="${n}">Supprimer</button></div></div>`).join("") || '<p class="dim">Aucune séance type pour l’instant.</p>'}
  <button id="neuf">Nouvelle séance type</button>`);
  const chaque = (a, f) => app.querySelectorAll("[data-" + a + "]").forEach(b => b.onclick = () => f(Number(b.dataset[a])));
  chaque("go", n => {
    if(data.cur && !confirm("La séance en cours sera rangée dans l’historique. Continuer ?")) return;
    if(data.cur && data.cur.items.length) data.sessions.push(data.cur);
    data.cur = {start:Date.now(), items:[], guide:liste_t[n].exos.slice(), finis:[], type:liste_t[n].nom};
    gestion = false; save(); tic(); suite();
  });
  chaque("mod", n => editer(n));
  chaque("del", n => { if(confirm("Supprimer cette séance type ?")){ data.types.splice(n, 1); save(); types(); } });
  bouton("neuf", () => editer(liste_t.length));
}
function editer(n){
  const t = (data.types || [])[n] || {nom:"", exos:[]};
  let nom = t.nom; const exos = t.exos.slice();
  const dessine = () => {
    const y = window.scrollY;
    ecran(`<h1>Séance type</h1><input id="tnom" placeholder="Nom (ex. Haut du corps)" value="${esc(nom)}">
    <p class="dim">Touche les exercices dans l’ordre voulu.</p>
    <div class="damier">${all().map((e,i) => { const k = exos.indexOf(e[0]); return `<button data-t="${i}" class="${k >= 0 ? "fait" : ""}">${picto(e)}<span>${k >= 0 ? (k+1) + ". " : ""}${esc(e[0])}</span></button>`; }).join("")}</div>
    <button class="go" id="garde">Enregistrer</button>`);
    retourVers = types; window.scrollTo(0, y);
    document.getElementById("tnom").oninput = e => { nom = e.target.value; };
    app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => {
      const x = all()[b.dataset.t][0], k = exos.indexOf(x);
      if(k >= 0) exos.splice(k, 1); else exos.push(x);
      dessine();
    });
    bouton("garde", () => {
      if(!nom.trim() || !exos.length) return alert("Donne un nom et choisis au moins un exercice.");
      data.types = data.types || []; data.types[n] = {nom:nom.trim(), exos}; save(); types();
    });
  };
  dessine();
}

// Historique lisible, à coller dans une IA
function historiqueIA(){
  return "Analyse ma progression en musculation et donne-moi des recommandations prudentes. Charges en kg ; avec assistance, moins de kg signifie un progrès.\n" +
    seances().slice().sort((a,b) => a.start - b.start).map(x => "\n## " + new Date(x.start).toLocaleDateString("fr-FR") + (x.note ? "\nImpressions : " + x.note : "") +
      x.items.map(i => "\n- " + i.key + " (muscles : " + (muscles(i.name).p.join(", ") || "non définis") + ") : " + i.sets.map(v => texte(v, i.type)).join(" ; ") + (i.ressenti ? " | ressenti : " + i.ressenti : "")).join("")).join("\n");
}
async function exporterIA(){
  const t = historiqueIA();
  try { await navigator.clipboard.writeText(t); alert("Historique copié : colle-le dans ton IA."); }
  catch(e) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([t], {type:"text/plain"})); a.download = "muscu-historique.txt"; a.click();
  }
}
document.getElementById("navaccueil").onclick = () => accueil();
document.getElementById("navretour").onclick = () => retourVers();

function recap(s){
  const min = Math.round((Date.now() - s.start) / 60000);
  ecran(`<h1>Séance terminée</h1><p>${min} min, ${s.items.length} exercice(s). Bravo !</p>${resume(s.items)}${s.note ? `<p>« ${esc(s.note)} »</p>` : ""}<button class="go" id="ret">Accueil</button>`);
  bouton("ret", accueil);
}
accueil();

// Mode hors ligne
if("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
