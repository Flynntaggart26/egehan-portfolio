const deck = document.querySelector('.deck');
const allCards = Array.from(deck.children);
let cards = allCards;
const sheet = document.querySelector('.project-sheet');
const counter = document.querySelector('.deck-nav output');
const arrows = document.querySelectorAll('.deck-nav button');
let current = 0;

deck.classList.add('wheel');
function select(index) {
  sheet.hidden = true;
  current = (index + cards.length) % cards.length;
  cards.forEach((card, i) => {
    const half = Math.floor(cards.length / 2);
    const offset = (i - current + cards.length + half) % cards.length - half;
    const depth = Math.abs(offset);
    const slot = Math.max(-3, Math.min(3, offset));
    card.style.setProperty('--shift', slot * 66 + '%');
    card.style.setProperty('--drop', Math.abs(slot) ** 2 * 7 + '%');
    card.style.setProperty('--tilt', slot * 12 + 'deg');
    card.style.setProperty('--scale', 1 - Math.abs(slot) * .12);
    card.style.setProperty('--blur', Math.min(depth, 3) * 1.2 + 'px');
    card.style.zIndex = 4 - Math.min(depth, 3);
    card.style.opacity = depth > 2 ? 0 : 1 - depth * .19;
    card.inert = depth > 2;
    card.style.pointerEvents = depth > 2 ? 'none' : '';
    card.tabIndex = depth ? -1 : 0;
    card.querySelector('span').textContent = depth ? 'Select project' : 'View details →';
  });
  counter.value = (current + 1) + ' / ' + cards.length;
}
const bubbles = document.querySelectorAll('.category-bubbles button');
function filterProjects(category) {
  cards = allCards.filter(card => !category || card.querySelector('small').textContent === category);
  allCards.forEach(card => { card.hidden = !cards.includes(card); });
  bubbles.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
  select(0);
}
bubbles.forEach(button => {
  button.onclick = () => filterProjects(button.getAttribute('aria-pressed') === 'true' ? '' : button.dataset.category);
  button.ondblclick = () => filterProjects('');
});
select(0);
arrows[0].onclick = () => select(current-1);
arrows[1].onclick = () => select(current+1);
deck.onkeydown = event => {
  if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  select(current + (event.key==='ArrowRight' ? 1 : -1));
  cards[current].focus({preventScroll:true});
};
let touchStart;
deck.addEventListener('touchstart', e => {touchStart=e.changedTouches[0]}, {passive:true});
deck.addEventListener('touchend', e => {
  if (!touchStart) return;
  const dx=e.changedTouches[0].clientX-touchStart.clientX;
  const dy=e.changedTouches[0].clientY-touchStart.clientY;
  if (Math.abs(dx)>40 && Math.abs(dx)>Math.abs(dy)) {
    if(e.cancelable)e.preventDefault();
    select(current + (dx<0 ? 1 : -1));
  }
  touchStart=null;
}, {passive:false});
allCards.forEach(card => {
  card.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const i = cards.indexOf(card);
    if (i !== current) { select(i); card.focus({preventScroll:true}); }
    sheet.querySelector('small').textContent=card.querySelector('small').textContent;
    sheet.querySelector('h2').textContent=card.querySelector('strong').textContent;
    sheet.querySelector('p').textContent=card.dataset.description;
    const media=sheet.querySelector('.sheet-media');
    media.textContent='';
    media.dataset.art = card.dataset.art || '';
    if (card.dataset.art === 'weekly-plan') media.append(document.querySelector('#weekly-plan').content.cloneNode(true));
    // Optional per-project artwork: data-image and data-image-position on the project card.
    if(card.dataset.image){
      media.style.setProperty('--image-position', card.dataset.imagePosition || 'center');
      const image=new Image();
      image.alt='';
      if (card.dataset.layout === 'aligned') image.classList.add('aligned-art');
      image.src=card.dataset.image;
      media.append(image);
    }
    const link=sheet.querySelector('.sheet-link');
    link.href=card.href;
    link.textContent=card.getAttribute('href').startsWith('https:')?'Open GitHub repository ↗':'Explore project →';
    sheet.hidden = false;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (sheet.animate) {
      if (sheet.getAnimations) sheet.getAnimations().forEach(animation => animation.cancel());
      sheet.animate([{opacity:0, transform:reduced ? 'none' : 'translateY(72px) scale(.94)'},{opacity:1, transform:'none'}], {duration:reduced ? 180 : 1300, easing:'cubic-bezier(.22,.65,.28,1)'});
    }
    sheet.querySelector('button').focus({preventScroll:true});
    sheet.scrollIntoView({block:'nearest',behavior:'auto'});
  };
});
function closePreview() {
  sheet.hidden = true;
  cards[current].focus();
}
sheet.querySelector('button').onclick = closePreview;
sheet.onkeydown = event => { if (event.key === 'Escape') closePreview(); };
