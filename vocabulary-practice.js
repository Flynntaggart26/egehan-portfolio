const deck = [
  ['ambiguity', 'Belirsizlik, anlam karışıklığı', 'The ambiguity in the instructions confused the candidates.'],
  ['assumption', 'Varsayım', 'The researchers challenged the initial assumption that technology always improves learning.'],
  ['coherent', 'Tutarlı', 'Despite editing, the essay still lacked a coherent structure.']
];
const start = document.querySelector('#start');
const session = document.querySelector('#session');
const flash = document.querySelector('#flash');
const advance = document.querySelector('#advance');
const done = document.querySelector('#done');
let index = 0;
function showCard(answer) {
  const [word, meaning, example] = deck[index];
  document.querySelector('#count').textContent = 'Card ' + (index + 1) + ' of ' + deck.length;
  flash.querySelector('strong').textContent = answer ? meaning : word;
  flash.querySelector('strong').lang = answer ? 'tr' : 'en';
  flash.querySelector('span').textContent = answer ? example : 'Flip to see the meaning';
  flash.classList.toggle('turned', answer);
  flash.setAttribute('aria-pressed', String(answer));
  advance.hidden = !answer;
  advance.textContent = index === deck.length - 1 ? 'Finish review' : 'Next card →';
}
start.onclick = () => {
  start.hidden = true;
  session.hidden = false;
  showCard(false);
  flash.focus();
};
flash.onclick = () => showCard(flash.getAttribute('aria-pressed') !== 'true');
advance.onclick = () => {
  index++;
  if (index === deck.length) {
    session.hidden = true;
    done.hidden = false;
    done.querySelector('a').focus();
    return;
  }
  showCard(false);
  flash.focus();
};
