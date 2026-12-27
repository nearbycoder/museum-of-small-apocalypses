import {crest} from '../icons.js'
import {Act as A,Q,S} from './engine.js'
import {exhibits as worlds,fmt,duration,roman,eras,quantity} from './catalog.js'
import {studies,combinations} from './studies.js'
import {script} from './audio.js'
import {icon,pressed,disabled,B,go,tab,apply,paper,choices,head,note,lead,eyebrow,money,detail,rule,list,progress,required,bank,aside,row,exact} from './print.js'
import {tabs} from './cabinet.js'
import {lines} from './morning.js'
const web='https://github.com/nearbycoder/museum-of-small-apocalypses'
const storyTabs=d=>tabs(d,[['journal','Goals','star'],['voices','Voices','sound'],['guide','Field notes','book'],['help','Controls','pad'],['accounts','Ledger','curiosity']])
const settingTabs=d=>tabs(d,[['options','Sound','sound'],['access','Display & play','eye'],['saves','Saves','archive']])
const date=v=>new Date(v).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})
const link=(url,label,cls='inline')=>'<a href="'+url+'" class="'+cls+'" target="_blank" rel="noopener noreferrer">'+label+'</a>'
const setting=(d,key,label,desc='',evt='setting')=>B(evt,row('',label,desc,'<span class="lever">'+(d.g.opts[key]?'On':'Off')+'</span>'),0,0,'switch',' data-key="'+key+'"'+pressed(d.g.opts[key]))
const select=(d,key,items)=>choices(items.map(([value,label])=>B('choose-setting',label,0,0,'btn',' data-key="'+key+'" data-value="'+value+'"'+pressed(d.g.opts[key]===value))).join(''))
function slider(d,key,label){
  const value=Math.round(100*d.g.opts[key])
  return '<label class="sound-control" for="volume-'+key+'"><span>'+icon(({music:'music',effects:'bell',speech:'sound'})[key])+label+'</span>'+
    '<input id="volume-'+key+'" type="range" data-volume="'+key+'" min="0" max="100" value="'+value+'" step="1"><output>'+value+'%</output></label>'
}
function options(d){
  return paper('Settings','gear',
    setting(d,'mute','Mute all sound')+
    slider(d,'music','Music')+slider(d,'effects','Effects')+slider(d,'speech','Voices')+
    setting(d,'captions','Spoken captions','Show spoken lines over menus and compact layouts. The journal always keeps a transcript.')+
    choices(B('test-sound',icon('bell')+' Test effects')+B('voice',icon('sound')+' Hear Ada',0,0,'btn',' data-voice="welcome"'))+
    note('Sound starts after a tap, click or keypress. The orchestra plays more softly while someone is speaking.')+
    choices(go('saves',icon('archive')+' Save, export or restart',-1,'inline')),settingTabs(d),'medium')
}
function access(d){
  return paper('Display & play','eye',
    head('Motion')+select(d,'motion',[['system','Use device'],['reduced','Reduced'],['full','Full']])+
    note('Reduced motion keeps the gauges live and replaces flying deliveries with a glow.')+
    setting(d,'flash','Reduce flashes','Soften lightning and bright effects.')+
    setting(d,'contrast','Stronger contrast')+setting(d,'size','Larger menu text')+
    setting(d,'hints','First pour shortcut','Select the volcano again to send ash as soon as it is ready.')+
    setting(d,'pad','Standard gamepad','Use the D-pad or left stick to move, A to choose and B to return.')+
    head('Rendering')+select(d,'quality',[['auto','Automatic'],['light','Light'],['fine','Fine']])+
    note('Light reduces particles and caps resolution on slower devices.')+
    choices(go('help','View all controls '+icon('next'),-1,'inline')),settingTabs(d),'medium')
}
function saves(d){
  const g=d.g,undo=g.vault.inspect(g.breakpoint||g.vault.get('undo'))
  const checkpoint=undo?date(undo.saved)+' · '+undo.data[S.COUNT]+' globes · '+fmt(undo.data[S.MONEY])+' curiosity':'No checkpoint yet'
  return paper('Saves','archive',
    head('This browser',g.canSave&&!g.vault.failed?'<span class="good">Autosave on</span>':'<span class="warning">Export recommended</span>')+
    note('Saves alternate between two local copies. Each action and every eight seconds of play create a new copy. Clearing browser data removes both.')+
    choices(B('save',icon('archive')+' Save now',0,0,'cta',disabled(!g.canSave))+B('export',icon('letter')+' Export file')+go('transfer',icon('book')+' Import or copy'))+
    rule+head('Undo a decision')+note(checkpoint)+
    note('Before a filing, fusion, loan, respec, layout change, import or restart, the museum keeps one extra checkpoint. Restoring swaps the two positions.')+
    choices(B('undo',icon('undo')+' Restore checkpoint',0,0,'outline',disabled(!undo)))+
    rule+head('A new shift')+note('Keep your preferences and begin again at Mount Cinder.')+choices(go('restart',icon('turn')+' Restart game')),
    settingTabs(d),'medium')
}
function transfer(d){
  return paper('Transfer a save','archive',head('Import')+
    note('Use a museum JSON file or paste the text below. Imports are checked in a separate cabinet. They never grant offline credit.')+
    choices(B('browse','Choose a file')+'<input type="file" accept=".json,application/json" hidden id="import-file">')+
    '<textarea id="import-data" rows="4" spellcheck="false" autocomplete="off" aria-label="Museum save text" placeholder="Paste save text here…" maxlength="48001"></textarea>'+
    choices(B('import','Check save',0,0,'cta')+B('copy','Copy current save')+B('export','Download current file'))+
    '<p id="transfer-error" class="warning" role="alert"></p>','','medium')
}
function confirmImport(d){
  const item=d.g.vault.inspect(d.importing)
  return paper('Restore this cabinet?','undo',head(date(item.saved))+
    '<div class="facts">'+detail('Globes',item.data[S.COUNT])+detail('Curiosity',fmt(item.data[S.MONEY]))+detail('Museum time',duration(item.data[S.ELAPSED]))+detail('Filings',fmt(item.data[S.ARCHIVES]))+'</div>'+
    note('This will replace the active shift. The current shift becomes your checkpoint.')+
    choices(B('back','Cancel')+B('confirm-import','Import cabinet',0,0,'cta')),'','small')
}
function journal(d){
  const {g}=d,{s,q}=g,n=g.count,objective=g.objective(),stage=q(Q.STAGE),gate=q(Q.MISSING)
  let hint=[
    'The next crate is ready. Open the requisition to see what’s inside.',
    'Turn Mount Cinder. Ash begins to gather and the first visitor comes through the door.',
    'Wait for five ash, then pour into Last Winter. Give the express a moment to leave the station.',
    'Visitors pay curiosity every second. The Coiled spring speeds production and opens Pip’s workshop.',
    'Choose an unfiled globe when its gauge reaches 100%. File to extract its law.',
    'Select a different world as borrower. In the Archive, give it one of the laws in your collection.',
    'Try finishing without any pours or finishing with a matching ingredient. File each result.',
    'Choose a complete history and fuse into another globe. Pause auto-filing in Routes → Switches first.',
    'A crossed pour or a return loop produces a different history. Read the index for specific recipes.',
    'Pour from one neighbour and immediately pour back. Two opposing courier routes work too.',
    'File every globe in the permanent collection. Look for empty seals in the Archive.',
    'The last pour before a history finishes sets its print. Try a different ingredient or a return loop.',
    'The request book in the Archive lists what visitors want. Claim any completed request.',
    'Invite more visitors, collect commissions or build delivery chains while curiosity accumulates.'
  ][gate]
  if(s[S.REPLICA])hint=s[S.WON]?'Accept a tour, change the house rules or discover a stamped postcard from Ada.':'The crate was addressed to the room you are standing in.'
  if(!s[S.REPLICA]&&n===2&&g.has(0)&&gate===13)hint=g.has(1)?'Pip needs a sender and destination. His route runs while you work.':'Pip can carry your ash for you. Hire him in Mechanisms.'
  const pending=Array.from({length:8},(_,i)=>i).filter(i=>q(Q.MATCH,i)===1).length
  const voices=s[S.WON]?3:[4,5].includes(stage)?2:stage===1?0:1
  return paper('Curator’s journal','book',
    '<div class="columns"><div class="expand">'+eyebrow((stage<6?'Act '+roman[stage-1]:'After hours')+' · '+eras[stage])+
    '<h3 class="journal-goal">'+objective.text+'</h3>'+lead(hint)+
    choices(B('objective',icon('arrow')+' Follow goal',0,0,'cta')+
      (!s[S.REPLICA]?go('open',icon('crate')+' Next crate'):go(s[S.WON]?'tours':'room','Return')))+
    (pending?go('commissions',icon('letter')+' '+quantity(pending,'commission')+' ready',0,'inline'):'')+
    '</div><div class="expand">'+aside([
      '“One turn will do, Curator. The volcano can manage the rest.”',
      '“The exhibits never close. I find that a comfort. Usually.”',
      '“Second drawer from the left. Careful with the spare Tuesdays.”',
      '“If you hear the bell, it means there’s another parcel. Or I have fallen off the counter.”',
      '“The crate has arrived. It has my name on the inside.”',
      '“One minute doesn’t seem like much, until it’s yours.”',
      '“The entire morning is available for research.”'
    ][stage]||'',voices)+
    '<div class="facts">'+detail('Studies',q(Q.NODES)+' / 96')+detail('Laws',q(Q.LAWS)+' / 8')+detail('Histories',q(Q.DISCOVERIES)+' / 32')+detail('Commissions',s[S.COMMISSIONS]+' / 8')+'</div>'+
    choices(go('guide','Field notes '+icon('next'))+go('credits','Credits','-1','inline'))+
    '</div></div>',storyTabs(d))
}
const articles=[
  ['Your first minute','Turn Mount Cinder once. Wait for five ash, then pour it into Last Winter. Keep the Ticket for Yesterday. Visitors start paying curiosity by the second. Open Studies and choose Coiled spring, then Pip the courier.'],
  ['Springs and doses','A manual turn gives 2.5 material and winds the globe for 12 seconds. A globe keeps working when its spring winds down. There is no benefit to tapping a wound spring. A pour spends a dose, tips the desk and speeds the recipient for seven seconds.'],
  ['A courier’s route','Open Routes. Pick a sender and one reachable neighbour. Pip waits for enough stock and a free timer, then makes the delivery. Study Sorting office for extra routes. A fork passes half the main progress to another neighbour. Check Switches to pause automation.'],
  ['The brass rail','Look at the slot numbers in Arrange. They run left to right on the first shelf and back on the next. Swap any two cases for free. Distant routes wait until the two worlds come back within reach. Inversion and new plumbing can cross the gaps.'],
  ['Cabinet plans','From High Tide onwards, save up to three arrangements in Routes → Plans. Try one for history and a second for tips. Each forecast plays both versions for 30 seconds on copies of the same cabinet. Fusions and earned resources stay with you through every change.'],
  ['History and filing','The last incoming dose sets the print until the gauge is full. Unmixed, Signature, Crossed and Loop each tell a different story. File to seal a law. Rerun to start further ahead. Fuse to fit a law in another world. All three record the print and restart only that world. Completed worlds still produce material and attract guests.'],
  ['Lending a law','In the Archive choose Laws. Select the borrower first, then a foreign law to lend. Before Travelling cases there is only one loan copy. A fusion has its own slot. Try Suspension on a busy sender, or Propagation between two slow histories.'],
  ['A profitable loop','A → B → A before the chain ends is a return. Reciprocal routes keep it running. Each return adds pressure. At 100 the loop cools for 12 seconds. Let it vent, slow clocks to cool it, or study Broken mirror for dividends. Preview a pour while paused.'],
  ['Specialists','A botanist grows stock. A watchmaker speeds a history. A correspondent doubles tips and attracts visitors. An actuary specialises in overflow. Try opening a gala when the hall is crowded. Assign specialists from the visitor counter.'],
  ['Time inside time','Choose Inspect → Clocks. Half time stores half a second every second. Use this reserve for fast clocks or release it in bursts. An empty bank returns fast clocks to normal until more time arrives.'],
  ['Overflow','A full tank earns a little curiosity for each extra unit. Routes → Overflow forecasts your next 30 seconds. Store spare time, send it downstream or fit a law that thrives on a full globe.'],
  ['Keeping a shift','Progress is saved in this browser. While closed, the first two hours count at half speed, increased by Tickets in advance. Paused shifts earn nothing. Import and undo never create an offline bonus. Export a copy before clearing browser data.']
]
articles.push(...combinations.map(({name,tip})=>[name,tip]))
function guide(d){
  const pair=combinations[d.article-articles.length+combinations.length]
  return paper('Field notes','book',
    '<div class="reader"><nav>'+articles.map(([label],k)=>B('article',label,k,0,'tab',pressed(k===d.article))).join('')+
    '</nav><article>'+eyebrow('Field note '+(d.article+1)+' / '+articles.length)+'<h3>'+articles[d.article][0]+'</h3>'+
    lead(articles[d.article][1])+(pair?choices(pair.ids.map(k=>required(k,studies)).join('')):'')+choices(B('article',icon('prev')+' Previous',d.article-1,0,'btn',disabled(!d.article))+
    B('article','Next '+icon('next'),d.article+1,0,'outline',disabled(d.article===articles.length-1)))+'</article></div>',storyTabs(d))
}
function help(d){
  const list=[
    ['Select or activate','Tap or click','Tab · Enter','D-pad · A'],
    ['Return','Back or ×','Escape','B'],
    ['Next control','Choose directly','Arrow keys · Tab','LB / RB'],
    ['Select globe','Tap globe','1–8 by slot','LT / RT'],
    ['Turn / file','Turn globe','T','X'],
    ['Pour','Pour material','F','Y'],
    ['Inspect','Inspect','I','Focus + A'],
    ['Goal','Task at top','G','Focus + A'],
    ['Pause','Clock button','P','Start'],
    ['Settings','Gear','O','View'],
    ['Scroll menu','Swipe or wheel','Page Up / Down','Right stick · LT / RT']
  ]
  return paper('Controls','pad',note('All actions have a button. No dragging, rapid tapping or timed input is required. Select a globe a second time to inspect it.')+
    '<table><thead><tr><th>Action</th><th>Pointer</th><th>Keyboard</th><th>Gamepad</th></tr></thead><tbody>'+
    list.map(([label,...data])=>'<tr><th>'+label+'</th>'+data.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+
    note('R Studies · C Routes · L Archive · J Journal · M Mute · ? Controls. Use Shift + Tab to move back. In menus use Y to close, X to focus a gold action, and left or right to change a slider.')+
    note('Press a button on a standard gamepad to connect it. Some browsers need a tap or keypress for sound. A computer keyboard can also activate focused buttons with Space.'),storyTabs(d))
}
function accounts(d){
  const {g}=d,{s,q}=g
  const stats=[['Curiosity',exact(s[S.MONEY])],['Admission / sec',money(q(Q.INCOME),2)],['Visitors',fmt(q(Q.GUESTS))],['Lifetime',money(s[S.EARNED])],
    ['Museum time',duration(s[S.ELAPSED])],['Turns',fmt(s[S.TURNS])],['By hand',fmt(s[S.MANUAL])],['By courier',fmt(s[S.AUTO])],
    ['Loops',fmt(s[S.CYCLES])],['Best chain',fmt(s[S.BEST])],['Overflow',fmt(s[S.SPILL])],['Bank',bank(g)],
    ['Filings',fmt(s[S.ARCHIVES])],['Reruns',fmt(s[S.RERUNS])],['Fusions',fmt(s[S.FUSIONS])],['Loans',fmt(s[S.LOANS])]]
  return paper('Museum ledger','curiosity',head('Since opening')+
    '<div class="facts ledger-stats">'+stats.map(([k,v])=>detail(k,v)).join('')+'</div>'+
    note('Admission is the steady rate shown above the cabinet. Deliveries, filings, commissions and spills add to it separately. Every sealed law invites two more visitors and raises the admission fee.')+
    choices(go('guests',icon('people')+' Visitors')+go('commissions',icon('letter')+' Commissions')+go('overflow',icon('drop')+' Overflow')),storyTabs(d))
}
function voices(d){
  const journal=d.g.seen.filter(key=>Object.hasOwn(script,key)).reverse()
  return paper('Voices in the hall','sound',head('Recorded lines',journal.length+' / '+Object.keys(script).length)+
    note('Choose a line to hear it again. Newest first.')+lines(journal),storyTabs(d),'medium')
}
function credits(d){
  return paper('Credits','star','<div class="credits">'+crest+eyebrow('A game by nearbycoder')+'<h3>Museum of Small Apocalypses</h3>'+
    '<p>Design, writing, simulation and production by nearbycoder with OpenAI Codex. Built in Blood and JavaScript.</p>'+
    '<p>Ada Vell, night attendant<br>Pip, mechanical courier<br>Kit, waiting on platform one</p>'+
    '<p>Original illustration plates made with OpenAI ImageGen. Original music, sound effects and synthetic voices made with OpenAI Sound.</p>'+
    '<p><i>After Closing · The Long Shift · Room Zero · The First Morning</i></p>'+
    '<p>Cormorant Garamond, Cinzel, Cinzel Decorative and DM Sans under the SIL Open Font License.</p>'+
    note('Code MIT · Original media CC BY 4.0 · See the source for credits and license texts.')+
    choices(link(web,icon('code')+' Source')+link('https://buymeacoffee.com/nearbycoder',icon('cup')+' Buy me a coffee'))+
    choices(d.g.s[S.WON]?go('tours','Begin the morning shift '+icon('arrow'),-1,'cta'):B('close','Return to the museum',0,0,'cta'))+'</div>','','medium')
}
function house(d){
  return paper('The night desk','desk','<div class="menu-brand">'+crest+eyebrow('Museum of')+'<h3>Small Apocalypses</h3></div>'+
    choices(B('resume',icon('play')+' Resume shift',0,0,'cta')+
      go('journal',icon('book')+' Curator’s journal')+
      go('saves',icon('archive')+' Saves and restart')+go('options',icon('gear')+' Settings')+
      go('credits',icon('star')+' Credits')+'<a href="../" class="inline">Museum entrance '+icon('arrow')+'</a>','pile'),'','small')
}
function recap(d){
  const {recovered,recap:r}=d.arg
  return paper('While you were away','clock',aside('“I left everything exactly as you left it. Except for the passage of time.”',3)+
    (recovered?note('Recovered the previous intact save.','warning'):'')+
    '<div class="facts">'+detail('Away',duration(r.elapsed))+detail('Credited',duration(r.credited))+detail('Curiosity',money(r.income))+detail('Deliveries',fmt(r.deliveries))+detail('Filings',fmt(r.archives))+detail('New histories',fmt(r.labels))+'</div>'+
    note('The first two hours away count at '+Math.round(100*r.rate)+'%. The same couriers, rates and overflow rules run in the cabinet.')+
    choices(B('close','Back to the hall',0,0,'cta'),'pile'),'','small')
}
export const guides={house,journal,voices,guide,help,credits,accounts,options,access,saves,transfer,confirmImport,recap,
  restart:()=>paper('Start another night?','turn',lead('Your collection, studies, tours and progress will be replaced. A checkpoint will keep this shift until the next big decision.')+
    choices(B('export','Export first')+B('back','Cancel')+B('restart','Start over',0,0,'cta')),'','small'),
  abandon:()=>paper('Abandon this tour?','trophy',lead('You keep everything earned during the tour. Your current ticket and its progress will be discarded.')+
    choices(B('back','Keep going')+apply(A.ACCEPT,0,0,'Discard ticket','cta')),'','small'),
  damaged:d=>paper('The ledger needs care','archive',lead('Neither local save passed its checks. No save has been replaced.')+
    note('Use a backup or start a new shift to enable autosave again.')+
    choices((d.g.vault.inspect()?B('undo','Restore checkpoint',0,0,'cta'):'')+go('transfer','Import a save')+go('restart','New shift')),'','small'),
  other:()=>paper('Another desk is open','archive',lead('A different tab saved this shift. Saving here is suspended to protect both copies.')+
    note('You can export this version, close this tab or reload to use the other tab’s save.')+
    choices(B('export','Export this copy')+B('reload','Reload',0,0,'cta')),'','small')
}
