const FLAG = '__wktEnhanced';

function once(node, key) {
  const mark = FLAG + ':' + key;
  if (node[mark]) return false;
  node[mark] = true;
  return true;
}

export function makeCollapsible(node) {
  if (!once(node, 'collapsible')) return;

  const folded = node.querySelector('.collapsible-block-folded');
  const unfolded = node.querySelector('.collapsible-block-unfolded');
  if (!folded || !unfolded) return;

  const foldedLink = folded.querySelector('.collapsible-block-link');
  const unfoldedLinks = unfolded.querySelectorAll(
    ':scope > .collapsible-block-unfolded-link > .collapsible-block-link',
  );

  if (foldedLink) {
    foldedLink.addEventListener('click', (e) => {
      e.preventDefault();
      unfolded.style.display = 'block';
      folded.style.display = 'none';
    });
  }

  unfoldedLinks.forEach((link) =>
    link.addEventListener('click', (e) => {
      e.preventDefault();
      unfolded.style.display = 'none';
      folded.style.display = 'block';
    }),
  );
}

export function makeTabView(node) {
  if (!once(node, 'tabview')) return;

  const headers = node.querySelectorAll(':scope > .yui-nav > li');
  const tabs = node.querySelectorAll(':scope > .yui-content > .w-tabview-tab');
  if (headers.length !== tabs.length || headers.length === 0) return;

  const switchTab = (index) => {
    for (let i = 0; i < tabs.length; i++) {
      tabs[i].style.display = i === index ? 'block' : 'none';
      headers[i].classList.toggle('selected', i === index);
      if (i === index) headers[i].setAttribute('title', 'active');
      else headers[i].removeAttribute('title');
    }
  };

  headers.forEach((header, i) => {
    if (header.tagName === 'A') header.href = '#';
    header.style.cursor = 'pointer';
    header.addEventListener('click', (e) => {
      e.preventDefault();
      switchTab(i);
    });
  });

  switchTab(0);
}

export function makeTOC(node) {
  if (!once(node, 'toc')) return;

  const hideButton = node.querySelector('.w-toc-hide');
  const showButton = node.querySelector('.w-toc-show');
  const list = node.querySelector('.w-toc-content');
  if (!hideButton || !showButton || !list) return;

  hideButton.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    list.style.display = 'none';
    hideButton.style.display = 'none';
    showButton.style.display = '';
  });

  showButton.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    list.style.display = '';
    hideButton.style.display = '';
    showButton.style.display = 'none';
  });
}

export function makeCodeBlock(node) {
  if (!once(node, 'code')) return;

  const pre = node.tagName === 'PRE' ? node : node.querySelector('pre');
  if (!pre) return;

  const wrap = document.createElement('div');
  wrap.className = 'wkt-code-wrap';
  pre.parentNode.insertBefore(wrap, pre);
  wrap.appendChild(pre);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'wkt-code-copy';
  button.textContent = '复制';
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(pre.innerText);
      button.textContent = '已复制';
    } catch {
      button.textContent = '复制失败';
    }
    setTimeout(() => {
      button.textContent = '复制';
    }, 1500);
  });
  wrap.appendChild(button);
}

export function makeTopBar(root = document) {
  for (const li of root.querySelectorAll('#top-bar li')) {
    const first = li.firstChild;
    if (!first || first.nodeType !== Node.TEXT_NODE) continue;

    const label = (first.textContent ?? '').trim();
    if (!label) continue;

    const link = document.createElement('a');
    link.setAttribute('href', 'javascript:;');
    link.textContent = label;
    li.replaceChild(link, first);
  }
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function pad2(n) {
  return String(n).padStart(2, '0');
}

export function formatDate(date, format) {
  return format.replace(/%(.)/g, (whole, ch) => {
    switch (ch) {
      case 'Y': return String(date.getFullYear());
      case 'y': return pad2(date.getFullYear() % 100);
      case 'm': return pad2(date.getMonth() + 1);
      case 'n': return String(date.getMonth() + 1);
      case 'd': return pad2(date.getDate());
      case 'e': return String(date.getDate());
      case 'H': return pad2(date.getHours());
      case 'I': return pad2(((date.getHours() + 11) % 12) + 1);
      case 'M': return pad2(date.getMinutes());
      case 'S': return pad2(date.getSeconds());
      case 'p': return date.getHours() < 12 ? 'AM' : 'PM';
      case 'b': return MONTHS[date.getMonth()].slice(0, 3);
      case 'B': return MONTHS[date.getMonth()];
      case 'a': return DAYS[(date.getDay() + 6) % 7].slice(0, 3);
      case 'A': return DAYS[(date.getDay() + 6) % 7];
      case 'j': {
        const start = new Date(date.getFullYear(), 0, 0);
        return String(Math.floor((date - start) / 86400000));
      }
      case 'Z': return '+0000';
      case '%': return '%';
      default: return whole;
    }
  });
}

export function formatDuration(ms) {
  const sec = Math.floor(Math.abs(ms) / 1000);
  if (sec < 60) return '刚刚';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} 分钟前`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour} 小时前`;
  const day = Math.floor(hour / 24);
  if (day < 30) return `${day} 天前`;
  const month = Math.floor(day / 30);
  if (month < 12) return `${month} 个月前`;
  return `${Math.floor(month / 12)} 年前`;
}

export function makeDate(node) {
  if (!once(node, 'date')) return;

  try {
    const fallback = '%Y.%m.%d %H:%M';
    const timestamp = Number.parseInt(node.dataset.timestamp ?? '', 10);
    if (!Number.isFinite(timestamp)) return;

    const [rawFormat, ...modifiers] = (node.dataset.format || fallback).split('|');
    const format = rawFormat || fallback;
    const date = new Date(timestamp);

    let formatted;
    try {
      formatted = formatDate(date, format);
    } catch {
      formatted = formatDate(date, fallback);
    }

    let tip = '';
    if (modifiers.includes('ago')) {
      tip = formatted;
      formatted = formatDuration(Date.now() - date.getTime());
    } else if (modifiers.includes('agohover')) {
      tip = formatDuration(Date.now() - date.getTime());
    }

    node.textContent = formatted;
    if (tip) node.title = tip;
    node.dataset.timestamp = String(timestamp);
  } catch {
    void 0;
  }
}

function footnoteContainer() {
  let box = document.getElementById('wkt-footnote-hovertip');
  if (box) return box;

  box = document.createElement('div');
  box.id = 'wkt-footnote-hovertip';
  box.className = 'hovertip w-footnote-hovertip';
  Object.assign(box.style, {
    width: 'auto',
    backgroundColor: 'white',
    position: 'fixed',
    display: 'none',
    zIndex: '50',
    maxWidth: 'min(100vw, 640px)',
    padding: '8px 12px',
    border: '1px solid #ccc',
    boxShadow: '0 2px 8px rgba(0,0,0,.15)',
  });
  document.body.appendChild(box);
  return box;
}

function positionFootnote(box, x, y) {
  box.style.left = '0px';
  box.style.top = '0px';
  const rect = box.getBoundingClientRect();

  let left = x - rect.width / 2 + 4;
  if (left + rect.width > window.innerWidth) left = Math.max(0, window.innerWidth - rect.width);
  else if (left < 0) left = 0;

  let top = y + 8;
  if (top + rect.height > window.innerHeight && y - 8 > rect.height) {
    top = Math.max(0, y - rect.height - 8);
  }

  box.style.left = `${left}px`;
  box.style.top = `${top}px`;
}

export function makeFootnote(node) {
  if (!once(node, 'footnote')) return;

  const href = node.getAttribute('href');
  if (!href) return;
  const target = document.querySelector(href);
  if (!target) return;

  const box = footnoteContainer();
  let shown = false;

  const show = (x, y) => {
    const clone = target.cloneNode(true);
    const link = clone.querySelector('a');
    if (link?.parentNode) link.parentNode.removeChild(link);
    const firstText = document.createTreeWalker(clone, NodeFilter.SHOW_TEXT).nextNode();
    if (firstText) firstText.nodeValue = (firstText.nodeValue ?? '').replace(/^[\s.·]+/, '');

    box.innerHTML = `<div class="footnote"><div class="f-heading">${(node.textContent ?? '').trim()}</div><div class="f-content">${clone.innerHTML}</div></div>`;
    box.style.display = 'block';
    positionFootnote(box, x, y);
    shown = true;
  };

  const hide = () => {
    box.style.display = 'none';
    shown = false;
  };

  node.addEventListener('mouseover', (e) => show(e.clientX, e.clientY));
  node.addEventListener('mousemove', (e) => {
    if (shown) positionFootnote(box, e.clientX, e.clientY);
  });
  node.addEventListener('mouseout', hide);
}

export function makeRefForm(node) {
  if (!once(node, 'refForm')) return;
  if (!node.dataset.targetPage) return;

  node.addEventListener('submit', (e) => {
    e.preventDefault();
    e.stopPropagation();

    let target = `/${node.dataset.targetPage}`;
    node.querySelectorAll('input').forEach((input) => {
      if (!input.name) return;
      target += `/${encodeURIComponent(input.name)}/${encodeURIComponent(input.value)}`;
    });

    if (window.location.pathname === target) window.location.reload();
    else window.location.pathname = target;
  });
}

export function makeIframeResize(node) {
  if (!once(node, 'iframeResize')) return;
  const iframe = node.tagName === 'IFRAME' ? node : node.querySelector('iframe');
  if (!iframe) return;

  const fit = () => {
    try {
      const doc = iframe.contentDocument;
      if (doc?.documentElement) iframe.style.height = `${doc.documentElement.scrollHeight + 8}px`;
    } catch {
      void 0;
    }
  };

  iframe.addEventListener('load', fit);
  fit();
}

const HANDLERS = [
  ['.w-collapsible', makeCollapsible],
  ['.w-tabview', makeTabView],
  ['.w-toc', makeTOC],
  ['.w-code', makeCodeBlock],
  ['.w-date', makeDate],
  ['.w-footnoteref', makeFootnote],
  ['.w-ref-form', makeRefForm],
  ['.w-iframe', makeIframeResize],
  ['iframe', makeIframeResize],
];

export function enhance(root = document.body) {
  if (!root) return;
  for (const [selector, fn] of HANDLERS) {
    if (root.matches?.(selector)) fn(root);
    root.querySelectorAll?.(selector).forEach((node) => fn(node));
  }
  makeTopBar(document);
}

export function watch(root = document.body) {
  if (!root) return () => {};

  const observer = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'childList') {
        record.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) enhance(node);
        });
      } else if (record.type === 'attributes' && record.attributeName === 'class' && record.target) {
        enhance(record.target);
      }
    }
  });

  observer.observe(root, { childList: true, subtree: true });
  return () => observer.disconnect();
}
