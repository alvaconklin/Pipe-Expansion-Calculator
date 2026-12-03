(() => {
  'use strict';
  const $ = id => document.getElementById(id), E = PipeEngine;
  const ids = ['material','length','water','install','type','size','project','number','date','prepared','checked'];
  const defaults = {material:'Copper',length:100,water:180,install:50,type:E.LOOP,size:'3"',project:'',number:'',date:localDate(),prepared:'MWM',checked:''};
  const CURRENT = 'pipe-expansion-v1-current', SAVED = 'pipe-expansion-v1-saved';
  let result, timer, installPrompt, saved = [];
  function localDate() { const d = new Date(); return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'); }
  function read() { return Object.fromEntries(ids.map(id => [id,$(id).value])); }
  function apply(input) { ids.forEach(id => { $(id).value = input[id] ?? defaults[id]; }); }
  function storageGet(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
  function storageSet(key, value) { try { localStorage.setItem(key,JSON.stringify(value)); return true; } catch { $('storage-status').textContent = 'Device storage is unavailable or full. Calculations still work; use Share result or Print / PDF to keep a copy.'; return false; } }
  function toast(text) { $('toast').textContent = text; clearTimeout(timer); timer = setTimeout(() => { $('toast').textContent = ''; },4200); }
  function options(id,values) { for (const value of values) { const option = document.createElement('option'); option.value = value; option.textContent = value; $(id).append(option); } }
  function fmt(value, digits=4) { return Number(value.toFixed(digits)).toLocaleString('en-US',{maximumFractionDigits:digits}); }
  function update() {
    const input = read(), accessory = input.type === E.ACCESSORY, loop = input.type === E.LOOP;
    result = E.calculate(input);
    $('length-label').textContent = input.type === 'Hard pipe 90 elbows' ? 'Longest leg length' : 'Anchor-to-anchor length';
    $('length-help').textContent = input.type === 'Hard pipe 90 elbows' ? 'Use the longest leg for the 90° elbow calculation.' : 'Use the length between anchors.';
    $('size-help').textContent = accessory ? 'Models in this workbook: steel ½–12 in; copper ½–4 in. No 3½ in rows.' : 'Hard-pipe chart sizes: 2, 2½, 3, 4, 5, 6, 8, 10 and 12 in.';
    $('sizing-title').textContent = accessory ? 'Metraflex selection' : 'Expansion sizing';
    $('label-first').textContent = accessory ? (input.material === 'Copper' ? 'Copper Metraloop · sweat ends' : input.material === 'Steel' ? 'Metraloop · weld ends' : 'Metraflex model') : loop ? 'Loop width (W)' : 'Minimum leg length each side';
    $('label-second').textContent = accessory ? 'Rated movement' : loop ? 'Loop height (H)' : 'Chart movement used';
    $('movement').textContent = result.error ? '—' : fmt(result.movement);
    $('direction').textContent = result.error ? 'Enter design inputs' : result.direction + ' · absolute movement';
    $('delta').textContent = result.error ? '—' : fmt(result.delta) + ' °F';
    $('coefficient').textContent = result.error ? '—' : result.coefficient.toExponential(5);
    const sizing = result.sizing, error = result.error || sizing?.error;
    $('error').textContent = error || '';
    $('result-content').hidden = Boolean(error);
    $('first').textContent = error ? '—' : String(sizing.first) + (accessory || loop ? '' : ' ft');
    $('second').textContent = error ? '—' : (accessory ? '±' : '') + String(sizing.second) + (loop ? '' : ' in');
    $('chart').textContent = error ? '' : (accessory ? 'Selected rating: ±' : 'Chart movement: ') + sizing.chart + ' in';
    $('schematic').hidden = !loop;
    $('source').textContent = sizing?.source ? 'Source: ' + sizing.source : error && !result.error ? 'The supplied workbook has no sizing result for these inputs.' : '';
    for (const id of ['save','share','print']) $(id).disabled = Boolean(result.error);
    for (const id of ['length','water','install']) $(id).setAttribute('aria-invalid',String($(id).value === '' || !$(id).validity.valid || (id==='length' && Number($(id).value)<=0)));
    $('print-project').textContent = [input.project && 'Project: '+input.project,input.number && 'Project no.: '+input.number,input.date && 'Date: '+input.date,input.prepared && 'Prepared by: '+input.prepared,input.checked && 'Checked by: '+input.checked].filter(Boolean).join('\n');
    storageSet(CURRENT,input);
  }
  function report() {
    const i = read(), s = result.sizing;
    return ['PIPE EXPANSION CALCULATION',i.project && 'Project: '+i.project,i.number && 'Project no.: '+i.number,'Date: '+i.date,i.prepared && 'Prepared by: '+i.prepared,i.checked && 'Checked by: '+i.checked,'','Material: '+i.material,'Nominal pipe size: '+i.size,$('length-label').textContent+': '+i.length+' ft','Water temperature: '+i.water+' °F','Installation temperature: '+i.install+' °F','Temperature change: '+fmt(result.delta)+' °F','Coefficient: '+result.coefficient+' in./in./°F','Movement: '+fmt(result.movement)+' in ('+result.direction.toLowerCase()+')','Type: '+i.type,s.error || $('label-first').textContent+': '+$('first').textContent,!s.error && $('label-second').textContent+': '+$('second').textContent,!s.error && $('chart').textContent,s.source && 'Source: '+s.source,'','Basis: supplied Pipe Expansion Calculator.xlsx; α × |ΔT| × length × 12.'].filter(x=>x!==false && x!==undefined && x!==null).join('\n');
  }
  function renderSaved() {
    $('saved-count').textContent = '('+saved.length+')'; $('saved-list').replaceChildren();
    if (!saved.length) { const p = document.createElement('p'); p.className='help';p.textContent='Save a calculation to revisit it on this device.';$('saved-list').append(p); }
    saved.forEach((entry,index) => {
      const row = document.createElement('div'), info = document.createElement('div'), title = document.createElement('strong'), meta = document.createElement('small'), load = document.createElement('button');
      row.className='saved-item'; title.textContent = entry.input.project || 'Untitled calculation';
      const calc = E.calculate(entry.input); meta.textContent = [entry.input.material,entry.input.size,entry.input.length+' ft',calc.error?'Incomplete':fmt(calc.movement)+' in',entry.input.date].join(' · ');
      load.type='button';load.textContent='Load';load.setAttribute('aria-label','Load '+title.textContent);load.addEventListener('click',()=>{apply(entry.input);update();toast('Calculation loaded.');window.scrollTo({top:0,behavior:'smooth'});});
      info.append(title,meta);row.append(info,load);$('saved-list').append(row);
    });
  }
  options('material',Object.keys(E.data.materials));options('type',E.data.types);options('size',E.data.sizes);
  const previous = storageGet(CURRENT,defaults);apply(previous && typeof previous==='object' ? previous : defaults);
  saved = storageGet(SAVED,[]);if(!Array.isArray(saved)) saved=[];saved=saved.filter(v=>v && v.input && typeof v.input==='object');
  ids.forEach(id=>$(id).addEventListener(['material','type','size','date'].includes(id)?'change':'input',update));
  $('reset').addEventListener('click',()=>{apply({...defaults,date:localDate()});update();toast('Workbook inputs restored. Saved calculations kept.');});
  $('save').addEventListener('click',()=>{const entry={input:read(),savedAt:new Date().toISOString()};const next=[entry,...saved].slice(0,100);if(storageSet(SAVED,next)){saved=next;renderSaved();toast('Calculation saved on this device.');}});
  $('share').addEventListener('click',async()=>{
    const text=report();
    try { if(navigator.share){ await navigator.share({title:'Pipe Expansion Calculation',text});return; } } catch(e) { if(e.name==='AbortError')return; }
    try { if(navigator.clipboard && window.isSecureContext){await navigator.clipboard.writeText(text);toast('Result copied to clipboard.');return;} } catch {}
    const blob = new Blob([text],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Pipe_Expansion_Result.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);toast('Result downloaded as a text file.');
  });
  $('print').addEventListener('click',()=>window.print());
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;$('install-app').hidden=false;});
  $('install-app').addEventListener('click',async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install-app').hidden=true;}});
  update();renderSaved();
  async function enableOffline() {
    if (!('serviceWorker' in navigator) || !window.isSecureContext || !/^https?:$/.test(location.protocol)) { $('offline-status').textContent='Local calculations';return; }
    $('offline-status').textContent='Preparing offline…';
    try {
      await navigator.serviceWorker.register('./sw.js');
      await navigator.serviceWorker.ready;
      $('offline-status').textContent='Ready offline';
    } catch { $('offline-status').textContent='Offline setup unavailable'; }
  }
  enableOffline();
})();
