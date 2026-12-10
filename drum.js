const kit = document.getElementById('kit');
const pattern = document.getElementById('pattern');
const tempo = document.getElementById('tempo');
const speed = document.getElementById('speed');
const play = document.getElementById('play');
const clicker = document.getElementById('clicker');
const names = ['Kick', 'Snare', 'Hi-hat', 'Tom'];
const pads = [];
const rows = [];
let audio, noise, timer;
let playing = false, clicking = false, step = 0, next = 0;
function sound(voice, when) {
  const noisy = voice === 1 || voice === 2;
  const source = noisy ? audio.createBufferSource() : audio.createOscillator();
  const gain = audio.createGain();
  const duration = [.22,.15,.065,.26,.04][voice];
  if (noisy) {
    source.buffer = noise;
    const filter = audio.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = voice === 1 ? 1100 : 6500;
    source.connect(filter).connect(gain);
  } else {
    const start = voice === 4 ? 1400 : voice === 0 ? 140 : 230;
    source.frequency.setValueAtTime(start, when);
    source.frequency.exponentialRampToValueAtTime(voice === 4 ? 1100 : voice === 0 ? 45 : 85, when + duration);
    source.connect(gain);
  }
  gain.gain.setValueAtTime(voice === 4 ? .12 : .35, when);
  gain.gain.exponentialRampToValueAtTime(.001, when + duration);
  gain.connect(audio.destination);
  source.start(when);
  source.stop(when + duration);
}
async function enableAudio() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    noise = audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  }
  if (audio.state !== 'running') await audio.resume();
}
function flash(pad) {
  pad.classList.remove('hit');
  void pad.offsetWidth;
  pad.classList.add('hit');
}
names.forEach((name, voice) => {
  const pad = document.createElement('button');
  pad.textContent = name;
  kit.append(pad);
  pads.push(pad);
  pad.onclick = async () => { await enableAudio(); sound(voice,audio.currentTime); flash(pad); };
  const row = document.createElement('div');
  row.className='track';
  const label=document.createElement('span');
  label.textContent=name;
  row.append(label);
  pattern.append(row);
  rows.push(Array.from({length:16}, (_,i) => {
    const button=document.createElement('button');
    button.setAttribute('aria-label',name+' step '+(i+1));
    button.setAttribute('aria-pressed',voice===0 && i%8===0 || voice===1 && i%8===4);
    button.onclick=()=>button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')!=='true');
    row.append(button);
    return button;
  }));
});
function tick() {
  if(next<audio.currentTime) next=audio.currentTime;
  while(next<audio.currentTime+.06) {
    rows.forEach((row,voice)=>{
      row.forEach((button,i)=>button.classList.toggle('current',i===step));
      if(playing && row[step].getAttribute('aria-pressed')==='true') {sound(voice,next);flash(pads[voice]);}
    });
    if(clicking && step%4===0) sound(4,next);
    next+=15/Number(tempo.value);
    step=(step+1)%16;
  }
}
function sync() {
  play.textContent=playing?'Stop beat':'Play beat';
  clicker.setAttribute('aria-pressed',clicking);
  if((playing || clicking) && !timer) {
    step=0;next=audio.currentTime;tick();timer=setInterval(tick,25);
  } else if(!playing && !clicking) {
    clearInterval(timer);timer=null;
    document.querySelectorAll('.current').forEach(button=>button.classList.remove('current'));
  }
}
play.onclick=async()=>{await enableAudio();playing=!playing;sync();};
clicker.onclick=async()=>{await enableAudio();clicking=!clicking;sync();};
tempo.oninput=()=>speed.value=tempo.value+' BPM';
window.addEventListener('pagehide',()=>{playing=false;clicking=false;sync();});
