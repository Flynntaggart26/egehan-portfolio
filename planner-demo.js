const form = document.querySelector('#task-form');
const field = document.querySelector('#task-name');
const today = document.querySelector('#today');
const tomorrow = document.querySelector('#tomorrow');
function updateProgress() {
  const total = today.children.length;
  const done = today.querySelectorAll('input:checked').length;
  document.querySelector('#progress').textContent = total ? done + ' of ' + total + ' tasks completed today.' : 'Today is clear.';
}
function addTask(name, list) {
  const row = document.createElement('li');
  row.className = 'task';
  const label = document.createElement('label');
  const check = document.createElement('input');
  check.type = 'checkbox';
  check.onchange = updateProgress;
  const title = document.createElement('span');
  title.textContent = name;
  label.append(check, title);
  const move = document.createElement('button');
  function place(target) {
    target.append(row);
    move.textContent = target === today ? 'Move to tomorrow' : 'Move to today';
    updateProgress();
  }
  move.onclick = () => {
    place(row.parentElement === today ? tomorrow : today);
    move.focus();
  };
  row.append(label, move);
  place(list);
}
form.onsubmit = event => {
  event.preventDefault();
  if (!field.value.trim()) return field.focus();
  addTask(field.value.trim(), today);
  form.reset();
  field.focus();
};
addTask('Revise Newton’s laws', today);
addTask('Outline an English essay', tomorrow);
