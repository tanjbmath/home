(() => {
  'use strict';
  const region = document.querySelector('#spotlight');
  const controls = document.querySelector('#spotlight-controls');
  if (!region || !controls) return;
  const cards = Array.from(document.querySelectorAll('main article.card'));
  const image = region.querySelector('.spotlight-art img');
  const copy = region.querySelector('.spotlight-copy');
  const title = copy.querySelector('h2');
  const genre = copy.querySelector('.genre');
  const hook = copy.querySelector('.hook');
  const description = copy.querySelector('.description');
  const tags = copy.querySelector('.feature-tags');
  const primary = copy.querySelector('a.primary');
  const learn = copy.querySelector('button[data-learn]');
  const preview = copy.querySelector('.preview');
  const counter = document.querySelector('#spotlight-counter');
  const status = document.querySelector('#spotlight-status');
  const toggle = document.querySelector('#spotlight-toggle');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const period = 10000;
  let index = 0;
  let timer = 0;
  let userPaused = motion.matches;
  let hovering = false;
  let focused = false;
  let inView = true;
  let transition = null;
  const projects = cards.map(card => {
    const img = card.querySelector('.art img');
    const a = card.querySelector('a.primary');
    const learn = card.querySelector('button[data-learn]');
    const b = card.querySelector('.preview');
    return {
      key: card.id, name: card.querySelector('h3').textContent, genre: card.querySelector('.genre').textContent,
      hook: card.querySelector('.hook').textContent, description: card.querySelector('.description').textContent,
      image: img.getAttribute('src'), alt: img.alt, tag: card.querySelector('.image-tag').textContent,
      showcase: learn?.dataset.learn || null,
      url: a?.getAttribute('href'), cta: a?.textContent.replace(/[▶︎]/gu, '').trim(),
      preview: b?.dataset.preview, project: b?.dataset.project, open: b?.dataset.open
    };
  });
  if (projects.length < 2) return;
  // Featured text is a short reading-length teaser; the full descriptions stay in every catalogue card.
  const teasers = {
    build:'Gather, craft and build your island. Dig for ore and hidden caves, grow food and explore with up to two friends.',
    slice:'Draw attack paths, dash across rooftops and cut through the city. Master unique heroes and face waves of enemies.',
    towns:'Cook, craft and live as a townsperson. Earn wages, ride mounts and furnish a home as your town grows.',
    tide:'Solve maths to music, connect tiles, count pulses or follow a trail. Four modes and a co-op challenge.',
    space:'Pilot your ship, shoot the correct maths answer and upgrade your shields and cannons with earned credits.',
    fireworks:'Launch nine virtual firework styles above Kuala Lumpur. Build combos or let Auto Show light up the night.',
    mini:'Discover Foxwood Village with maths, words and illustrated comics in three languages. Earn rewards as you learn.',
    step:'Share handwritten working, receive teacher feedback and get help while solving classroom assignments.',
    local:'Peer-to-peer classroom connections and local browser saves. Export backups and use test data during beta.',
    vote:'Collect anonymous responses and watch bubbles grow in real time as students choose an answer.'
  };
  const screen = n => String(n).padStart(2, '0');
  function paused() {
    return userPaused || hovering || focused || !inView || document.hidden || !!document.querySelector('dialog[open]');
  }
  function updateToggle() {
    const label = userPaused ? 'Resume rotation' : 'Pause rotation';
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.querySelector('span').textContent = userPaused ? '▶︎' : 'Ⅱ';
    region.dataset.rotation = userPaused ? 'paused' : 'auto';
  }
  function schedule() {
    clearTimeout(timer);
    timer = 0;
    if (!paused()) timer = setTimeout(() => { if (!paused()) show(index + 1, false); }, period);
  }
  function updateTags(project) {
    tags.replaceChildren(...[project.tag].map(label => {
      const tag = document.createElement('span');
      tag.textContent = label; return tag;
    }));
  }
  function show(next, manual) {
    // Update the visible screenshot, title and both destinations atomically.
    index = (next + projects.length) % projects.length;
    const project = projects[index];
    region.dataset.projectKey = project.key;
    image.src = project.image; image.alt = project.alt;
    title.textContent = project.name;
    if (project.key === 'build') {
      const subtitle = document.createElement('span'); subtitle.textContent = ' SURVIVAL'; title.append(subtitle);
    }
    genre.textContent = project.genre; hook.textContent = project.hook;
    description.textContent = teasers[project.key] || project.description;
    updateTags(project);
    // Classroom showcase entries have exactly one internal Learn more action.
    // Remove the URL and preview attributes entirely when showcasing.
    primary.hidden = preview.hidden = !!project.showcase;
    learn.hidden = !project.showcase;
    learn.dataset.learn = project.showcase || '';
    if (project.showcase) {
      primary.removeAttribute('href');
      delete preview.dataset.project; delete preview.dataset.preview; delete preview.dataset.open;
    } else {
      primary.href = project.url; primary.replaceChildren(document.createTextNode(project.cta + ' '));
      const play = document.createElement('span'); play.setAttribute('aria-hidden', 'true'); play.className = 'play-icon'; play.textContent = '▶︎'; primary.append(play);
      preview.dataset.project = project.project; preview.dataset.preview = project.preview; preview.dataset.open = project.open;
    }
    counter.textContent = screen(index + 1) + ' / ' + screen(projects.length);
    counter.setAttribute('aria-label', 'Project ' + (index + 1) + ' of ' + projects.length);
    if (manual) status.textContent = 'Featured project ' + (index + 1) + ' of ' + projects.length + ': ' + project.name;
    transition?.cancel();
    if (!motion.matches && region.querySelector('.spotlight-copy').animate) {
      transition = copy.animate([{opacity:.74,transform:'translateY(3px)'},{opacity:1,transform:'translateY(0)'}],{duration:180,easing:'ease-out'});
    }
    schedule();
  }
  function manual(step) { userPaused = true; updateToggle(); show(index + step, true); }
  controls.querySelector('#spotlight-prev').addEventListener('click', () => manual(-1));
  controls.querySelector('#spotlight-next').addEventListener('click', () => manual(1));
  toggle.addEventListener('click', () => { userPaused = !userPaused; updateToggle(); schedule(); });
  region.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { hovering = true; schedule(); } });
  region.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { hovering = false; schedule(); } });
  copy.addEventListener('focusin', () => { focused = true; schedule(); });
  copy.addEventListener('focusout', e => { if (!copy.contains(e.relatedTarget)) { focused = false; schedule(); } });
  document.addEventListener('visibilitychange', schedule);
  // Install and live-browser dialogs must never change the selected item while open.
  const dialogs = Array.from(document.querySelectorAll('dialog'));
  for (const dialog of dialogs) {
    new MutationObserver(schedule).observe(dialog, {attributes:true,attributeFilter:['open']});
    dialog.addEventListener('close', schedule);
  }
  motion.addEventListener('change', e => { if (e.matches) { userPaused = true; transition?.cancel(); } updateToggle(); schedule(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries => { inView = entries[0].isIntersecting; schedule(); },{threshold:.12}).observe(region);
  }
  controls.hidden = false;
  updateToggle();
  show(0, false);
})();
