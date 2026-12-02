import { ALE_BETA, ALE_BETA_LABEL, ALE_BETA_CARDS, ALE_BETA_BOSSES } from '../content/ale-beta.js';
import { aleFamiliarDiscount } from '../engine/ale-effects.js';
import { Client, type Room } from '@colyseus/sdk';
import type { CardInstance, GameAction, PlayerView } from '../shared/game.js';
import { BOT_NAMES, isAutomaticAuthorPreset, TOM_NO_ARTIFACTS } from '../shared/game.js';
import type { CreateOptions, LobbyAction, RoomListing, RoomView, SessionProfile } from '../shared/protocol.js';
import { CARD_DEFINITIONS, PRESET } from '../content/catalog.js';
import { ORIGINAL_ASSETS } from '../content/original-assets.js';
import { bossArena, challengePanel, challengeActionLabel, challengePentagonBadge, updateChallengeClock } from './challenge-ui.js';
import { authorDemonsPage, authorDemonInspection, handleAuthorDemonFilter, resetAuthorDemonFilters } from './author-demons-ui.js';
import { cardArtworkMarkup, cardFaceMarkup, cardPileMarkup, cardPresentationFromDefinition, effectTextMarkup } from './card-presentation.js';
import { pendingEffectPanel } from './effect-ui.js';
import { AUTHOR_PLAYTEST_DEMON_IDS, TOM_NO_ARTIFACTS_DEMON_IDS, TOM_NO_ARTIFACTS_SUPPLY_IDS } from '../content/author-playtest.js';
import { artifactAdjustedDemon, adjustedSummonDefinition, paysElement, resourceValue, validatePayment } from '../engine/payments.js';
import { preferredSummonSlot } from './summon-slot.js';
import { tributeCatalogMarkup } from './tribute-catalog.js';
import { AUTHOR_TRIBUTE_CARDS } from '../content/author-tributes.js';
import './style.css';
import './card-theme.css';
import { MovePresenter, phaseDurations, type Pace, type PresentationFrame } from './move-presentation.js';
import { MovePresentationDOM } from './move-presentation-dom.js';
import './move-presentation.css';
import { arrangeGameLayout, openRequiredGameMenu, positionGameMenus } from './game-layout.js';
import { moveEventText, moveMessages } from './move-messages.js';
import './game-layout.css';

type Page = 'home' | 'create' | 'manual' | 'browse' | 'profile' | 'help' | 'originals' | 'demons';
let forcedEntryChoice: { sourceCardId: string; slot: number } | undefined;
type Modal = {type:'card';card:CardInstance;selectedPaymentIds:string[];selectedSlot?:number;useFamiliar?:boolean} | {type:'pile';playerId:string;slot:number} | {type:'original';id:string} | {type:'author-demon';id:string} | {type:'discard'} | null;
const app = document.querySelector<HTMLDivElement>('#app')!;
const esc = (value:unknown):string => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const difficulty = (d?:string) => ({easy:'Facile',medium:'Medio',hard:'Difficile'}[d ?? ''] ?? 'Medio');
const storage = {get:(key:string)=>{try{return localStorage.getItem(key)}catch{return null}},set:(key:string,value:string)=>{try{localStorage.setItem(key,value)}catch{}}};
async function enterFullscreen():Promise<void>{
  if(document.fullscreenElement||!document.documentElement.requestFullscreen)return;
  try{await document.documentElement.requestFullscreen()}catch{/* Il rifiuto del browser non blocca la partita. */}
}
async function toggleFullscreen():Promise<void>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await enterFullscreen()}catch{/* Controllo facoltativo. */}
}
function addFullscreenControl():void{
  const controls=app.querySelector<HTMLElement>('.game-actions>div');
  if(!controls)return;
  const button=document.createElement('button');
  button.className='small quiet fullscreen-toggle';
  button.dataset.action='fullscreen';
  button.textContent=`${document.fullscreenElement?'Esci':'Entra'} schermo intero`;
  const leave=controls.querySelector('[data-action="leave"]');
  controls.insertBefore(button,leave);
}
const gameModes = {
  ale: {
    page: 'create', presetId: ALE_BETA, label: ALE_BETA_LABEL,
    deck: '55 Demoni e 5 folletti illustrati in copia unica, 5 Famigli, uno per elemento, 10 Boss del PDF e 73 Tributi.',
    rules: 'Nuove carte del 15 novembre, effetti automatici. Un Famiglio iniziale del tuo elemento e abilità dei Boss conquistati. Da 2 a 5 Magisti, anche con bot.',
    preview: ['ale-sprite-lenghelo', 'ale-sprite-bannik', 'ale-sprite-leprecauno'],
  },
  create: {
    page: 'create',
    presetId: 'author-playtest',
    label: 'Tom Beta',
    deck: `${AUTHOR_TRIBUTE_CARDS.length} Tributi, una copia per Demone e 2 carte Fato.`,
    rules: 'Effetti e sfide gestiti dal motore. Da 2 a 5 Magisti, anche con bot.',
    preview: ['author-magic-hocus', 'author-magic-karma', 'author-magic-venerare'],
  },
  manual: {
    page: 'manual',
    presetId: 'author-manual',
    label: 'Tavolo manuale',
    deck: `${AUTHOR_TRIBUTE_CARDS.length} Tributi, una copia per Demone e 2 carte Fato.`,
    rules: 'Puoi spostare le carte e gestire il Boss direttamente. Da 1 a 5 Magisti umani.',
    preview: ['author-artifact-succo-di-demone', 'author-artifact-sfera-cristallo', 'author-artifact-abadir'],
  },
  noArtifacts: {
    page: 'create',
    presetId: TOM_NO_ARTIFACTS,
    label: 'tom- no manufatti',
    deck: `${TOM_NO_ARTIFACTS_SUPPLY_IDS.length} Tributi e ${TOM_NO_ARTIFACTS_DEMON_IDS.length} identità Demone in copia unica. Esclusi i Manufatti e i cinque folletti.`,
    rules: 'Stesse regole di Tom Beta, da 2 a 5 Magisti, anche con bot.',
    preview: ['author-magic-pranayama', 'author-magic-geomanzia', 'author-magic-abracadabra'],
  },
} as const;
const modeKeys = ['create', 'ale', 'manual', 'noArtifacts'] as const;
let selectedMode: keyof typeof gameModes = 'create';
let page:Page = 'home', profile:SessionProfile | null = null, view:RoomView | null = null;
let room:Room | null = null, listings:RoomListing[] = [], modal:Modal = null, error = '', busy = true, disconnected = false, intentionalLeave = false;
let reconnectAttempts = 0, reconnectTimer:ReturnType<typeof setTimeout> | undefined;
let connectionGeneration = 0, rememberedRoom:string|null = null;
let presentationEnd = 0, narrationBusy = false, narrativeText = 'Il circolo è in attesa del primo movimento.', ackVersion = -1, pendingCommand = false;
let presentationFrame: PresentationFrame | null = null;
let handOpen = false;
const savedPace = storage.get('demonicute.movePace');
let movePace: Pace = savedPace === 'fast' || savedPace === 'guided' ? savedPace : 'normal';
const moveDOM = new MovePresentationDOM();
const presenter = new MovePresenter({
  pace: () => movePace,
  frame: frame => {
    presentationFrame = frame; narrationBusy = !!frame.phase;
    if (frame.plan && frame.phase === 'result') {
      const details = frame.plan.events
        .filter(event => event.type !== 'challengeWindow' && event.type !== 'challengeCleanup')
        .map(event => moveEventText(event, frame.game));
      narrativeText = [...new Set(details)].join(' ') || moveMessages(frame.plan, frame.game).execution || narrativeText;
    } else if (!narrativeText) {
      const event = frame.game.events.at(-1);
      narrativeText = event ? moveEventText(event, frame.game) : 'La partita è iniziata.';
    }
    render();
  },
  complete: version => {
    if (room && !disconnected && ackVersion !== version) { ackVersion = version; room.send('presented', { version }); }
  },
});
function resetPresentation() { presenter.reset(); moveDOM.reset(); presentationFrame = null; narrationBusy = false; narrativeText = ''; ackVersion = -1; }

let toastTimer:ReturnType<typeof setTimeout> | undefined;
let returnFocusSelector = '';

async function api<T>(path:string,method='GET',body?:unknown):Promise<T>{
  const response = await fetch(path,{method,credentials:'same-origin',headers:{'Content-Type':'application/json',...(method==='GET'?{}:{'X-Demonicute-Client':'web'})},...(body===undefined?{}:{body:JSON.stringify(body)})});
  const data = await response.json();
  if(!response.ok) throw new Error(data.error ?? data.message ?? 'Operazione non riuscita. Riprova.');
  return data as T;
}
function toast(message:string){document.querySelector('.toast')?.remove();const node=document.createElement('div');node.className='toast';node.setAttribute('role','alert');node.textContent=message;document.body.append(node);clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.remove(),6000)}
function setPage(next:Page){page=next;error='';modal=null;render();if(next==='browse')void refreshRooms()}
async function refreshRooms(){try{listings=await api<RoomListing[]>('/api/rooms');render()}catch(e){error=String((e as Error).message);render()}}
function persistRoom(id:string|null){rememberedRoom=id;try{if(id)sessionStorage.setItem('demonicute.room',id);else sessionStorage.removeItem('demonicute.room')}catch{}}
async function refreshProfile(){
  const previousId=profile?.publicId??storage.get('demonicute.publicId');
  profile=await api<SessionProfile>('/api/session');
  if(previousId&&previousId!==profile.publicId){persistRoom(null);toast('La sessione precedente è scaduta. Puoi creare una nuova stanza o inserirne il codice.');}
  storage.set('demonicute.publicId',profile.publicId);
  const saved=storage.get('demonicute.nickname');
  if(saved&&saved!==profile.nickname)profile=await api<SessionProfile>('/api/session','PATCH',{nickname:saved});
}
function inputReason():string{if(disconnected)return 'Connessione interrotta. Rientra nella stanza.';if(!view?.game)return 'La partita non è ancora iniziata.';if(view.game.phase==='ended')return 'Test concluso. Non viene assegnata una vittoria della partita.';if(view.paused)return view.pauseReason ?? 'Partita in pausa: attendi il rientro dei partecipanti.';if(narrationBusy||Date.now()<presentationEnd||view.inputReady===false)return 'Attendi che il movimento sia presentato a tutti.';if(pendingCommand)return 'Il server sta verificando il comando.';if(!view.game.legalActions.length)return view.game.challenge?'Attendi la scelta del partecipante indicato nella sfida.':'È il turno di un altro partecipante.';return ''}
function currentName(){return view?.game?.players.find(p=>p.id===view?.game?.currentPlayerId)?.name ?? '—'}
function legal(type:GameAction['type']){return view?.game?.legalActions.some(a=>a.type===type) ?? false}
function buttonDisabled(type:GameAction['type']){return inputReason()||!legal(type)?'disabled':''}
function sendLobby(action:LobbyAction){if(!room||disconnected)return;room.send('lobby',action)}
function sendCommand(action:GameAction){if(!room||!view?.game)return;const why=inputReason();if(why){toast(why);return}const listed=view.game.legalActions.some(candidate=>JSON.stringify(candidate)===JSON.stringify(action));const customHumanPayment=action.type==='summon'&&view.game.legalActions.some(candidate=>candidate.type==='summon'&&candidate.cardId===action.cardId&&candidate.slot===action.slot);if(!listed&&!customHumanPayment){toast('Questa azione non è più disponibile nello stato corrente.');return}pendingCommand=true;room.send('command',{id:crypto.randomUUID(),expectedVersion:view.game.version,action});modal=null;render()}
async function connect(roomId:string){
  const generation=++connectionGeneration;
  clearTimeout(reconnectTimer);intentionalLeave=false;busy=true;error='';persistRoom(roomId);render();
  try{
    const next=await new Client(location.origin).joinById(roomId);next.reconnection.enabled=false;
    if(generation!==connectionGeneration||intentionalLeave){void next.leave();return}
    // The server requires a fresh presentation acknowledgement for each socket, even at the same game version.
    room=next;disconnected=false;reconnectAttempts=0;resetPresentation();
    next.onMessage('view',(incoming:RoomView)=>{
      if(room!==next)return;
      view=incoming;presentationEnd=Date.now()+Math.max(0,incoming.presentationUntil-incoming.serverNow);pendingCommand=false;
      if(incoming.game) presenter.receive(incoming.game);
      else { resetPresentation(); render(); }
    });
    next.onMessage('error',(data:{message?:string;error?:string})=>{if(room!==next)return;pendingCommand=false;toast(data.message??data.error??'Operazione non consentita');render()});
    next.onMessage('receipt',(data:{ok:boolean;error?:string})=>{if(room!==next)return;pendingCommand=false;if(!data.ok)toast(data.error??'Comando non accettato');render()});
    next.onMessage('reactionClock',(data:{gameNow:number;challengeId:string;expiresAt:number;running:boolean})=>{if(room!==next)return;if(view)view.gameNow=data.gameNow;updateChallengeClock(data)});
    next.onLeave((code:number)=>{if(room!==next||intentionalLeave)return;room=null;pendingCommand=false;resetPresentation();if(code===4000){void leave();toast('La stanza è stata chiusa.');return}disconnected=true;if(code===4001){reconnectAttempts=3;toast('Il tuo posto è stato aperto in un’altra finestra. Puoi rientrare qui esplicitamente.');render();return}scheduleReconnect(roomId);render()});
    next.onError((_code:number,message?:string)=>{if(room===next)toast(message??'Errore di connessione')});
    next.send('sync');
  }catch(e){if(generation===connectionGeneration&&!intentionalLeave){error=(e as Error).message;disconnected=true;scheduleReconnect(roomId)}}finally{if(generation===connectionGeneration){busy=false;render()}}
}
function scheduleReconnect(id:string){if(intentionalLeave||reconnectAttempts>=3)return;reconnectAttempts++;reconnectTimer=setTimeout(()=>void connect(id),1200*reconnectAttempts)}
async function leave(){intentionalLeave=true;connectionGeneration++;clearTimeout(reconnectTimer);resetPresentation();const old=room;room=null;view=null;modal=null;handOpen=false;busy=false;disconnected=false;pendingCommand=false;narrationBusy=false;ackVersion=-1;presentationEnd=0;persistRoom(null);setPage('home');if(old)await old.leave()}

function header(){return `<header class="topbar"><button class="brand" data-action="home" aria-label="Demonicute, pagina iniziale"><span class="brand-logo-crop"><img class="brand-logo" src="/cards/branding/scri.png" alt="Demonicute" /></span><span class="alpha">ALPHA 0.3.9</span></button><nav class="topnav" aria-label="Menu principale"><button class="quiet nav-catalog" data-page="demons">Demoni</button><button class="quiet nav-help" data-page="originals">Carte Tributo</button><button class="quiet nav-help" data-page="help">Come si gioca</button><button class="quiet" data-page="profile"><span class="profile-dot">${esc((profile?.nickname??'O').slice(0,1).toUpperCase())}</span><span class="profile-name">${esc(profile?.nickname??'Ospite')}</span></button></nav></header>`}
function notice(){if(view?.game?.presetId===ALE_BETA||(!view&&selectedMode==='ale'))return `<div class="notice"><b>Ale_beta</b><span>${gameModes.ale.deck} ${gameModes.ale.rules}</span></div>`;if(view?.game?.presetId===TOM_NO_ARTIFACTS || (!view && selectedMode==='noArtifacts'))return `<div class="notice"><b>${gameModes.noArtifacts.label}</b><span>${gameModes.noArtifacts.deck}</span></div>`;if(view?.game?.manualMode)return '<div class="notice"><span>⌘</span><span><b>Tavolo manuale giocabile</b> · pesca ed evoca normalmente oppure usa i movimenti diretti; gli effetti incompleti restano neutri.</span></div>';if(view?.game&&!isAutomaticAuthorPreset(view.game.presetId))return '<div class="notice"><span>Partita di verifica interna · carte fixture.</span></div>';return `<div class="notice"><span aria-hidden="true">◇</span><span><b>Demo con le carte dell’autore</b> · ${AUTHOR_PLAYTEST_DEMON_IDS.length} Demoni estraibili dal Limbo, 73 carte Tributo: 36 Elementi, 10 Magie, 15 Spostastelle e 12 Manufatti.</span></div>`}
function homeModeDetail(){
  const mode = gameModes[selectedMode];
  return `<strong>Mazzo</strong> ${esc(mode.deck)}<br><strong>Regole</strong> ${esc(mode.rules)}`;
}
function homeModePicker(){
  return `<div class="home-mode"><label for="home-mode">Modalità</label><select id="home-mode" aria-describedby="home-mode-detail">${Object.entries(gameModes).map(([id, mode]) => `<option value="${mode.presetId}" ${id === selectedMode ? 'selected' : ''}>${mode.label}</option>`).join('')}</select><span id="home-mode-detail" aria-live="polite">${homeModeDetail()}</span></div>`;
}
function homeModePreview() {
  const mode = gameModes[selectedMode];
  const cards = mode.preview.map(id => CARD_DEFINITIONS[id]);
  return `<div class="orbit"></div>${cards.map((card, index) => `<button class="showcase ${['left', 'right', 'center'][index]} mode-showcase" data-current-tribute="${esc(card.id)}" aria-label="Ispeziona ${esc(card.name)}">${cardArtworkMarkup(cardPresentationFromDefinition(card), true)}</button>`).join('')}<div class="art-caption">CARTE DEL MAZZO · ${esc(mode.label)}</div>`;
}
function home(){return `${notice()}<main class="home-grid"><section class="hero-copy"><div class="eyebrow">Un piccolo inferno. Un grande circolo.</div><h1>Dolcemente oscuri.<br><em>Terribilmente tuoi.</em></h1><p>Prendi posto nel circolo. Evoca demoni, sviluppa la tua Cerchia e scopri Demonicute, una carta alla volta.</p>${homeModePicker()}<div class="hero-actions"><button class="primary" data-page="${gameModes[selectedMode].page}" data-create-selected-mode>Crea una partita <span aria-hidden="true">↗</span></button><button data-page="browse">Cerca una partita</button></div></section><section class="hero-art" id="home-mode-preview" aria-label="Anteprima delle carte della modalità">${homeModePreview()}</section></main><section class="feature-strip" aria-label="Modalità disponibili"><article class="feature"><span class="feature-icon">⌘</span><div><h3>Un tavolo, ovunque</h3><p>Crea una stanza e condividi il codice.<br>Il circolo riunisce fino a cinque posti.</p></div></article><article class="feature"><span class="feature-icon">♧</span><div><h3>Fai spazio ai bot</h3><p>Tre difficoltà per provare le meccaniche.<br>Puoi anche osservare un tavolo di soli bot.</p></div></article><article class="feature"><span class="feature-icon">✦</span><div><h3>Un mondo in costruzione</h3><p>Gioca con i Demoni dell’autore.<br>Evocazioni, Cerchie e duelli tra Magisti.</p></div></article></section><footer class="footer"><span>DEMONICUTE · Laboratorio alpha</span><span>Confronti sperimentali · Vittoria a 5 Gemme</span></footer>`}
function pageHead(title:string,description:string){return `<div class="page-head"><div><div class="eyebrow">Demonicute / laboratorio</div><h2 style="margin:10px 0">${title}</h2><p class="muted" style="font-size:13px;margin:0">${description}</p></div><button class="quiet" data-action="home">← Indietro</button></div>`}
function createPage(){const mode = gameModes[selectedMode];return `<main class="page">${pageHead('Apri il tuo circolo','Scegli il tavolo. Al resto pensano i tuoi piccoli demoni.')}${error?`<div role="alert" class="error-box">${esc(error)}</div>`:''}<form id="create-form" class="panel"><div class="form-grid"><div class="field wide"><strong>${esc(mode.label)}</strong><span class="hint">${esc(mode.deck)} ${esc(mode.rules)}</span></div><label class="field wide">Nome della stanza<input name="name" maxlength="40" required value="Il circolo di ${esc(profile?.nickname??'Ospite')}" /></label><label class="field">Posti al tavolo<select name="capacity"><option value="2">2 partecipanti</option><option value="3" selected>3 partecipanti</option><option value="4">4 partecipanti</option><option value="5">5 partecipanti</option></select></label><label class="field">Bot iniziali<select name="bots"><option value="0">Nessuno</option><option value="1">1 bot</option><option value="2" selected>2 bot</option><option value="3">3 bot</option><option value="4">4 bot</option><option value="5">5 bot</option></select></label><label class="field">Difficoltà dei bot<select name="difficulty"><option value="easy">Facile</option><option value="medium">Medio</option><option value="hard" selected>Difficile</option></select></label><label class="field">Tempo di presentazione<select name="paceMs"><option value="1500">Rapido · 1,5 secondi</option><option value="2500" selected>Disteso · 2,5 secondi</option><option value="3000">Lento · 3 secondi</option></select></label><label class="field">Limite tecnico di turni<input name="maxTurns" type="number" min="2" max="500" value="30" required /></label><div class="field" style="justify-content:center"><label class="check"><input type="checkbox" name="isPrivate" /> Stanza privata, solo tramite codice</label><label class="check"><input type="checkbox" name="botsOnly" /> Solo bot · entra come osservatore</label></div></div><p class="hint" style="margin:24px 0 0">Il limite termina il test senza assegnare una vittoria. I bot occupano posti al tavolo. Per una partita di soli bot servono almeno due bot.</p><div class="form-actions"><button type="button" data-action="home">Annulla</button><button class="primary" type="submit" ${busy?'disabled':''}>${busy?'Apertura…':'Crea stanza'}</button></div></form></main>`}
function manualCreatePage(){return `<main class="page">${pageHead('Tavolo manuale','Gioca normalmente e intervieni direttamente sulle carte, anche in solitario.')}${error?`<div role="alert" class="error-box">${esc(error)}</div>`:''}<form id="manual-create-form" class="panel"><div class="form-grid"><div class="field wide"><strong>Partita e laboratorio</strong><span class="hint">73 Tributi secondo la lista corrente, una copia tecnica di 60 Demoni, 2 Fato e 20 Boss. Parti con 5 carte in mano e 5 Demoni nel Limbo; gli effetti incompleti non si attivano da soli.</span></div><label class="field wide">Nome del tavolo<input name="name" maxlength="40" required value="Laboratorio di ${esc(profile?.nickname??'Ospite')}" /></label><label class="field">Magisti umani<select name="capacity"><option value="1" selected>1 · solitario</option><option value="2">2 partecipanti</option><option value="3">3 partecipanti</option><option value="4">4 partecipanti</option><option value="5">5 partecipanti</option></select></label><label class="field">Tempo di presentazione<select name="paceMs"><option value="100" selected>Immediato</option><option value="1500">Rapido · 1,5 secondi</option></select></label><div class="field"><label class="check"><input type="checkbox" name="isPrivate" checked /> Stanza privata</label></div></div><p class="hint" style="margin:24px 0 0">Pesca oppure evoca pagando con le carte della mano. In più, clicca una carta visibile per mostrarla, spostarla, scartarla o rimescolarla; con più Magisti puoi trasferirla.</p><div class="form-actions"><button type="button" data-action="home">Annulla</button><button class="primary" type="submit" ${busy?'disabled':''}>${busy?'Apertura…':'Crea tavolo manuale'}</button></div></form></main>`}
function browsePage(){return `<main class="page">${pageHead('Trova il tuo circolo','Un posto libero, oppure un invito da un amico.')}${error?`<div class="error-box" role="alert">${esc(error)}</div>`:''}<form id="join-form" class="panel code-row"><label class="field">Hai un codice invito?<input name="code" placeholder="CODICE" maxlength="10" required autocomplete="off" style="text-transform:uppercase" /></label><button class="primary" type="submit" ${busy?'disabled':''}>Entra con codice</button></form><div class="page-head" style="margin:30px 0 0"><h3>Stanze pubbliche</h3><button class="small" data-action="refresh">↻ Aggiorna</button></div><div class="room-list">${listings.length?listings.map(r=>`<article class="room-item"><div><h3>${esc(r.name)}</h3><p>${r.occupied} / ${r.capacity} posti occupati</p></div><button data-join="${esc(r.roomId)}" ${r.occupied>=r.capacity?'disabled':''}>${r.occupied>=r.capacity?'Al completo':'Unisciti →'}</button></article>`).join(''):'<div class="panel empty">Il circolo è tranquillo. Crea la prima stanza o entra con un codice.</div>'}</div></main>`}
function profilePage(){return `<main class="page">${pageHead('Il tuo profilo','Il nome con cui ti ritroveranno al tavolo.')}<form id="profile-form" class="panel"><label class="field">Nickname<input name="nickname" value="${esc(profile?.nickname??'')}" maxlength="24" minlength="2" required /></label><p class="hint" style="margin-top:16px">Entri senza account o password. Questo browser conserva il tuo posto; il nickname è una preferenza locale. Due persone sullo stesso dispositivo devono usare profili browser diversi o una finestra in incognito.</p><div class="form-actions"><button class="primary" type="submit">Salva nickname</button></div></form></main>`}
function helpPage(){if(selectedMode==='ale')return `<main class="page">${pageHead('Prima di evocare','Ale_beta')}<div class="panel help-list"><article><h3>Le nuove carte</h3><p>55 Demoni del PDF del 15 novembre e 5 folletti aggiornati dall’immagine del 29 novembre. I testi e le illustrazioni sono propri di Ale_beta.</p></article><article><h3>Il Famiglio</h3><p>Inizi con il Famiglio del tuo elemento, in una zona separata dalle Pile. Durante un’evocazione puoi usarlo per fornire 3 energia del suo elemento: si addormenta e resta così finché un effetto lo risveglia.</p></article><article><h3>Boss conquistati</h3><p>Il mazzo contiene 10 Boss illustrati. Conquistando un Boss ottieni 1 Gemma e la carta con la sua abilità. Scambi e sostituzioni di Boss riguardano le carte possedute dai Magisti. La sfida è individuale: “squadra” indica la tua Cerchia.</p></article><article><h3>Turni e vittoria</h3><p>2 azioni, 4 Pile, 5 carte iniziali e Limbo da 5. Le 73 carte Tributo seguono la lista corrente. Ogni effetto Azione si usa una volta per turno; vince chi raggiunge 5 Gemme.</p></article></div></main>`;return `<main class="page">${pageHead('Prima di evocare',gameModes[selectedMode].label)}<div class="panel help-list"><article><h3>01 · Riunisci il circolo</h3><p>${esc(gameModes[selectedMode].rules)} Ogni Magista riceve un elemento casuale, disposto al tavolo nell’ordine Etere, Acqua, Fuoco, Terra, Aria. Quando tutti gli umani sono pronti e connessi, l’host avvia la partita.</p></article><article><h3>02 · Evoca i tuoi Demoni</h3><p>Inizi il turno con due azioni. Pesca una Risorsa oppure ispeziona un Demone nel Limbo: scegli lo Slot e conferma il pagamento. La somma deve raggiungere almeno il costo e rispettare il minimo elementale; Etere vale come jolly. Tutte le carte scelte vengono spese e l’eccedenza non dà resto.</p></article><article><h3>03 · Abilità e Pile</h3><p>${selectedMode === 'noArtifacts' ? TOM_NO_ARTIFACTS_DEMON_IDS.length : AUTHOR_PLAYTEST_DEMON_IDS.length} Demoni sono estraibili dal Limbo e hanno effetti implementati. BELLETH può spostare un Demone avversario non attivo sotto un proprio Demone attivo, rispettando il limite di tre carte. Le abilità passive si applicano quando il Demone è in cima.</p></article><article><h3>04 · Duelli tra Magisti</h3><p>Una sfida costa un’azione: scegli avversario e posta di uno o due tesori. Solo i partecipanti impegnano una carta modificatore ciascuno. Carta e alternativa restano coperte fino alla rivelazione. Durante la preparazione puoi sostituire le cime delle tue Pile, senza consumare azioni né attivare Entrata. Gli Spostastelle si usano soltanto nella finestra indicata dal gioco.</p></article><article><h3>05 · Il piccolo pentagono</h3><p>Il modificatore nel pentagono è distinto dall’energia in basso. I modificatori elementali interessano tutti i Demoni dell’elemento, ma nel confronto contano solo i partecipanti. La protezione gialla prevale su X, bonus e malus; senza protezione X prevale sulle variazioni numeriche. Ogni Demone contribuisce almeno zero stelle.</p></article><article><h3>06 · Vittoria e Boss</h3><p>Vince il primo Magista che raggiunge cinque Gemme. Il mazzo separato contiene 20 Boss provvisori: la carta resta coperta fino alla sfida, poi il Magista confronta le proprie stelle con il valore rivolto al suo elemento. Superarlo conquista il Boss, assegna una Gemma e prepara coperta la carta successiva. Il file non contiene ancora effetti o immagini.</p></article><article><h3>07 · Carte e immagini</h3><p>Le Risorse abilitate mostrano i PNG originali consegnati dall’autore. Tutti i 60 Demoni mostrano temporaneamente l’immagine del proprio elemento; il catalogo evidenzia che non è l’illustrazione nominale definitiva. Costo, stelle, timing ed effetto provengono dal workbook corrente.</p></article></div></main>`}
function aleCatalogMarkup():string{return `<section class="ale-catalog"><h2>Ale_beta · Carte del 15 novembre</h2><p class="hint">55 Demoni, 5 folletti aggiornati e 5 Famigli. I nuovi testi valgono nella modalità Ale_beta.</p><div class="gallery-grid">${ALE_BETA_CARDS.map(card=>`<button class="original-card" data-current-tribute="${esc(card.id)}"><img src="${esc(card.imagePath)}" alt="${esc(card.name)}" loading="lazy"/><strong>${esc(card.name)}</strong><small>${esc(card.element)} · ${card.stars} ★ · ${card.aleKind==='familiar'?'Famiglio':card.aleKind==='sprite'?'Folletto':`Costo ${card.costNotation}`}</small></button>`).join('')}</div><h3>I 10 Boss</h3><div class="gallery-grid">${ALE_BETA_BOSSES.map(boss=>`<article class="original-card"><img src="${esc(boss.imagePath)}" alt="${esc(boss.name)}" loading="lazy"/><strong>${esc(boss.name)}</strong><p>${esc(boss.description)}</p></article>`).join('')}</div></section>`}
function originalsPage(){return `<main class="page" style="max-width:1150px">${pageHead('Carte Tributo e originali','Lista corrente e archivio grafico dell’autore')}${tributeCatalogMarkup()}${aleCatalogMarkup()}<h2>Archivio delle immagini originali</h2><p class="hint">${ORIGINAL_ASSETS.length} riferimenti consultabili. Varianti grafiche e gruppi di risorse non corrispondono necessariamente a tipi di carta ufficiali. Il mazzo corrente segue il foglio rifornimenti; queste immagini restano consultabili come riferimenti storici.</p><div class="gallery-grid">${ORIGINAL_ASSETS.map(a=>`<button class="original-card" data-original="${esc(a.id)}"><img src="${esc(a.imagePath)}" alt="${esc(a.name)}" loading="lazy" /><strong>${esc(a.name)}</strong><small>${AUTHOR_TRIBUTE_CARDS.some(def=>def.imagePath===a.imagePath)?'Questa variante è nel mazzo della demo':'Riferimento da consultare'}</small></button>`).join('')}</div></main>`}
const botDescriptions: Record<(typeof BOT_NAMES)[number], string> = {
  'Bot A': 'crescita e gemme',
  'Bot L': 'acqua ed effetti',
  'Bot T': 'mano e difesa',
  'Bot F': 'attacco e conquista',
  'Bot Z': 'furto e aggressione',
};

function lobby(){if(!view)return '';const host=view.hostId===view.viewerId;const availableBots=BOT_NAMES.filter(name=>!view!.seats.some(seat=>seat.kind==='bot'&&seat.name===name));const own=view.seats.find(s=>s.id===view?.viewerId);return `<main class="page">${pageHead(esc(view.name),modeKeys.map(key=>gameModes[key]).find(mode=>mode.presetId===view?.presetId)?.label ?? 'Il circolo')}<div class="lobby-grid"><section class="panel"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:23px"><h3 style="margin:0">Il circolo</h3><span class="hint">${view.seats.length} / ${view.capacity} posti</span></div><div class="seat-list">${view.seats.map(s=>`<div class="seat-row"><div><div class="seat-name">${s.kind==='bot'?'♧':'◈'} ${esc(s.name)} ${s.id===view?.viewerId?'<span class="muted">(tu)</span>':''}</div><div class="seat-meta">${s.kind==='bot'?`Bot · ${difficulty(s.difficulty)}`:s.id===view?.hostId?'Host':'Partecipante'}</div></div><div class="seat-status"><span class="${s.connected?'success':'muted'}">${s.connected?'● Connesso':'○ Disconnesso'}</span><br>${s.ready?'Pronto':'In attesa'} ${host&&s.kind==='bot'?`<button class="small quiet" data-remove-bot="${esc(s.id)}">Rimuovi</button>`:''}${host&&s.kind==='human'&&!s.connected&&s.id!==view?.hostId?`<button class="small quiet" data-remove-seat="${esc(s.id)}">Rimuovi posto</button>`:''}</div></div>`).join('')}${Array.from({length:Math.max(0,view.capacity-view.seats.length)},()=>'<div class="seat-row muted" style="border-style:dashed;font-size:12px">Un posto attende il suo evocatore…</div>').join('')}</div>${own?`<div class="lobby-controls"><button class="${own.ready?'':'primary'}" data-action="ready">${own.ready?'Non sono più pronto':'Sono pronto'}</button></div>`:'<p class="hint" style="margin-top:20px">Sei l’osservatore di questo tavolo di soli bot.</p>'}</section><aside class="panel"><div class="eyebrow">Invita nel circolo</div><p class="room-code" style="margin:18px 0">${esc(view.code)}</p><button class="small" data-action="copy-code">Copia codice</button><p class="hint" style="margin-top:16px">${view.isPrivate?'Stanza privata: entra con il codice.':'Stanza pubblica, visibile nella ricerca.'}</p>${host?`<hr style="border:0;border-top:1px solid var(--line);margin:24px 0"><label class="field">Scegli il bot<select id="bot-name" aria-describedby="bot-description" ${availableBots.length?'':'disabled'}>${availableBots.map(name=>`<option value="${esc(name)}">${esc(name)}</option>`).join('')}</select><span class="hint" id="bot-description" aria-live="polite">${availableBots.length?esc(botDescriptions[availableBots[0]]):''}</span></label><label class="field">Difficoltà<select id="bot-difficulty"><option value="easy">Facile</option><option value="medium">Medio</option><option value="hard" selected>Difficile</option></select></label><div class="lobby-controls"><button data-action="add-bot" ${view.seats.length>=view.capacity||!availableBots.length?'disabled':''}>+ Aggiungi bot</button><button class="primary" data-action="start" ${view.seats.length!==view.capacity||view.seats.some(s=>s.kind==='human'&&(!s.ready||!s.connected))?'disabled':''}>Avvia partita</button></div><p class="hint">Servono tutti i posti occupati e tutti gli umani pronti e connessi.</p>`:'<p class="hint">L’host avvierà la partita quando sarete pronti.</p>'}</aside></div><div class="form-actions">${host?'<button class="quiet" data-action="stop">Chiudi stanza</button>':''}<button class="quiet" data-action="leave">Esci dalla stanza</button></div></main>`}

function cardMarkup(card:CardInstance,interactive=true,showTributeLabel=true){
  const def=CARD_DEFINITIONS[card.definitionId];
  if(!def)return '<div class="card">Carta non disponibile</div>';
  const manualStars=card.bonusStars?`<span class="pentagon-badge manual-star-badge">+${card.bonusStars} ★</span>`:'';
  const runtime=card.blocked?'<span class="pentagon-badge runtime-blocked">BLOCCATO</span>':card.copiedEffect?'<span class="pentagon-badge runtime-copy">ILLUMINATO</span>':'';
  return cardFaceMarkup(cardPresentationFromDefinition(def),{...(interactive?{instanceId:card.instanceId}:{}),presentationId:card.instanceId,showTributeLabel,badgeMarkup:`${challengePentagonBadge(card)}${manualStars}${runtime}`,className:card.blocked?'runtime-blocked-card':''});
}
function station(player:PlayerView){
  const manual=!!view?.game?.manualMode;
  const opponent=player.id!==view?.viewerId;
  const piles=player.piles.map((pile,slot)=>{
    const top=pile.at(-1);const def=top?CARD_DEFINITIONS[top.definitionId]:null;
    const activationIndex=!opponent&&top?view?.game?.legalActions.findIndex(action=>action.type==='activate'&&action.cardId===top.instanceId)??-1:-1;
    const actionReady=activationIndex>=0&&!inputReason();
    const actionUsed=!opponent&&!!top&&top.actionUsedTurn===view?.game?.turnNumber;
    const added=top?.bonusStars?`<span class="manual-pile-stars">+${top.bonusStars} ★</span>`:'';
    const pileFace=def&&top?(opponent?cardPileMarkup(cardPresentationFromDefinition(def),{showTiming:true}):`<span class="own-pile-card">${cardMarkup(top,false)}</span>`):'<span class="pile-icon" aria-hidden="true">◌</span><span class="pile-count">Vuoto</span>';
    const actionState=top?.blocked?'<span class="pile-action-used">Demone bloccato</span>':actionReady?'<span class="pile-action-hint">A · Attiva · 1 azione</span>':actionUsed?'<span class="pile-action-used">A · Azione usata</span>':'';
    const aria=actionReady&&def?`Attiva l’effetto Azione di ${def.name}; costa 1 azione ed è utilizzabile una volta in questo turno`:`Ispeziona Slot ${slot+1} della Cerchia di ${player.name}, ${pile.length} carte`;
    const button=`<button class="pile ${opponent?'opponent-pile-button':'own-pile-button'} ${pile.length?'has-card':''} ${top?.blocked?'blocked-pile':''} ${actionReady?'action-ready':''} ${actionUsed?'action-used':''}" data-pile-player="${esc(player.id)}" data-pile-slot="${slot}" ${actionReady?`data-activate-index="${activationIndex}"`:''} aria-label="${esc(aria)}"><span class="slot-label">Slot ${slot+1}</span>${pileFace}${added}${actionState}${opponent?'':`<span class="pile-count">${pile.length}${manual?' carte':' / 3 carte'}</span>`}</button>`;
    return opponent?`<div class="opponent-pile-wrap">${button}<span class="opponent-pile-count">${pile.length}${manual?' carte':' / 3'}</span></div>`:button;
  }).join('');
  const shown=player.revealedHand.length?`<div class="revealed-hand"><span class="hint">Carte mostrate</span><div class="hand">${player.revealedHand.map(card=>cardMarkup(card)).join('')}</div></div>`:'';
  const hidden=player.id!==view?.viewerId?`<div class="hand-hidden" data-move-hand="${esc(player.id)}" aria-label="${player.handCount} carte in mano">▧ ▧ ▧ &nbsp; ${player.handCount} carte in mano</div>`:'';
  const artifact=player.artifact;
  const artifactIndex=!opponent&&artifact?view?.game?.legalActions.findIndex(action=>action.type==='activateArtifact'&&action.cardId===artifact.instanceId)??-1:-1;
  const artifactSlot=artifact?`<div class="artifact-slot has-artifact" aria-label="Manufatto attivo ${esc(CARD_DEFINITIONS[artifact.definitionId].name)}">${cardMarkup(artifact)}${artifactIndex>=0?`<button class="small primary" data-command-index="${artifactIndex}" ${inputReason()?'disabled':''}>Attiva · ${['author-artifact-sfera','author-artifact-abadir'].includes(CARD_DEFINITIONS[artifact.definitionId].effect)?'0':'1'} azioni</button>`:artifact.actionUsedTurn===view?.game?.turnNumber?'<small>Effetto usato</small>':''}</div>`:'<div class="artifact-slot" aria-label="Slot Manufatto vuoto"><span class="slot-label">Manufatto</span><span class="artifact-slot-symbol" aria-hidden="true">◇</span><span>Vuoto</span><small>Slot separato</small></div>';
  const circle=opponent?`<div class="opponent-artifact" aria-label="${artifact?'Manufatto attivo':'Slot Manufatto vuoto'}"><div class="opponent-artifact-copy"><span class="hint">Manufatto</span><strong>${artifact?esc(CARD_DEFINITIONS[artifact.definitionId].name):'Nessun Manufatto'}</strong></div>${artifact?cardMarkup(artifact):'<span class="artifact-slot-symbol" aria-hidden="true">◇</span>'}</div><div class="pile-row">${piles}</div>`:`<div class="own-circle-layout">${artifactSlot}<div class="pile-row">${piles}</div></div>`;
  return `<section class="player-station ${opponent?'opponent-station':'own-station'} ${player.id===view?.game?.currentPlayerId&&!manual?'active':''}" data-player-id="${esc(player.id)}" aria-label="Cerchia di ${esc(player.name)}"><div class="player-header"><span>${player.kind==='bot'?'♧':'◈'} ${esc(player.name)}${player.id===view?.viewerId?' · tu':''} · ${esc(player.element)}</span><span class="star">${player.stars} ★ <span class="gem-count" aria-label="${player.gems.length} Gemme">◇ ${player.gems.length}/5</span></span></div>${circle}${shown}${hidden}${player.familiar?`<div class="ale-companions"><div><span class="zone-label">Famiglio · ${player.familiar.blocked?'Addormentato':'Attivo'}</span>${cardMarkup(player.familiar)}</div>${(player.acquiredBosses??[]).map(boss=>`<details class="ale-owned-boss"><summary>${esc(boss.name)} · Boss conquistato</summary><img src="${esc(boss.imagePath)}" alt="${esc(boss.name)}"/><p>${esc(boss.description)}</p></details>`).join('')}</div>`:''}</section>`;
}
function manualBossControls(){
  if(!view?.game?.manualMode)return '';
  const labels:Record<string,string>={reveal:'Scopri',shuffle:'Rimischia',discard:'Scarta'};
  const buttons=view.game.legalActions.map((action,index)=>({action,index})).filter(({action})=>action.type==='manualBoss').map(({action,index})=>{
    if(action.type!=='manualBoss')return '';
    const label=action.operation==='rotate'?(action.direction==='clockwise'?'Ruota in senso orario':'Ruota in senso antiorario'):(labels[action.operation]??action.operation);
    return `<button class="small" data-command-index="${index}" ${inputReason()?'disabled':''}>${esc(label)}</button>`;
  }).join('');
  return buttons?`<div class="manual-boss-controls" aria-label="Controlli manuali del Boss">${buttons}</div>`:'';
}
function manualControlPanel(){const game=view?.game;return `<section class="action-panel manual-control-panel"><h3>Partita e movimenti liberi</h3><div class="hint">${game?.actionsRemaining??0} ${(game?.actionsRemaining??0)===1?'azione disponibile':'azioni disponibili'}</div><div class="action-buttons"><button class="primary" data-action="draw" ${buttonDisabled('draw')}>✧ &nbsp; Pesca un Rifornimento</button><button data-action="end-turn" ${buttonDisabled('endTurn')}>Termina il turno →</button></div><p class="hint" style="margin-top:14px">Per evocare, apri un Demone nel Limbo e scegli le carte da scartare. Puoi anche cliccare le carte per spostarle manualmente senza consumare azioni.</p><p class="disabled-reason">${esc(inputReason())}</p></section>`}
function handDrawerMarkup(player: PlayerView): string {
  const count = `${player.handCount} ${player.handCount === 1 ? 'carta' : 'carte'}`;
  return `<button class="primary hand-toggle" data-action="toggle-hand" aria-controls="private-hand-drawer" aria-expanded="${handOpen}"><span class="hand-toggle-text">${handOpen ? 'Nascondi mano' : 'Mostra mano'}</span><span class="hand-toggle-count">${player.handCount}</span></button>
    <section class="hand-drawer" id="private-hand-drawer" aria-label="La tua mano" ${handOpen ? 'data-open' : 'inert'}>
      <div class="hand-label"><strong>La tua mano</strong><span>${count}</span></div>
      <div class="hand" data-move-hand="${esc(player.id)}" tabindex="0" aria-label="Carte in mano, scorri per vederle tutte">${player.hand?.map(card => cardMarkup(card, true, false)).join('') || '<p class="hint">La tua mano è vuota.</p>'}</div>
    </section>`;
}

function toggleHand(): void {
  const drawer = app.querySelector<HTMLElement>('.hand-drawer');
  const button = app.querySelector<HTMLButtonElement>('.hand-toggle');
  if (!drawer || !button) return;
  handOpen = !handOpen;
  drawer.inert = !handOpen;
  drawer.toggleAttribute('data-open', handOpen);
  button.setAttribute('aria-expanded', String(handOpen));
  button.querySelector('.hand-toggle-text')!.textContent = handOpen ? 'Nascondi mano' : 'Mostra mano';
  (handOpen ? drawer.querySelector<HTMLElement>('.hand') : button)?.focus({ preventScroll: true });
}

function gamePage(){if(!view?.game)return '';const game=view.game;const own=game.players.find(p=>p.id===view?.viewerId);const ownIndex=game.players.findIndex(p=>p.id===view?.viewerId);const others=ownIndex<0?game.players:[...game.players.slice(ownIndex+1),...game.players.slice(0,ownIndex)];const reason=inputReason();const winner=game.winner?game.players.find(player=>player.id===game.winner):null;return `${notice()}<main><div class="table-header"><div><h2>${esc(view.name)}</h2><span class="muted">Circolo ${esc(view.code)} · ${game.players.length} partecipanti · ${own?'La tua mano è privata':'Modalità osservatore'}</span></div><div class="turn-chip">${game.phase==='ended'?(winner?`◇ Vittoria di ${esc(winner.name)}`:'◇ Test concluso'):`Turno ${game.turnNumber} · ${esc(currentName())}`}</div></div><div class="game-layout"><section class="table-surface" aria-label="Tavolo da gioco"><div class="opponents">${others.map(station).join('')}</div><div class="center-area ${(game.boss||isAutomaticAuthorPreset(game.presetId))?'with-boss':''}">${bossArena(game,view.roomId)}${manualBossControls()}<div class="limbo-zone" data-move-zone="limbo"><div class="zone-label">Il Limbo <span style="color:#817579">/ ${game.limbo.length} carte</span> <button class="small quiet" data-action="expand-limbo" aria-label="Espandi il Limbo">⤢</button></div><div class="limbo">${game.limbo.map(c=>cardMarkup(c)).join('')||'<p class="hint">Il Limbo è vuoto.</p>'}</div><div class="decks"><span data-move-zone="supply">▧ Risorse ${game.supplyCount}</span><span data-move-zone="invocations">▧ Invocazioni ${game.invocationCount}</span><button class="discard-button" data-action="open-discard" data-move-zone="discard" aria-haspopup="dialog">↺ Scarti ${game.discard.length}</button></div></div></div>${own?`<div class="self-station">${station(own)}${handDrawerMarkup(own)}</div>`:'<div class="empty">Osservi il circolo. Le mani dei partecipanti restano coperte.</div>'}</section><aside class="sidebar"><section class="narrative"><div class="eyebrow">✧ &nbsp; Il racconto del circolo</div><p class="narrative-text">${esc(narrativeText)}</p><div class="presentation" data-presentation>${narrationBusy?'Presentazione del movimento…':Date.now()<presentationEnd?'Il circolo osserva…':'Ogni movimento lascia una traccia.'}</div></section>${pendingEffectPanel(view,reason,forcedEntryChoice?.sourceCardId===game.pendingEffect?.sourceCardId?forcedEntryChoice?.slot:undefined)}${game.manualMode?'':challengePanel(view,reason)}${game.manualMode?manualControlPanel():`<section class="action-panel"><h3>${game.phase==='ended'?(winner?'Partita conclusa':'Fine del test'):game.pendingEffect?'Completa l’abilità':game.challenge?'Turno sospeso per la sfida':own?.id===game.currentPlayerId?'È il tuo turno':`Turno di ${esc(currentName())}`}</h3><div class="hint">${game.phase==='ended'?esc(game.stopReason??'Limite tecnico raggiunto'):`${game.actionsRemaining} ${game.actionsRemaining===1?'azione disponibile':'azioni disponibili'}`}</div><div class="action-buttons"><button class="primary" data-action="draw" ${buttonDisabled('draw')}>✧ &nbsp; Pesca una risorsa</button><button data-action="end-turn" ${buttonDisabled('endTurn')}>Termina il turno →</button></div><p class="disabled-reason">${esc(reason||'Ispeziona un Demone nel Limbo per scegliere dove evocarlo e controllare il pagamento.')}</p>${game.phase==='ended'?`<p class="hint">${winner?`${esc(winner.name)} ha raggiunto cinque Gemme.`:'Sessione terminata senza vincitore.'}</p>`:''}</section>`}<details class="history"><summary>Cronologia · ${game.events.length} eventi</summary><ol>${game.events.map(e=>`<li>${esc(moveEventText(e,game))}</li>`).join('')}</ol></details></aside></div><div class="game-actions"><span>${game.presetId===ALE_BETA?ALE_BETA_LABEL:game.presetId===TOM_NO_ARTIFACTS?gameModes.noArtifacts.label:game.manualMode?'Tavolo manuale':isAutomaticAuthorPreset(game.presetId)?'Carte dell’autore':game.presetId==='challenge-fixtures'?'Sfide TEST':'Base TEST'} · stato v${game.version}${isAutomaticAuthorPreset(game.presetId)||game.manualMode?'':' · carte fixture'}</span><div>${view.hostId===view.viewerId&&game.phase==='playing'?'<button class="small quiet" data-action="stop">Interrompi test</button>':''}<button class="small quiet" data-action="leave">Esci dal tavolo</button></div></div></main>`}
function allCards():CardInstance[]{const game=presentationFrame?.game??view?.game;return game?[...game.limbo,...game.discard,...game.players.flatMap(p=>[...(p.hand??[]),...p.revealedHand,...p.piles.flat(),...(p.familiar?[p.familiar]:[]),...(p.artifact?[p.artifact]:[])])]:[]}
function actionLabel(action:GameAction){
  if(action.type==='manualCard'){
    if(action.operation==='show')return 'Mostra la carta a tutti';
    if(action.operation==='hide')return 'Riprendi la carta in mano';
    if(action.operation==='discard')return 'Metti negli scarti';
    if(action.operation==='shuffle')return 'Rimischia nel mazzo';
    if(action.operation==='limbo')return 'Metti nel Limbo';
    if(action.operation==='star')return 'Aggiungi 1 stella';
    if(action.targetId)return `Dai a ${view?.game?.players.find(player=>player.id===action.targetId)?.name??'un altro Magista'}`;
    return `Metti nella tua Cerchia · Slot ${(action.slot??0)+1}`;
  }
  if(action.type==='activate')return 'Attiva l’effetto del demone · 1 azione';
  if(action.type==='installArtifact')return view?.game?.players.find(player=>player.id===view?.viewerId)?.artifact?'Gioca e sostituisci il Manufatto attivo · 0 azioni':'Gioca come Manufatto attivo · 0 azioni';
  if(action.type==='activateArtifact'){const artifact=allCards().find(card=>card.instanceId===action.cardId);return `Attiva il Manufatto · ${artifact&&['author-artifact-sfera','author-artifact-abadir'].includes(CARD_DEFINITIONS[artifact.definitionId].effect)?'0':'1'} azioni`}
  if(action.type==='playMagic'){
    const target=action.targetId?view?.game?.players.find(player=>player.id===action.targetId)?.name:undefined;
    const demon=action.demonId?allCards().find(card=>card.instanceId===action.demonId):undefined;
    const payment=(action.paymentIds??[]).map(id=>allCards().find(card=>card.instanceId===id)).filter((card):card is CardInstance=>!!card).map(card=>CARD_DEFINITIONS[card.definitionId].name).join(' + ');
    const source=action.sourceCardId?allCards().find(card=>card.instanceId===action.sourceCardId):undefined;
    return `Usa la Magia · 1 azione${target?` · bersaglio ${target}`:''}${demon?` · ${CARD_DEFINITIONS[demon.definitionId].name}`:''}${action.slot!==undefined?` · Slot ${action.slot+1}`:''}${source?` · copia ${CARD_DEFINITIONS[source.definitionId].name}`:''}${payment?` · scarta ${payment}`:''}`;
  }
  if(action.type==='summon'){const cards=allCards();const payment=action.paymentIds.map(id=>cards.find(c=>c.instanceId===id)).filter((card):card is CardInstance=>!!card);if(isAutomaticAuthorPreset(view?.game?.presetId)){const total=payment.reduce((sum,card)=>sum+(CARD_DEFINITIONS[card.definitionId]?.resourceValue??0),0);const breakdown=payment.map(card=>{const def=CARD_DEFINITIONS[card.definitionId];return `${def.resourceValue??0} ${def.element??''}`}).join(' + ');return `Evoca nello Slot ${action.slot+1} · paga ${total} energia${breakdown?` (${breakdown})`:''}`}return `Evoca nello Slot ${action.slot+1} · paga ${payment.length} ${payment.length===1?'risorsa':'risorse'}`}
  return view?.game?challengeActionLabel(action,view.game):action.type;
}
function magicUsageHint(definition:typeof CARD_DEFINITIONS[string]):string{
  if(definition.category!=='magic')return '';
  const hints:Record<string,string>={
    'author-magic-bididi':'Nel tuo turno: scegli un avversario con Gemme e le carte da scartare per almeno 3 Aria. Non è disponibile se hai già 4 Gemme.',
    'author-magic-abracadabra':'Nel tuo turno: scegli un avversario con carte in mano. Dopo lo scambio scegli privatamente la carta da restituirgli.',
    'author-magic-psicacogia':'Nel tuo turno: scegli il Demone del Limbo, lo Slot di destinazione e il Tributo da scartare per almeno 1 Fuoco. La Magia non può pagare sé stessa.',
    'author-magic-illuminazione':'Nel tuo turno: scegli un tuo Demone attivo non bloccato e un altro Demone attivo con effetto A o P disponibile. Gli effetti A copiati si risolvono subito.',
    'author-magic-hocus':'Nel tuo turno: sposta fino a due Demoni non attivi fra le tue pile. La destinazione deve avere una cima e spazio libero; puoi terminare prima.',
    'author-magic-pranayama':'Reazione alla pesca avversaria: il gioco ti propone se usarla, poi scegli una delle due carte. Non si attiva liberamente dalla mano.',
    'author-magic-karma':'Reazione a un effetto Demone: il gioco ti propone se annullarlo. L’annullamento dura finché il Demone lascia quella Cerchia.',
    'author-magic-geomanzia':'Durante una sfida Boss: usa la Magia nella tua finestra di intervento. Ruota il Boss di due posizioni e impedisce gli Spostastelle.',
    'author-magic-venerare':'Durante una sfida Boss: usa la Magia quando hai priorità per interrompere la sfida e rimescolare il mazzo Boss coperto.',
    'author-magic-richiamo':'Effetto provvisorio: nel tuo turno scopri il Boss e ruotalo di una posizione in senso orario; aggiungi 2 ★ al tuo totale fino a fine turno. Costa 1 azione e richiede un Boss presente.',
  };
  return hints[definition.effect]??'';
}
function paymentBuilderMarkup(card:CardInstance,definition:typeof CARD_DEFINITIONS[string],summons:Extract<GameAction,{type:'summon'}>[]):string{
  if(!modal||modal.type!=='card')return '';
  const paymentModal=modal;
  const game=view?.game;
  const own=game?.players.find(player=>player.id===view?.viewerId);
  const mayAssemble=!!game&&definition.category==='demon'&&game.limbo.some(candidate=>candidate.instanceId===card.instanceId)&&game.currentPlayerId===view?.viewerId&&game.actionsRemaining>0&&!game.pendingEffect&&!game.challenge;
  if(!mayAssemble||!own)return '';
  const slots=summons.length?[...new Set(summons.map(action=>action.slot))]:own.piles.flatMap((pile,slot)=>pile.length<PRESET.pileLimit?[slot]:[]);
  if(!slots.length)return '';
  const resources=(own?.hand??[]).filter(candidate=>resourceValue(CARD_DEFINITIONS[candidate.definitionId])>0);
  const selected=new Set(paymentModal.selectedPaymentIds.filter(id=>resources.some(candidate=>candidate.instanceId===id)));
  const selectedCards=resources.filter(candidate=>selected.has(candidate.instanceId));
  const slot=preferredSummonSlot(slots,own.piles,paymentModal.selectedSlot)!;
  const total=selectedCards.reduce((sum,candidate)=>sum+resourceValue(CARD_DEFINITIONS[candidate.definitionId]),0);
  const artifactEffect=own.artifact?CARD_DEFINITIONS[own.artifact.definitionId].effect:undefined;
  const adjustedDefinition=aleFamiliarDiscount(own,adjustedSummonDefinition(own,definition,game.turnNumber),paymentModal.useFamiliar);
  const paymentError=validatePayment(resources,adjustedDefinition,[...selected],own.temporaryEarthWildcard?'Terra':undefined);
  const adjustedRequirement=adjustedDefinition.costRequirement;
  const adjustedElemental=adjustedRequirement?selectedCards.reduce((sum,candidate)=>{const resource=CARD_DEFINITIONS[candidate.definitionId];const yowie=own.temporaryEarthWildcard&&(resource.tribute?.elements??[resource.element]).includes('Terra');return sum+(paysElement(resource,adjustedRequirement.element)||yowie?resourceValue(resource):0)},0):0;
  const warning=total<adjustedDefinition.cost
    ? `Valore non sufficiente: ${total}/${adjustedDefinition.cost} energia.`
    : adjustedRequirement&&adjustedElemental<adjustedRequirement.minimum
      ? `Elemento ${adjustedRequirement.element} mancante: ${adjustedElemental}/${adjustedRequirement.minimum} energia ${adjustedRequirement.element}. Etere vale come jolly.`
      : '';
  const blocked=inputReason();
  return `<section class="payment-builder" aria-label="Scegli le carte per il pagamento">
    <div class="payment-heading"><div><h4>Pagamento dalla tua mano</h4><p>Seleziona le carte da spendere. L’eccedenza non dà resto.${artifactEffect==='author-artifact-distributore'?' Distributore di caramelle riduce di 1 costo e requisito elementale.':artifactEffect==='author-artifact-kit-goetia'&&own.artifact?.actionUsedTurn!==game.turnNumber?' Kit Goetia può ignorare il requisito elementale per questa evocazione.':''}${own.temporaryEarthWildcard?' Yowie rende jolly le carte che includono Terra fino a fine turno.':''}</p></div><strong>${total} / ${adjustedDefinition.cost}</strong></div>
    ${own.familiar?`<button class="small" data-action="toggle-familiar" aria-pressed="${!!paymentModal.useFamiliar}" ${own.familiar.blocked?'disabled':''}>${paymentModal.useFamiliar?'✓ ':''}Usa ${esc(CARD_DEFINITIONS[own.familiar.definitionId].name)} · 3 energia${own.familiar.blocked?' · addormentato':' (si addormenta)'}</button>`:''}
    <div class="payment-cards ${resources.length>5?'two-rows':'one-row'}" aria-label="Risorse disponibili">${resources.map(candidate=>{const candidateDefinition=CARD_DEFINITIONS[candidate.definitionId];const isSelected=selected.has(candidate.instanceId);return `<button type="button" class="payment-card ${isSelected?'selected':''}" data-payment-card="${esc(candidate.instanceId)}" aria-pressed="${isSelected}" aria-label="${isSelected?'Deseleziona':'Seleziona'} ${esc(candidateDefinition.name)}, ${resourceValue(candidateDefinition)} energia ${esc(candidateDefinition.element)}">${cardMarkup(candidate,false)}<span class="payment-check" aria-hidden="true">${isSelected?'✓':'+'}</span></button>`}).join('')||'<p class="empty">Non hai Risorse in mano.</p>'}</div>
    <div class="payment-footer"><div class="payment-slots" aria-label="Slot di evocazione">${slots.map(candidateSlot=>`<button type="button" class="small ${candidateSlot===slot?'selected':''}" data-payment-slot="${candidateSlot}" aria-pressed="${candidateSlot===slot}">Slot ${candidateSlot+1}</button>`).join('')}</div><button class="primary payment-confirm" data-action="confirm-payment" ${blocked||paymentError?'disabled':''}>Paga ed evoca nello Slot ${slot+1}</button></div>
    <p class="payment-status ${warning?'warning':'valid'}" role="status">${esc(blocked||warning||`Pagamento valido: verranno spese ${selected.size} ${selected.size===1?'carta':'carte'} per ${total} energia.`)}</p>
  </section>`;
}
function modalMarkup(){if(modal?.type==='discard')return discardDialogMarkup();if(!modal)return '';let contents='';if(modal.type==='author-demon'){contents=authorDemonInspection(modal.id)}else if(modal.type==='card'){const card=modal.card;const def=CARD_DEFINITIONS[card.definitionId];const acts=(view?.game?.legalActions??[]).map((action,index)=>({action,index})).filter(({action})=>('cardId' in action)&&action.cardId===card.instanceId);const summons=acts.filter((entry):entry is {action:Extract<GameAction,{type:'summon'}>;index:number}=>entry.action.type==='summon');const otherActs=acts.filter(({action})=>action.type!=='summon');const paymentMarkup=def?paymentBuilderMarkup(card,def,summons.map(({action})=>action)):'';contents=`<div class="dialog-head"><h2>Dentro la carta</h2><button class="quiet" data-action="close-modal" aria-label="Chiudi finestra">✕</button></div><div class="inspect-grid">${cardMarkup(card,false)}<div class="inspect-copy"><div class="eyebrow">${def?.fixture?'Fixture tecnica · non ufficiale':'Carta dell’autore'}</div><h3 style="margin:13px 0">${esc(def?.name)}</h3><p>${effectTextMarkup(def?.description)}</p>${def?.category==='magic'?`<p class="hint magic-usage">${esc(magicUsageHint(def))}</p>`:''}${def?.tribute?`<p><strong>Tributo:</strong> ${esc(def.tribute.elements.map(element=>`${def.resourceValue} ${element}`).join(" oppure "))}<br><strong>Sfida:</strong> ${esc(def.tribute.challenge)}</p>${!def.tribute.automated?'<p class="hint">Effetto principale non automatizzato. La carta resta utilizzabile come Tributo e per la Sfida indicata.</p>':''}`:''}${paymentMarkup}<div class="inspect-actions">${otherActs.map(({action,index})=>`<button class="${action.type==='activate'?'primary':''}" data-command-index="${index}" ${inputReason()?'disabled':''}>${esc(actionLabel(action))}</button>`).join('')}</div>${paymentMarkup?'':`<p class="hint">${esc(inputReason()||(!acts.length?(def?.category==='resource'?(def.modifier?.kind==='per-gem-undefined'?'−1 per Gemma è bloccato: la formula non è definita.':def.modifier?'Puoi impegnare il pentagono durante la preparazione di una sfida quando il motore lo consente.':def.starshifter?'Usa una sola modalità nella finestra Spostastelle assegnata dal server.':'Questa risorsa viene selezionata come pagamento durante un’evocazione.'):'Nessuna azione disponibile: verifica risorse, azioni residue e posizione nella Pila.'):'L’evocazione richiede un clic esplicito.'))}</p>`}</div></div>`}else if(modal.type==='pile'){const {playerId,slot}=modal;const player=view?.game?.players.find(p=>p.id===playerId);const pile=player?.piles[slot]??[];contents=`<div class="dialog-head"><div><h2>Slot ${slot+1} · Cerchia di ${esc(player?.name)}</h2><p class="hint">${pile.length} / 3 carte · dal fondo alla cima. Solo la cima contribuisce effetti e stelle.</p></div><button class="quiet" data-action="close-modal" aria-label="Chiudi finestra">✕</button></div><div class="pile-gallery">${pile.map((c,i)=>`<div><p class="hint">${i===pile.length-1?'↑ Cima della Pila':'Fondo della Pila'}</p>${cardMarkup(c)}</div>`).join('')||'<p class="empty">Lo slot è vuoto. Scegli una carta nel Limbo per evocarla qui.</p>'}</div>`}else{const asset=ORIGINAL_ASSETS.find(a=>a.id===(modal as {id:string}).id);if(asset)contents=`<div class="dialog-head"><div><h2>${esc(asset.name)}</h2><p class="hint">${AUTHOR_TRIBUTE_CARDS.some(def=>def.imagePath===asset.imagePath)?'Questa variante è nel mazzo della demo':'Riferimento da consultare'}</p></div><button class="quiet" data-action="close-modal" aria-label="Chiudi finestra">✕</button></div><img class="original-zoom" src="${esc(asset.imagePath)}" alt="${esc(asset.name)}" /><p class="hint" style="margin-top:20px">${esc(asset.description)}<br>${esc(asset.source)}</p><p class="hint">${AUTHOR_TRIBUTE_CARDS.some(def=>def.imagePath===asset.imagePath)?'Immagine originale collegata alla Risorsa giocabile. Le altre varianti del gruppo possono avere modificatori differenti.':esc(asset.disabledReason)}</p>${asset.variants.length>1?`<details><summary class="hint">${asset.variants.length} varianti del riferimento</summary><div class="pile-gallery" style="margin-top:16px">${asset.variants.map(v=>`<a href="${esc(v.imagePath)}" target="_blank" rel="noopener" aria-label="Apri variante ${esc(v.id)}"><img src="${esc(v.imagePath)}" alt="Variante ${esc(v.id)}" loading="lazy" style="width:120px;height:auto" /></a>`).join('')}</div></details>`:''}`}
  return `<div class="overlay" data-overlay><section class="dialog" role="dialog" aria-modal="true" aria-label="Ispezione carta" tabindex="-1">${contents}</section></div>`;
}
function discardDialogMarkup(){
  const cards=[...(view?.game?.discard??[])].reverse();
  return `<div class="overlay" data-overlay><section class="dialog discard-dialog" role="dialog" aria-modal="true" aria-label="Scarti" tabindex="-1"><div class="dialog-head"><div><h2>Scarti · ${cards.length}</h2><p class="hint">Dalla carta più recente. Clicca una carta per ingrandirla.</p></div><button class="quiet" data-action="close-modal" aria-label="Chiudi finestra">✕</button></div><div class="pile-gallery">${cards.map(card=>cardMarkup(card)).join('')||'<p class="empty">Non ci sono carte negli scarti.</p>'}</div></section></div>`;
}
function render(){
  const gameScroll=app.querySelector('.table-surface')?{left:window.scrollX,top:window.scrollY}:null;
  const authoritativeView = view;
  if (view?.game && presentationFrame) view = { ...view, game: presentationFrame.game };
  const inviteInput=document.querySelector<HTMLInputElement>('#join-form input[name="code"]');
  const inviteValue=inviteInput?.value;
  const inviteFocused=!!inviteInput&&document.activeElement===inviteInput;
  const wasModal=!!document.querySelector('.dialog');
  const dialogScroll=document.querySelector('.dialog')?.scrollTop??0;
  const handScroll=document.querySelector('.hand-drawer > .hand')?.scrollLeft??0;
  const opponentsScroll=document.querySelector('.opponents')?.scrollLeft??0;
  const toolbarScroll=document.querySelector('.table-jump')?.scrollLeft??0;
  const menuScrolls=new Map(Array.from(document.querySelectorAll<HTMLElement>('.toolbar-menu')).map(menu=>[menu.dataset.challengeSection,menu.querySelector('.toolbar-content')?.scrollTop??0]));
  const historyOpen=document.querySelector<HTMLDetailsElement>('.history')?.open??false;
  const dialogDetails=Array.from(document.querySelectorAll<HTMLDetailsElement>('.dialog details')).map(node=>node.open);
  const challengeDetails=new Map(Array.from(document.querySelectorAll<HTMLDetailsElement>('[data-challenge-section]')).map(node=>[node.dataset.challengeSection,node.open]));
  const active=document.activeElement as HTMLElement|null;
  const opponentsFocused=active?.classList.contains('opponents');
  const activeKey=active?.dataset.action;
  const fromDiscardToolbar=active?.matches('.toolbar-discard');
  const activeCard=active?.dataset.card;
  const activeOriginal=active?.dataset.original;
  const activeAuthorDemon=active?.dataset.authorDemonOpen;
  const activeCommand=active?.dataset.commandIndex;
  const activePaymentCard=active?.dataset.paymentCard;
  const activePaymentSlot=active?.dataset.paymentSlot;
  const activePile=active?.dataset.pilePlayer;
  const paceFocused=active?.matches('[data-move-pace]');
  const activeSelector=fromDiscardToolbar?'.toolbar-discard':activePaymentCard?`[data-payment-card="${CSS.escape(activePaymentCard)}"]`:activePaymentSlot!==undefined?`[data-payment-slot="${CSS.escape(activePaymentSlot)}"]`:activeCard?`[data-card="${CSS.escape(activeCard)}"]`:activeOriginal?`[data-original="${CSS.escape(activeOriginal)}"]`:activeAuthorDemon?`[data-author-demon-open="${CSS.escape(activeAuthorDemon)}"]`:activeKey?`[data-action="${CSS.escape(activeKey)}"]`:activeCommand!==undefined?`[data-command-index="${CSS.escape(activeCommand)}"]`:activePile?`[data-pile-player="${CSS.escape(activePile)}"][data-pile-slot="${CSS.escape(active?.dataset.pileSlot??'')}"]`:active?.matches('.hand-drawer > .hand')?'.hand-drawer > .hand':'';
  if(!wasModal&&modal&&active)returnFocusSelector=activeSelector;
  const disconnectedMarkup=disconnected?`<div class="notice disconnected" role="status"><span>Connessione interrotta. ${esc(error)} ${reconnectAttempts<3?'Tentativo di rientro in corso…':'I tentativi automatici sono terminati.'}</span><button class="small" data-action="reconnect" ${busy?'disabled':''}>Rientra</button><button class="small quiet" data-action="leave">Torna al menu</button></div>`:'';
  app.innerHTML=`<div class="${view?.game?'game-shell':'shell'}">${header()}${disconnectedMarkup}${view?(view.game?gamePage():lobby()):page==='home'?home():page==='create'?createPage():page==='browse'?browsePage():page==='profile'?profilePage():page==='help'?helpPage():page==='demons'?authorDemonsPage():originalsPage()}</div>${modalMarkup()}`;
  addFullscreenControl();
  if(view?.game?.manualMode&&!view.game.challenge&&!view.game.pendingEffect){const panel=document.querySelector('.manual-control-panel');if(panel)panel.insertAdjacentHTML('beforebegin',challengePanel(view,inputReason()));const title=document.querySelector('.challenge-panel h3');if(title?.textContent==='Sfide TEST')title.textContent='Boss provvisori e duelli'}
  arrangeGameLayout(app);
  const hand=document.querySelector('.hand-drawer > .hand');if(hand)hand.scrollLeft=handScroll;
  const opponents=document.querySelector('.opponents');if(opponents)opponents.scrollLeft=opponentsScroll;
  const toolbar=document.querySelector('.table-jump');if(toolbar)toolbar.scrollLeft=toolbarScroll;
  const history=document.querySelector<HTMLDetailsElement>('.history');if(history)history.open=historyOpen;
  document.querySelectorAll<HTMLDetailsElement>('.dialog details').forEach((node,index)=>{node.open=dialogDetails[index]??false});
  document.querySelectorAll<HTMLDetailsElement>('[data-challenge-section]').forEach(node=>{const previous=challengeDetails.get(node.dataset.challengeSection);if(previous!==undefined)node.open=previous});
  openRequiredGameMenu(app);
  document.querySelectorAll<HTMLElement>('.toolbar-menu').forEach(menu=>{const body=menu.querySelector('.toolbar-content');const scroll=menuScrolls.get(menu.dataset.challengeSection);if(body&&scroll!==undefined)body.scrollTop=scroll});
  if(modal&&!wasModal)document.querySelector<HTMLElement>('.dialog')?.focus();
  else if(modal&&wasModal){const target=activeSelector?document.querySelector<HTMLElement>(`.dialog ${activeSelector}`):null;(target??document.querySelector<HTMLElement>('.dialog'))?.focus({preventScroll:true});const dialog=document.querySelector('.dialog');if(dialog)dialog.scrollTop=dialogScroll}
  else if(wasModal&&returnFocusSelector)document.querySelector<HTMLElement>(returnFocusSelector)?.focus({preventScroll:true});
  else if(activeSelector&&view?.game)document.querySelector<HTMLElement>(activeSelector)?.focus({preventScroll:true});
  else if(opponentsFocused)document.querySelector<HTMLElement>('.opponents')?.focus({preventScroll:true});
  if(page==='manual'&&!view){const shell=document.querySelector('.shell');if(shell)shell.innerHTML=`${header()}${manualCreatePage()}`}
  document.querySelector('.boss-arena')?.setAttribute('data-move-zone', 'boss');
  if(gameScroll&&view?.game)window.scrollTo({...gameScroll,behavior:'instant'});
  moveDOM.update(app, presentationFrame, movePace, phaseDurations(movePace).movement);
  if(activeKey==='draw'||activeKey==='end-turn')app.querySelector<HTMLElement>(`.floating-controls [data-action="${activeKey}"]`)?.focus({preventScroll:true});
  positionGameMenus(app);
  const restoredInvite=app.querySelector<HTMLInputElement>('#join-form input[name="code"]');
  if(restoredInvite&&inviteValue!==undefined){restoredInvite.value=inviteValue;if(inviteFocused)restoredInvite.focus({preventScroll:true});}
  if(paceFocused)app.querySelector<HTMLElement>('[data-move-pace]')?.focus({preventScroll:true});
  view = authoritativeView;
}
async function runAction(action:()=>Promise<void>){if(busy)return;busy=true;error='';try{await refreshProfile();await action()}catch(e){error=(e as Error).message;toast(error)}finally{busy=false;render()}}

app.addEventListener('toggle',event=>{const menu=event.target;if(menu instanceof HTMLDetailsElement&&menu.matches('.toolbar-menu')&&menu.open){app.querySelectorAll<HTMLDetailsElement>('.toolbar-menu[open]').forEach(other=>{if(other!==menu)other.open=false});positionGameMenus(app)}},true);
window.addEventListener('scroll',()=>positionGameMenus(app),{passive:true});
app.addEventListener('keydown',event=>{if(event.key==='Escape'){const menu=app.querySelector<HTMLDetailsElement>('.toolbar-menu[open]');if(menu){event.preventDefault();menu.open=false;menu.querySelector<HTMLElement>('summary')?.focus({preventScroll:true})}}});

app.addEventListener('click',event=>{
  const target=event.target as HTMLElement;
  if(!target.closest('.toolbar-menu'))app.querySelectorAll<HTMLDetailsElement>('.toolbar-menu[open]').forEach(menu=>{menu.open=false});
  if(target.matches('[data-overlay]')){modal=null;render();return}
  const button=target.closest<HTMLButtonElement>('button');if(!button||button.disabled)return;
  if(button.dataset.action==='toggle-hand'){toggleHand();return}
  if(button.dataset.action==='open-discard'){modal={type:'discard'};render();return}
  if(button.dataset.action==='open-challenge-reactions'||button.dataset.action==='open-effect-reactions'){const key=button.dataset.action==='open-effect-reactions'?'effect':'challenges';const menu=app.querySelector<HTMLDetailsElement>(`[data-toolbar-menu="${key}"]`);if(menu){menu.open=true;positionGameMenus(app);menu.querySelector<HTMLElement>('summary')?.focus({preventScroll:true})}return}
  if(button.dataset.action?.startsWith('go-')){const selector=({'go-limbo':'.center-area','go-opponents':'.opponents-label'} as Record<string,string>)[button.dataset.action];if(selector){app.querySelector(selector)?.scrollIntoView({block:'start',behavior:'instant'});return}}
  if(button.dataset.action==='reset-demon-filters'){resetAuthorDemonFilters();return}
  if(button.dataset.page){if(view){toast('Esci dalla stanza per aprire questa pagina.');return}setPage(button.dataset.page as Page);return}
  if(button.dataset.join){void runAction(async()=>{const joined=await api<{roomId:string}>('/api/join','POST',{roomId:button.dataset.join});await connect(joined.roomId)});return}
  if(button.dataset.paymentCard&&modal?.type==='card'){const id=button.dataset.paymentCard;modal.selectedPaymentIds=modal.selectedPaymentIds.includes(id)?modal.selectedPaymentIds.filter(candidate=>candidate!==id):[...modal.selectedPaymentIds,id];render();return}
  if(button.dataset.paymentSlot!==undefined&&modal?.type==='card'){modal.selectedSlot=Number(button.dataset.paymentSlot);render();return}
  if(button.dataset.card){const card=allCards().find(c=>c.instanceId===button.dataset.card);if(card){modal={type:'card',card,selectedPaymentIds:[]};render()}return}
  if(button.dataset.currentTribute){modal={type:'card',card:{instanceId:`catalog-${button.dataset.currentTribute}`,definitionId:button.dataset.currentTribute},selectedPaymentIds:[]};render();return}
  if(button.dataset.original){modal={type:'original',id:button.dataset.original};render();return}
  if(button.dataset.authorDemonOpen){modal={type:'author-demon',id:button.dataset.authorDemonOpen};render();return}
  if(button.dataset.activateIndex!==undefined){const action=view?.game?.legalActions[Number(button.dataset.activateIndex)];if(action?.type==='activate')sendCommand(action);return}
  if(button.dataset.pilePlayer){modal={type:'pile',playerId:button.dataset.pilePlayer,slot:Number(button.dataset.pileSlot)};render();return}
  if(button.dataset.commandIndex!==undefined){const action=view?.game?.legalActions[Number(button.dataset.commandIndex)];if(action)sendCommand(action);return}
  if(button.dataset.removeBot){sendLobby({type:'removeBot',id:button.dataset.removeBot});return}
  if(button.dataset.removeSeat){sendLobby({type:'removeSeat',id:button.dataset.removeSeat});return}
  switch(button.dataset.action){
    case 'home':if(view){toast('Usa “Esci dalla stanza” per tornare al menu.')}else setPage('home');break;
    case 'refresh':void refreshRooms();break;
    case 'leave':void leave();break;
    case 'reconnect':{const id=view?.roomId??rememberedRoom;if(id){reconnectAttempts=0;void connect(id)}break}
    case 'ready':{const own=view?.seats.find(s=>s.id===view?.viewerId);if(own)sendLobby({type:'ready',ready:!own.ready});break}
    case 'add-bot':sendLobby({type:'addBot',name:document.querySelector<HTMLSelectElement>('#bot-name')?.value,difficulty:(document.querySelector<HTMLSelectElement>('#bot-difficulty')?.value??'hard') as 'easy'|'medium'|'hard'});break;
    case 'start':void enterFullscreen();sendLobby({type:'start'});break;
    case 'stop':sendLobby({type:'stop'});break;
    case 'fullscreen':void toggleFullscreen();break;
    case 'draw':sendCommand({type:'draw'});break;
    case 'end-turn':sendCommand({type:'endTurn'});break;
    case 'toggle-familiar':if(modal?.type==='card'){modal.useFamiliar=!modal.useFamiliar;render()}break;
    case 'confirm-payment':if(modal?.type==='card'){const paymentModal=modal;const summons=(view?.game?.legalActions??[]).filter((action):action is Extract<GameAction,{type:'summon'}>=>action.type==='summon'&&action.cardId===paymentModal.card.instanceId);const own=view?.game?.players.find(player=>player.id===view?.viewerId);const slot=preferredSummonSlot(summons.map(action=>action.slot),own?.piles??[],paymentModal.selectedSlot);if(slot!==undefined)sendCommand({type:'summon',cardId:paymentModal.card.instanceId,slot,paymentIds:[...paymentModal.selectedPaymentIds],...(paymentModal.useFamiliar?{useFamiliar:true}:{})})}break;
    case 'copy-code':if(navigator.clipboard)void navigator.clipboard.writeText(view?.code??'').then(()=>toast('Codice copiato'),()=>toast(`Codice stanza: ${view?.code??''}`));else toast(`Codice stanza: ${view?.code??''}`);break;
    case 'close-modal':modal=null;render();break;
    case 'expand-limbo':{const node=document.createElement('div');node.className='overlay';node.dataset.overlay='';node.innerHTML=`<section class="dialog" role="dialog" aria-modal="true" aria-label="Limbo espanso" tabindex="-1"><div class="dialog-head"><h2>Il Limbo</h2><button class="quiet" data-action="close-limbo" aria-label="Chiudi finestra">✕</button></div><div class="pile-gallery">${view?.game?.limbo.map(c=>cardMarkup(c)).join('')}</div></section>`;app.append(node);node.querySelector<HTMLElement>('.dialog')?.focus();break}
    case 'close-limbo':document.querySelector('.overlay')?.remove();break;
  }
});
app.addEventListener('input',handleAuthorDemonFilter);
app.addEventListener('change',event=>{
  const paceSelect=(event.target as HTMLElement).closest<HTMLSelectElement>('[data-move-pace]');
  if(paceSelect){const value=paceSelect.value;if(value==='fast'||value==='normal'||value==='guided'){movePace=value;storage.set('demonicute.movePace',value);}return;}
  const select=event.target as HTMLSelectElement;
  if (select.id === 'bot-name') {
    const name = BOT_NAMES.find(candidate => candidate === select.value);
    const hint = app.querySelector('#bot-description');
    if (hint) hint.textContent = name ? botDescriptions[name] : '';
    return;
  }
  if (select.id === 'home-mode') {
    const mode = modeKeys.find(key => gameModes[key].presetId === select.value);
    if (!mode) return;
    selectedMode = mode;
    app.querySelector<HTMLElement>('[data-create-selected-mode]')!.dataset.page = gameModes[selectedMode].page;
    app.querySelector<HTMLElement>('#home-mode-detail')!.innerHTML = homeModeDetail();
    app.querySelector<HTMLElement>('#home-mode-preview')!.innerHTML = homeModePreview();
    app.querySelector('.notice')!.outerHTML = notice();
    return;
  }
  if(select.matches('[data-forced-entry-slot]')&&view?.game?.pendingEffect?.kind==='forced-entry-place'){
    forcedEntryChoice={sourceCardId:view.game.pendingEffect.sourceCardId,slot:Number(select.value)};
    render();
  }
});
app.addEventListener('change',handleAuthorDemonFilter);
app.addEventListener('submit',event=>{
  event.preventDefault();const form=event.target as HTMLFormElement;const data=new FormData(form);
  if(form.id==='create-form')void runAction(async()=>{
    const capacity=Number(data.get('capacity')),botCount=Number(data.get('bots')),botsOnly=data.has('botsOnly');
    if(botCount+(botsOnly?0:1)>capacity)throw new Error('I bot e il tuo posto superano la capienza del tavolo. Aumenta i posti o riduci i bot.');
    if(botsOnly&&botCount<2)throw new Error('Un tavolo di soli bot richiede almeno due bot.');
    const options:CreateOptions={presetId:gameModes[selectedMode].presetId,name:String(data.get('name')),capacity,isPrivate:data.has('isPrivate'),bots:Array.from({length:botCount},()=>String(data.get('difficulty')) as 'easy'|'medium'|'hard'),botsOnly,paceMs:Number(data.get('paceMs')),maxTurns:Number(data.get('maxTurns'))};
    const created=await api<{roomId:string;code:string}>('/api/rooms','POST',options);await connect(created.roomId);
  });
  if(form.id==='manual-create-form')void runAction(async()=>{
    const options:CreateOptions={presetId:gameModes.manual.presetId,name:String(data.get('name')),capacity:Number(data.get('capacity')),isPrivate:data.has('isPrivate'),bots:[],paceMs:Number(data.get('paceMs')),maxTurns:500};
    const created=await api<{roomId:string;code:string}>('/api/rooms','POST',options);await connect(created.roomId);
  });
  if(form.id==='join-form')void runAction(async()=>{const joined=await api<{roomId:string}>('/api/join','POST',{code:String(data.get('code')).trim().toUpperCase()});await connect(joined.roomId)});
  if(form.id==='profile-form')void runAction(async()=>{profile=await api<SessionProfile>('/api/session','PATCH',{nickname:String(data.get('nickname')).trim()});storage.set('demonicute.nickname',profile.nickname);toast('Nickname aggiornato');setPage('home')});
});
document.addEventListener('keydown',event=>{
  const dialog=document.querySelector<HTMLElement>('.dialog');
  if(!dialog){if(event.key==='Escape'&&handOpen&&!event.defaultPrevented)toggleHand();return;}
  if(event.key==='Escape'){modal=null;render();return}
  if(event.key==='Tab'){const items=Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled),a[href],input,select,[tabindex="0"]'));const first=items[0],last=items.at(-1);if(event.shiftKey&&(document.activeElement===first||document.activeElement===dialog)){event.preventDefault();last?.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus()}}
});
document.addEventListener('fullscreenchange',()=>{if(view?.game)render()});
setInterval(()=>{if(view?.game&&!narrationBusy&&presentationEnd>0&&Date.now()>=presentationEnd){presentationEnd=0;render()}},150);
async function init(){try{try{rememberedRoom=sessionStorage.getItem('demonicute.room')}catch{}await refreshProfile();render();if(rememberedRoom)await connect(rememberedRoom)}catch(e){error=(e as Error).message;toast(`Impossibile aprire la sessione: ${error}`)}finally{busy=false;render()}}
render();void init();
