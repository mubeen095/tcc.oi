/* TCC CERT+ — interactive programme tools (score, ROI, forms, copy). */
(function () {
  'use strict';

  /* ---------------------------------------------------------------- helpers */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function inr(n) {
    try { return '₹' + new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(Math.round(n)); }
    catch (e) { return '₹' + Math.round(n).toLocaleString(); }
  }
  function num(n) { return Math.round(n).toLocaleString('en-IN'); }

  /* ---------------------------------------------------------------- AI score */
  var scoreForm = $('#scoreForm');
  if (scoreForm) {
    var scoreEmpty = $('#scoreEmpty');
    var scoreResult = $('#scoreResult');
    var scoreValue = $('#scoreValue');
    var scoreBand = $('#scoreBand');
    var scoreCopy = $('#scoreCopy');
    var scoreRec = $('#scoreRec');
    var scoreDial = $('#scoreDial');
    var retake = $('#retakeScore');

    var DOMAIN = {
      essentials: { name: 'AI Essentials', cat: '/cert-plus/certifications/essentials/', cert: '/cert-plus/certifications/essentials/ai-foundation/' },
      business: { name: 'AI Business', cat: '/cert-plus/certifications/business/', cert: '/cert-plus/certifications/business/ai-marketing/' },
      executive: { name: 'AI Executive', cat: '/cert-plus/certifications/executive/', cert: '/cert-plus/certifications/executive/ai-ceo/' },
      security: { name: 'AI Security', cat: '/cert-plus/certifications/security/', cert: '/cert-plus/certifications/security/ai-security-level-1/' },
      cloud: { name: 'AI Cloud', cat: '/cert-plus/certifications/cloud/', cert: '/cert-plus/certifications/cloud/ai-cloud/' },
      development: { name: 'AI Development', cat: '/cert-plus/certifications/development/', cert: '/cert-plus/certifications/development/ai-developer/' },
      'data-robotics': { name: 'AI Data & Robotics', cat: '/cert-plus/certifications/data-robotics/', cert: '/cert-plus/certifications/data-robotics/ai-data/' },
      'learning-education': { name: 'AI Learning & Education', cat: '/cert-plus/certifications/learning-education/', cert: '/cert-plus/certifications/learning-education/ai-educator/' },
      'design-creative': { name: 'AI Design & Creative', cat: '/cert-plus/certifications/design-creative/', cert: '/cert-plus/certifications/design-creative/ai-design/' },
      healthcare: { name: 'AI Healthcare', cat: '/cert-plus/certifications/healthcare/', cert: '/cert-plus/certifications/healthcare/ai-healthcare-practitioner/' },
      specialization: { name: 'AI Specialization', cat: '/cert-plus/certifications/specialization/', cert: '/cert-plus/certifications/specialization/ai-government/' },
      'blockchain-bitcoin': { name: 'Blockchain & Bitcoin', cat: '/cert-plus/certifications/blockchain-bitcoin/', cert: '/cert-plus/certifications/blockchain-bitcoin/bitcoin-everyone/' }
    };
    var DIMS = { fluency: ['q1', 'q2'], workflow: ['q3', 'q4'], governance: ['q5', 'q6'], data: ['q7', 'q8'], leadership: ['q9', 'q10'] };

    function answers() {
      var vals = {};
      for (var i = 1; i <= 10; i++) {
        var checked = scoreForm.querySelector('input[name="q' + i + '"]:checked');
        if (!checked) return null;
        vals['q' + i] = parseInt(checked.value, 10);
      }
      return vals;
    }

    function bandFor(score) {
      if (score < 40) return { label: 'Emerging', level: 'Foundation', copy: 'AI use is still individual and ad hoc. The fastest win is a shared baseline: vocabulary, safe-use rules and one repeatable workflow.' };
      if (score < 60) return { label: 'Developing', level: 'Practitioner', copy: 'You have pockets of good practice. The next step is to standardise prompts, review and measurement so results stop depending on one enthusiastic person.' };
      if (score < 80) return { label: 'Operational', level: 'Strategist', copy: 'AI is part of how work gets done. Focus now on evaluation, governance and scale — proving quality and cost as usage grows.' };
      return { label: 'Leading', level: 'Executive', copy: 'Capability is broad and led from the top. The work shifts to portfolio discipline, operating-model redesign and board-level assurance.' };
    }

    function recommend(level, domainKey) {
      var d = DOMAIN[domainKey];
      if (level === 'Foundation') {
        return '<p class="x-hint">Start with <strong>AI Foundation</strong> — the shared baseline for every role.</p>' +
          '<a class="btn btn-primary" href="/cert-plus/certifications/essentials/ai-foundation/">Start AI Foundation</a>';
      }
      if (level === 'Executive') {
        return '<p class="x-hint">Start with <strong>AI Executive Fundamentals</strong>, then move to the executive track.</p>' +
          '<a class="btn btn-primary" href="/cert-plus/certifications/essentials/ai-executive/">Start AI Executive</a>' +
          '<a class="btn btn-primary-outline" href="' + DOMAIN.executive.cat + '">Executive tracks</a>';
      }
      if (d) {
        return '<p class="x-hint">Your best fit: <strong>' + d.name + '</strong> at ' + level + ' level.</p>' +
          '<a class="btn btn-primary" href="' + d.cert + '">View recommended certification</a>' +
          '<a class="btn btn-primary-outline" href="' + d.cat + '">Browse ' + d.name + '</a>';
      }
      return '<p class="x-hint">Choose a domain to get a specific starting point.</p>' +
        '<a class="btn btn-primary" href="/cert-plus/certifications/">Browse all tracks</a>';
    }

    scoreForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var vals = answers();
      var msg = $('#scoreMsg');
      if (!vals) {
        if (msg) { msg.textContent = 'Answer all ten questions to see your score.'; msg.className = 'x-status-msg err'; }
        return;
      }
      if (msg) { msg.textContent = ''; msg.className = 'x-status-msg'; }
      var total = 0;
      for (var k in vals) total += vals[k];
      var score = Math.round(((total - 10) / 40) * 100);
      var band = bandFor(score);
      var domainKey = ($('#scoreDomain') || {}).value || '';

      scoreValue.textContent = score;
      scoreBand.textContent = band.label;
      scoreCopy.textContent = band.copy;
      scoreDial.style.setProperty('--score', score);
      scoreRec.innerHTML = recommend(band.level, domainKey);
      Object.keys(DIMS).forEach(function (dim) {
        var qs = DIMS[dim];
        var sum = qs.reduce(function (a, q) { return a + vals[q]; }, 0);
        var pct = Math.round(((sum - 2) / 8) * 100);
        var bar = $('[data-dim-bar="' + dim + '"]');
        var out = $('[data-dim-val="' + dim + '"]');
        if (bar) bar.style.width = pct + '%';
        if (out) out.textContent = pct + '%';
      });
      scoreEmpty.hidden = true;
      scoreResult.hidden = false;
      scoreResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });

    if (retake) {
      retake.addEventListener('click', function () {
        scoreForm.reset();
        scoreResult.hidden = true;
        scoreEmpty.hidden = false;
        var msg = $('#scoreMsg');
        if (msg) msg.textContent = '';
        scoreForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }

  /* ---------------------------------------------------------------- ROI */
  var roiForm = $('#roiForm');
  if (roiForm) {
    var employees = $('#roiEmployees');
    var salary = $('#roiSalary');
    var hours = $('#roiHours');
    var adoption = $('#roiAdoption');
    var cost = $('#roiCost');
    var outValue = $('#roiValue');
    var outHours = $('#roiHoursOut');
    var outNet = $('#roiNet');
    var outRoi = $('#roiRoi');
    var outPayback = $('#roiPayback');
    var outCost = $('#roiCostOut');

    function calc() {
      var n = Math.max(0, parseInt(employees.value, 10) || 0);
      var sal = Math.max(0, parseInt(salary.value, 10) || 0);
      var h = Math.max(0, parseFloat(hours.value) || 0);
      var ad = Math.min(100, Math.max(0, parseFloat(adoption.value) || 0)) / 100;
      var pc = Math.max(0, parseInt(cost.value, 10) || 0);

      var hourly = sal / 2080;
      var annualHours = n * h * 52 * ad;
      var annualValue = annualHours * hourly;
      var programCost = n * pc;
      var net = annualValue - programCost;
      var roi = programCost > 0 ? (net / programCost) * 100 : 0;
      var monthly = annualValue / 12;
      var payback = monthly > 0 ? programCost / monthly : 0;

      outValue.textContent = inr(annualValue);
      outHours.textContent = num(annualHours) + ' hours';
      outNet.textContent = inr(net);
      outRoi.textContent = Math.round(roi) + '%';
      outPayback.textContent = payback > 0 ? (payback < 1 ? '< 1 month' : Math.round(payback) + ' months') : '—';
      outCost.textContent = inr(programCost);
    }
    roiForm.addEventListener('input', calc);
    roiForm.addEventListener('submit', function (e) { e.preventDefault(); calc(); });
    calc();
  }

  /* ---------------------------------------------------------------- mailto forms */
  $$('form[data-mailto]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var to = form.getAttribute('data-to') || 'hello@thecodingcompany.io';
      var subject = form.getAttribute('data-subject') || 'CERT+ enquiry';
      var lines = [];
      $$('input,select,textarea', form).forEach(function (field) {
        if (!field.name || field.type === 'submit') return;
        var label = field.getAttribute('data-label');
        if (!label) {
          var wrap = field.closest('.x-field');
          var lbl = wrap && wrap.querySelector('label');
          label = lbl ? lbl.textContent.replace(/\s*\(optional\)\s*/i, '').trim() : field.name;
        }
        var value = field.value.trim();
        if (value) lines.push(label + ': ' + value);
      });
      var body = lines.join('\n');
      var status = form.querySelector('.x-status-msg');
      var href = 'mailto:' + to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      window.location.href = href;
      if (status) {
        status.className = 'x-status-msg';
        status.innerHTML = 'Opening your email app with these details. If nothing opens, email <a href="mailto:' + to + '">' + to + '</a>.';
      }
    });
  });

  /* ---------------------------------------------------------------- copy buttons */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-copy'));
      if (!target) return;
      var text = target.innerText;
      function done() {
        var old = btn.textContent;
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = old; }, 1600);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        done();
      }
    });
  });
})();
