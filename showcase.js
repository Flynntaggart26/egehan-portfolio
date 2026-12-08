const deck = document.querySelector('.deck');
const cards = Array.from(deck.children);
const sheet = document.querySelector('.project-sheet');
const counter = document.querySelector('.deck-nav output');
const arrows = document.querySelectorAll('.deck-nav button');
let current = 0;

deck.classList.add('wheel');
function select(index) {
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
    card.tabIndex = depth ? -1 : 0;
    card.querySelector('span').textContent = depth ? 'Select project' : 'View details →';
  });
  counter.value = (current + 1) + ' / ' + cards.length;
}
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
cards.forEach((card,i) => {
  card.onclick = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !sheet.showModal) return;
    event.preventDefault();
    if (i !== current) { select(i); card.focus({preventScroll:true}); return; }
    sheet.querySelector('small').textContent=card.querySelector('small').textContent;
    sheet.querySelector('h2').textContent=card.querySelector('strong').textContent;
    sheet.querySelector('p').textContent=card.dataset.description;
    const media=sheet.querySelector('.sheet-media');
    media.replaceChildren();
    if(card.dataset.image){
      const image=new Image();
      image.alt=card.dataset.alt || '';
      image.src=card.dataset.image;
      media.append(image);
    }
    const link=sheet.querySelector('.sheet-link');
    link.href=card.href;
    link.textContent=card.getAttribute('href').startsWith('https:')?'Open GitHub repository ↗':'Explore project →';
    const origin = card.getBoundingClientRect();
    sheet.showModal();
    if (sheet.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sheet.getAnimations().forEach(animation => animation.cancel());
      const target = sheet.getBoundingClientRect();
      const dx = origin.left + origin.width / 2 - target.left - target.width / 2;
      const dy = origin.top + origin.height / 2 - target.top - target.height / 2;
      const scale = Math.min(.8, origin.width / target.width);
      sheet.animate([
        {transform: `translate(${dx}px, ${dy}px) scale(${scale})`, opacity: .3},
        {transform: 'translate(0, 0) scale(1)', opacity: 1}
      ], {duration: 850, easing: 'cubic-bezier(.22,.68,.22,1)'});
    }
  };
});
sheet.onclick = event => {
  if(event.target!==sheet)return;
  const bounds=sheet.getBoundingClientRect();
  if(event.clientX<bounds.left || event.clientX>bounds.right || event.clientY<bounds.top || event.clientY>bounds.bottom)sheet.close();
};
