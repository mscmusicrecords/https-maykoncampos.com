/* MSC Music Records | GA4 com consentimento prévio, versão 1. */
(function () {
  'use strict';
  const ID = 'G-GCJRY8BSL0';
  const STORE = 'msc_maykon_analytics_consent_v1';
  const PREFIX = 'msc_maykon';
  const BASE = '/https-maykoncampos.com/';
  const DAYS = 180;
  const CONSENT = {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied'
  };
  const KEY = 'ga-disable-' + ID;
  const pageUrl = location.origin + location.pathname;
  function referrerOrigin() {
    try {
      const url = new URL(document.referrer);
      return /^https?:$/.test(url.protocol) ? url.origin + '/' : '';
    } catch (_) { return ''; }
  }
  const pageData = { page_location: pageUrl, page_referrer: referrerOrigin(), page_title: document.title };
  let enabled = false;
  let initialized = false;
  let pageSent = false;

  function readChoice() {
    try {
      const value = JSON.parse(localStorage.getItem(STORE) || 'null');
      if (value && ['yes','no'].includes(value.choice) &&
          Number.isFinite(value.savedAt) &&
          Date.now() - value.savedAt >= 0 &&
          Date.now() - value.savedAt < DAYS * 86400000) return value.choice;
    } catch (_) { /* sem armazenamento: não há autorização prévia */ }
    return null;
  }
  function remember(choice) {
    try { localStorage.setItem(STORE, JSON.stringify({ choice: choice, savedAt: Date.now() })); }
    catch (_) { /* a escolha continua a valer durante esta visita */ }
  }

  // Não carrega a biblioteca nem envia sinais antes da opção "Aceitar".
  window[KEY] = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', CONSENT);
  window.gtag('set', 'ads_data_redaction', true);
  window.gtag('set', 'url_passthrough', false);

  function activate() {
    if (enabled) return;
    enabled = true;
    window[KEY] = false;
    window.gtag('consent', 'update', Object.assign({}, CONSENT, { analytics_storage: 'granted' }));
    if (!initialized) {
      initialized = true;
      window.gtag('js', new Date());
      // Medição otimizada também deve permanecer desativada no fluxo GA4.
      window.gtag('config', ID, Object.assign({}, pageData, {
        send_page_view: false,
        allow_google_signals: false,
        allow_ad_personalization_signals: false,
        cookie_prefix: PREFIX,
        cookie_path: BASE,
        cookie_domain: 'none',
        cookie_expires: DAYS * 86400,
        cookie_update: false,
        cookie_flags: 'SameSite=Lax;Secure',
        linker: { accept_incoming: false, domains: [] }
      }));
      const tag = document.createElement('script');
      tag.async = true;
      tag.referrerPolicy = 'no-referrer';
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
      document.head.appendChild(tag);
    }
    if (!pageSent) {
      pageSent = true;
      window.gtag('event', 'page_view', Object.assign({ send_to: ID }, pageData));
    }
  }

  function removeAnalyticsCookies() {
    // Limita a limpeza aos cookies deste site e deste prefixo.
    try {
      for (const entry of document.cookie.split(';')) {
        const name = entry.split('=')[0].trim();
        if (name.startsWith(PREFIX + '_ga')) {
          document.cookie = name + '=; Max-Age=0; path=' + BASE + '; Secure; SameSite=Lax';
          document.cookie = name + '=; Max-Age=0; path=' + BASE + '; domain=' +
            location.hostname + '; Secure; SameSite=Lax';
        }
      }
    } catch (_) { /* a preferência de não coletar permanece ativa */ }
  }
  function deactivate() {
    enabled = false;
    window[KEY] = true;
    window.gtag('consent', 'update', CONSENT);
    removeAnalyticsCookies();
  }

  // Não inclui a URL de destino completa, texto de links, parâmetros, buscas ou formulários.
  document.addEventListener('click', function (event) {
    if (!enabled || !event.isTrusted) return;
    const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!anchor) return;
    let target;
    try { target = new URL(anchor.href, location.href); } catch (_) { return; }
    if (!/^https?:$/.test(target.protocol) || target.hostname === location.hostname) return;
    window.gtag('event', 'click', Object.assign({
      send_to: ID,
      link_domain: target.hostname,
      link_url: target.origin + '/',
      outbound: true
    }, pageData));
  }, true);

  function setupPreferences() {
    if (!document.body) return;
    const style = document.createElement('style');
    style.textContent = '#msc-analytics-preferences{position:fixed;left:12px;bottom:12px;z-index:10000;font:500 13px/1.4 system-ui,sans-serif;color:#222;text-align:left}#msc-analytics-preferences *{box-sizing:border-box}#msc-analytics-preferences button{font:600 13px system-ui,sans-serif;min-height:42px;cursor:pointer;border:1px solid #aaa;border-radius:6px;background:#fff;color:#222;padding:9px 13px;text-decoration:none}#msc-analytics-preferences button:focus-visible{outline:3px solid #1466dc;outline-offset:2px}#msc-analytics-preferences section{box-sizing:border-box;width:min(420px,calc(100vw - 24px));max-height:calc(100vh - 75px);overflow:auto;margin:0 0 8px;background:#fff;color:#222;padding:17px;border:1px solid #777;border-radius:12px;box-shadow:0 4px 22px #0005}#msc-analytics-preferences section[hidden]{display:none!important}#msc-analytics-preferences h2{font:700 18px/1.3 system-ui,sans-serif;margin:0 0 10px;color:#111}#msc-analytics-preferences p{font:400 13px/1.5 system-ui,sans-serif;color:#333;margin:0 0 12px}#msc-analytics-preferences .msc-options{display:flex;gap:8px;flex-wrap:wrap}#msc-analytics-preferences .msc-options button{flex:1}#msc-analytics-preferences #msc-preference-toggle{background:#111;color:white;border-color:#aaa;box-shadow:0 2px 10px #0005}';
    document.head.appendChild(style);
    const container = document.createElement('div');
    container.id = 'msc-analytics-preferences';
    container.innerHTML = '<section id="msc-preference-panel" aria-label="Preferências de medição" hidden><h2>Medição de audiência opcional</h2><p>Com sua autorização, o Google Analytics usa cookies para contar visitas e domínios externos clicados. Não enviamos parâmetros dos links nem usamos essa medição para publicidade personalizada. Recusar não muda o acesso ao site. Sua escolha fica neste navegador por 180 dias; você pode alterá-la a qualquer momento.</p><div class="msc-options"><button type="button" id="msc-choice-accept">Aceitar medição</button><button type="button" id="msc-choice-reject">Recusar medição</button></div><p id="msc-preference-status" role="status" style="margin:8px 0 0"></p></section><button type="button" id="msc-preference-toggle" aria-controls="msc-preference-panel" aria-expanded="false">Preferências de privacidade</button>';
    document.body.appendChild(container);
    const panel = container.querySelector('#msc-preference-panel');
    const toggle = container.querySelector('#msc-preference-toggle');
    const status = container.querySelector('#msc-preference-status');
    function show(open) {
      panel.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
    }
    function syncChoice(choice) {
      status.textContent = choice === 'yes' ? 'Medição autorizada.' :
        choice === 'no' ? 'Medição recusada.' : 'Nenhuma autorização registrada.';
    }
    function choose(choice) {
      remember(choice);
      if (choice === 'yes') activate();
      else deactivate();
      syncChoice(choice);
      show(false);
      toggle.focus();
    }
    const choice = readChoice();
    if (choice === 'yes') activate();
    else if (choice === 'no') deactivate();
    syncChoice(choice);
    show(choice === null);
    toggle.addEventListener('click', function () { show(panel.hidden); });
    container.querySelector('#msc-choice-accept').addEventListener('click', function () { choose('yes'); });
    container.querySelector('#msc-choice-reject').addEventListener('click', function () { choose('no'); });
    // Sincroniza revogação em outras abas abertas desta mesma origem.
    window.addEventListener('storage', function (event) {
      if (event.key !== STORE && event.key !== null) return;
      const updated = readChoice();
      if (updated === 'yes') activate();
      else deactivate();
      syncChoice(updated);
      show(updated === null);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupPreferences, { once: true });
  else setupPreferences();
})();
