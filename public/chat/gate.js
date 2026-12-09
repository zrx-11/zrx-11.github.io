(function () {
  const gate = document.getElementById('gate');
  if (!gate) return;
  const form = document.getElementById('gate-form');
  const input = document.getElementById('gate-input');
  const err = document.getElementById('gate-error');
  const card = gate.querySelector('.gate-card');
  const HASHES = [
    '10dc9fd4048a1ba17ddfcfeb37021c971db74dd5baf6d35c440cbf95e99dd13e',
    'a75ac051e25e3f0a0ff5ddb0ef752e77c737faf6e2e50680681ba07a870712a7'
  ];
  let booted = false;

  function load(src) {
    return new Promise(function (resolve, reject) {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = reject;
      document.body.appendChild(s);
    });
  }

  async function boot() {
    if (booted) return;
    booted = true;
    try {
      await load('data.js');
      await load('app.js');
    } catch (e) {}
  }

  async function digest(text) {
    if (!(window.crypto && window.crypto.subtle)) return '';
    const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(function (b) {
      return b.toString(16).padStart(2, '0');
    }).join('');
  }

  if (document.documentElement.classList.contains('unlocked')) {
    gate.remove();
    boot();
    return;
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    const value = input.value.trim().toLowerCase();
    if (!value) return;
    const hash = await digest(value);
    if (hash && HASHES.indexOf(hash) !== -1) {
      try { localStorage.setItem('sg-chat-unlocked', '1'); } catch (e) {}
      try { sessionStorage.setItem('sg-chat-pass', value); } catch (e) {}
      document.documentElement.classList.add('unlocked');
      gate.remove();
      boot();
    } else {
      err.classList.add('show');
      card.classList.add('shake');
      setTimeout(function () { card.classList.remove('shake'); }, 360);
      input.value = '';
      input.focus();
    }
  });

  input.focus();
})();
