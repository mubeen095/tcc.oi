/* ─────────────────────────────────────────────────────────────────────────
   tests/msg91-widget.test.cjs

   Integration-layer checks for the MSG91 widget wrapper in
   public/assets/js/tcc-msg91-widget.js (otp-widget-builder 2.0.0, Path B).
   Every HTTP request is matched against the published contract.json; any
   invented endpoint, query parameter or body field fails the test.
   All results here are MOCKED (fake MSG91 backend).
   ───────────────────────────────────────────────────────────────────────── */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

/* Published API contract from https://verify.msg91.com/skill/contract.json. */
const CONTRACT_FILE = path.join(__dirname, 'fixtures', 'msg91-contract.json');
const API = JSON.parse(fs.readFileSync(CONTRACT_FILE, 'utf8'));

async function loadCore() {
  const core = fs.readFileSync(path.join(ROOT, 'public/assets/js/msg91-otp-core.js'), 'utf8');
  return import('data:text/javascript;base64,' + Buffer.from(core).toString('base64'));
}

async function loadWrapper() {
  const core = fs.readFileSync(path.join(ROOT, 'public/assets/js/msg91-otp-core.js'), 'utf8');
  const wrapper = fs.readFileSync(path.join(ROOT, 'public/assets/js/tcc-msg91-widget.js'), 'utf8');
  const coreUrl = 'data:text/javascript;base64,' + Buffer.from(core).toString('base64');
  const patched = wrapper.replace("'./msg91-otp-core.js'", JSON.stringify(coreUrl));
  assert.notEqual(patched, wrapper, 'wrapper must import msg91-otp-core.js');
  return import('data:text/javascript;base64,' + Buffer.from(patched).toString('base64'));
}

function fakeDom() {
  const scripts = [];
  const doc = {
    head: {
      appendChild(el) {
        scripts.push(el);
        queueMicrotask(() => {
          if (el.src.includes('hcaptcha')) globalThis.window.hcaptcha = globalThis.__fakeHcaptcha;
          if (el.src.includes('recaptcha')) globalThis.window.grecaptcha = globalThis.__fakeGrecaptcha;
          el.onload && el.onload();
        });
        return el;
      },
    },
    createElement(tag) {
      return {
        tagName: tag.toUpperCase(),
        src: '', async: false, defer: false, onload: null, onerror: null,
        children: [],
        appendChild(child) { this.children.push(child); return child; },
        replaceChildren() { this.children = []; },
        remove() {},
      };
    },
    body: { appendChild() {} },
  };
  return { doc, scripts };
}

/* Strict mock: only endpoints, methods, query params and body fields listed in
   contract.json are accepted. Settings come from mocked getWidgetProcess. */
function makeMock(getResponse, handlers = {}) {
  const calls = [];
  async function fetchImpl(url, init) {
    const u = new URL(url);
    const suffix = API.endpoints.find((e) => u.pathname.endsWith(e.path));
    assert.ok(suffix, `Invented endpoint: ${u.pathname}`);
    assert.equal(init.method, suffix.method, `Wrong method for ${suffix.key}`);
    for (const q of Object.keys(Object.fromEntries(u.searchParams))) {
      assert.ok(suffix.query.includes(q), `Invented query param "${q}" on ${suffix.key}`);
    }
    for (const q of suffix.query) {
      if (q !== 'requestId') assert.ok(u.searchParams.has(q), `Missing query param "${q}" on ${suffix.key}`);
    }
    assert.equal(init.headers.tokenAuth, '605355TQMGZnFNcEx6b354505P1');
    assert.equal(init.headers.Accept, 'application/json');
    assert.equal(init.credentials, 'omit');
    const body = init.body ? JSON.parse(init.body) : {};
    const allowed = [...suffix.body, ...suffix.optionalBody];
    for (const key of Object.keys(body)) {
      assert.ok(allowed.includes(key), `Invented body field "${key}" on ${suffix.key}`);
    }
    for (const key of suffix.body) {
      if (suffix.key === 'truecallerStatus') continue;
      assert.ok(key in body, `Missing body field "${key}" on ${suffix.key}`);
    }
    calls.push({ key: suffix.key, body, query: Object.fromEntries(u.searchParams), init });

    if (suffix.key === 'getWidgetData') return jsonResponse(200, getResponse());
    if (handlers[suffix.key]) return handlers[suffix.key](body, init);
    return jsonResponse(200, { type: 'success', message: 'mock' });
  }
  return { calls, fetch: fetchImpl };
}

function jsonResponse(status, data) {
  return { ok: status >= 200 && status < 300, status, json: async () => data };
}

function baseSettings(overrides = {}) {
  return {
    type: 'success',
    data: {
      widgetType: { value: '2' },
      processType: { value: '1' },
      otpLength: 4,
      verificationType: '1',
      retryTime: 10,
      retryCount: 2,
      truecaller: 0,
      captchaValidations: 1,
      defaultCountry: { iso2: 'in' },
      widgetMeta: { captcha_type: 1 },
      processes: [
        { processVia: { value: '5' }, channel: { name: 'SMS', value: '11' } },
        { processVia: { value: '5' }, channel: { name: 'WHATSAPP', value: '12' } },
        { processVia: { value: '5' }, channel: { name: 'VOICE', value: '4' } },
        { processVia: { value: '5' }, channel: { name: 'EMAIL', value: '3' } },
      ],
      ...overrides,
    },
  };
}

let saved;
test.before(async () => {
  saved = {
    fetch: globalThis.fetch,
    window: globalThis.window,
    document: globalThis.document,
    navigator: globalThis.navigator,
    screen: globalThis.screen,
    hcaptcha: globalThis.__fakeHcaptcha,
    grecaptcha: globalThis.__fakeGrecaptcha,
  };
  Object.defineProperty(globalThis, 'navigator', {
    value: { userAgent: 'Mozilla/5.0 (Macintosh)' }, configurable: true, writable: true,
  });
  globalThis.screen = { width: 1440, height: 900 };
  const { doc } = fakeDom();
  globalThis.document = doc;
  globalThis.window = {};
});
test.after(() => {
  Object.assign(globalThis, {
    fetch: saved.fetch, window: saved.window, document: saved.document,
    screen: saved.screen,
    __fakeHcaptcha: saved.hcaptcha, __fakeGrecaptcha: saved.grecaptcha,
  });
  Object.defineProperty(globalThis, 'navigator', { value: saved.navigator, configurable: true, writable: true });
});

function installCaptcha(token = null) {
  globalThis.__hcaptchaOpts = null;
  globalThis.__fakeHcaptcha = {
    render: (target, opts) => {
      globalThis.__hcaptchaOpts = opts;
      if (token) opts.callback(token);
      return 1;
    },
    reset: () => {},
    execute: async () => token || { pending: true },
  };
}

function solveCaptcha(token) {
  globalThis.__hcaptchaOpts.callback(token);
}

function container() {
  return globalThis.document.createElement('div');
}

test('N1/N2: no invented requests and no frozen dashboard settings in project logic', async () => {
  assert.equal(API.source.sourceHash, 'd0122b277ce2cc6c');
  const login = fs.readFileSync(path.join(ROOT, 'public/login/index.html'), 'utf8');
  const wrapper = fs.readFileSync(path.join(ROOT, 'public/assets/js/tcc-msg91-widget.js'), 'utf8');
  assert.doesNotMatch(login, /maxlength="6"|6-Digit Verification Code|devCode|api\/otp\/send/);
  assert.doesNotMatch(wrapper, /otpLength:\s*\d|retryTime:\s*\d|retryCount:\s*\d|captcha_type/);
  assert.match(login, /from '\/assets\/js\/tcc-msg91-widget\.js'/);
});

test('C1/C4/T1/S6: hCaptcha on, then off; OTP length, timers and Truecaller follow each load', async () => {
  const { createTccMsg91Widget } = await loadWrapper();
  let settings = baseSettings();
  const mock = makeMock(() => settings, {
    generateOtp: () => jsonResponse(200, { type: 'success', message: 'req-1' }),
  });
  globalThis.fetch = mock.fetch;
  installCaptcha();
  let successCount = 0;
  const widget = createTccMsg91Widget({
    captchaContainer: container,
    onSuccess: () => { successCount += 1; },
    onFailure: () => {},
  });

  await widget.load();
  assert.equal(widget.getState().phase, 'identifier');
  assert.equal(widget.getState().settings.otpLength, 4);
  assert.equal(widget.getState().settings.captchaProvider, 'hcaptcha');
  assert.equal(widget.getState().captcha.mode, 'visible');
  assert.equal(widget.getState().truecaller.status, 'disabled');
  assert.equal(mock.calls.filter((c) => c.key === 'getWidgetData').length, 1);

  /* No send before the visible captcha is solved. */
  const pending = await widget.send('919876543210');
  assert.deepEqual(pending, { sent: false, reason: 'captcha-pending' });
  assert.equal(mock.calls.filter((c) => c.key === 'generateOtp').length, 0);
  assert.equal(widget.getState().captcha.awaitingUser, true);

  solveCaptcha('captcha-token');
  const sent = await widget.send('919876543210');
  assert.equal(sent.sent, true);
  const sendCall = mock.calls.find((c) => c.key === 'generateOtp');
  assert.equal(sendCall.body.token, 'captcha-token');
  assert.equal(sendCall.body.identifier, '919876543210');
  assert.equal(widget.getState().resend.secondsLeft, 10);
  assert.equal(mock.calls.filter((c) => c.key === 'getTruecallerSession').length, 0);

  /* Dashboard switches captcha off, OTP length 6, retryTime 30, retryCount 3. */
  settings = baseSettings({ captchaValidations: 0, otpLength: 6, retryTime: 30, retryCount: 3 });
  await widget.load();
  assert.equal(mock.calls.filter((c) => c.key === 'getWidgetData').length, 2);
  assert.equal(widget.getState().settings.otpLength, 6);
  assert.equal(widget.getState().settings.retryTime, 30);
  assert.equal(widget.getState().settings.retryCount, 3);
  assert.equal(widget.getState().settings.captchaProvider, 'none');
  const sent2 = await widget.send('919876543210');
  assert.equal(sent2.sent, true);
  assert.equal('token' in mock.calls.filter((c) => c.key === 'generateOtp').at(-1).body, false);
  assert.equal(widget.getState().resend.secondsLeft, 30);
  assert.equal(successCount, 0);
  widget.destroy();
});

test('C3: switching hCaptcha to reCAPTCHA uses the new provider token on reload', async () => {
  const { createTccMsg91Widget } = await loadWrapper();
  let settings = baseSettings();
  const mock = makeMock(() => settings, {
    generateOtp: () => jsonResponse(200, { type: 'success', message: 'req-1' }),
  });
  globalThis.fetch = mock.fetch;
  installCaptcha();
  globalThis.__fakeGrecaptcha = {
    ready: (cb) => cb(),
    enterprise: { ready: (cb) => cb(), execute: async () => 'enterprise-tok' },
  };
  const widget = createTccMsg91Widget({ captchaContainer: container, onSuccess() {}, onFailure() {} });

  await widget.load();
  solveCaptcha('hcaptcha-tok');
  await widget.send('919876543210');
  assert.equal(mock.calls.filter((c) => c.key === 'generateOtp').at(-1).body.token, 'hcaptcha-tok');

  settings = baseSettings({ widgetMeta: { captcha_type: 2, captcha_site_key: 'enterprise-site-key' } });
  await widget.load();
  assert.equal(widget.getState().settings.captchaProvider, 'recaptcha-enterprise');
  await widget.send('919876543210');
  assert.equal(mock.calls.filter((c) => c.key === 'generateOtp').at(-1).body.token, 'enterprise-tok');
  widget.destroy();
});

test('F1/F2/F3/S4/F4: verify success and errors, verify lock, CALL resend and retry limit', async () => {
  const { createTccMsg91Widget } = await loadWrapper();
  const settings = baseSettings({ captchaValidations: 0 });
  let verifyMode = 'bad200';
  const mock = makeMock(() => settings, {
    generateOtp: () => jsonResponse(200, { type: 'success', message: 'req-42' }),
    verifyOtp: () => verifyMode === 'ok'
      ? jsonResponse(200, { type: 'success', message: 'verified-token' })
      : verifyMode === 'limit'
        ? jsonResponse(400, { type: 'error', code: 704, message: 'Too many attempts' })
        : verifyMode === 'http'
          ? jsonResponse(400, { type: 'error', message: 'Invalid OTP' })
          : jsonResponse(200, { type: 'error', message: 'Invalid OTP' }),
    resendOtp: () => jsonResponse(200, { type: 'success', message: 'req-43' }),
  });
  globalThis.fetch = mock.fetch;
  let success = null;
  const widget = createTccMsg91Widget({
    captchaContainer: container,
    onSuccess: (p) => { success = p; },
    onFailure() {},
  });

  await widget.load();
  await widget.send('919876543210');
  assert.equal(widget.getState().phase, 'code');

  verifyMode = 'bad200';
  assert.deepEqual(await widget.verify('1234'), { verified: false, reason: 'error' });
  assert.equal(widget.getState().error, 'Invalid OTP');
  assert.equal(success, null);

  verifyMode = 'http';
  assert.deepEqual(await widget.verify('1234'), { verified: false, reason: 'error' });
  assert.equal(success, null);

  /* Resend choices include CALL from channel value 4, sent via real retryChannel. */
  const { resendOptions } = await loadCore();
  const options = resendOptions(widget.getWidgetData(), 'mobile');
  assert.ok(options.some((o) => o.name === 'CALL' && o.channel === '4'));
  assert.ok(options.some((o) => o.name === 'SMS' && o.channel === '11'));
  await widget.retry('4');
  assert.equal(mock.calls.filter((c) => c.key === 'resendOtp').at(-1).body.retryChannel, '4');
  assert.equal(widget.getState().resend.secondsLeft, 10);
  assert.equal(widget.getState().resend.used, 1);

  verifyMode = 'ok';
  assert.deepEqual(await widget.verify('1234'), { verified: true });
  assert.equal(success.message, 'verified-token');
  assert.equal(widget.getState().phase, 'verified');

  /* Fresh load: verify-limit error locks both verify and resend. */
  await widget.load();
  await widget.send('919876543210');
  verifyMode = 'limit';
  assert.deepEqual(await widget.verify('1234'), { verified: false, reason: 'error' });
  assert.equal(widget.getState().verifyLocked, true);
  assert.equal(widget.getState().resend.hidden, true);
  assert.deepEqual(await widget.verify('1234'), { verified: false, reason: 'locked' });
  widget.destroy();
});

test('S3: magic link reports magicLinkSent on close and never calls verify', async () => {
  const { createTccMsg91Widget } = await loadWrapper();
  const settings = baseSettings({ captchaValidations: 0, verificationType: '2' });
  const mock = makeMock(() => settings, {
    generateOtp: () => jsonResponse(200, { type: 'success', message: 'req-link' }),
  });
  globalThis.fetch = mock.fetch;
  let failure = null;
  const widget = createTccMsg91Widget({
    captchaContainer: container,
    onSuccess() {},
    onFailure: (e) => { failure = e; },
  });
  await widget.load();
  assert.equal(widget.getState().settings.isMagicLink, true);
  await widget.send('919876543210');
  assert.equal(widget.getState().phase, 'code');
  widget.close();
  assert.equal(failure.closeByUser, true);
  assert.equal(failure.magicLinkSent, true);
  assert.equal(mock.calls.filter((c) => c.key === 'verifyOtp').length, 0);
});

test('E1: error getWidgetProcess goes to load-error without default settings', async () => {
  const { createTccMsg91Widget } = await loadWrapper();
  const mock = makeMock(() => ({ type: 'error', message: 'This widget does not belong to this environment' }));
  globalThis.fetch = mock.fetch;
  let failure = null;
  const widget = createTccMsg91Widget({
    captchaContainer: container,
    onSuccess() {},
    onFailure: (e) => { failure = e; },
  });
  await widget.load();
  assert.equal(widget.getState().phase, 'load-error');
  assert.equal(widget.getState().settings, null);
  assert.equal(failure.type, 'error');
  assert.equal(widget.getState().error, 'Failed to load widget. Please try again.');
});

test('project config keeps only widget-scoped browser credentials', async () => {
  const { TCC_MSG91_CONFIG } = await loadWrapper();
  assert.deepEqual(TCC_MSG91_CONFIG, {
    widgetId: '366c4430514e313936373836',
    tokenAuth: '605355TQMGZnFNcEx6b354505P1',
    environment: 'production',
    hideMethod: 'email',
  });
});
