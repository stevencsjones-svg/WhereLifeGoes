// Shared by the one-number pages and the report. Nothing a visitor types is sent anywhere:
// analytics receives only which page and which button.
window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag('js', new Date());
(function () {
  var kept = new URLSearchParams();
  new URLSearchParams(location.search).forEach(function (v, k) { if (/^(utm_|gclid$)/.test(k)) kept.append(k, v); });
  var q = kept.toString();
  gtag('config', 'G-W5N4S3N48K', { page_location: location.origin + location.pathname + (q ? '?' + q : '') });
})();

function $(id) { return document.getElementById(id); }
function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }

// Average years left at a given age. US Social Security 2023 period life table: [age, male, female]
var LIFE = [[40,38.59,42.64],[45,34.21,38.01],[50,29.90,33.45],[55,25.73,29.01],[60,21.79,24.73],[65,18.12,20.66],
  [70,14.66,16.76],[75,11.42,13.10],[80,8.50,9.82],[85,6.04,7.02],[90,4.11,4.80],[95,2.77,3.23],[100,2.04,2.23]];
function yearsLeft(age, female) {
  var c = female ? 2 : 1;
  if (age <= 40) return LIFE[0][c] + (40 - age);
  if (age >= 100) return LIFE[LIFE.length - 1][c];
  for (var i = 1; i < LIFE.length; i++) {
    if (age <= LIFE[i][0]) {
      var a = LIFE[i - 1], b = LIFE[i];
      return a[c] + (b[c] - a[c]) * (age - a[0]) / (b[0] - a[0]);
    }
  }
}

// Fires once, when the visitor first changes something
var _touched = false;
function touched() { if (!_touched) { _touched = true; gtag('event', 'calculator_engaged', { method: location.pathname }); } }

// Share buttons. getText() returns the sentence to post.
function shareButtons(el, path, getText) {
  function url(src) { return 'https://wherelifegoes.com' + path + '?utm_source=' + src + '&utm_medium=social&utm_campaign=share_button'; }
  function log(m) { gtag('event', 'share', { method: m, content_type: path }); }
  var box = document.createElement('div');
  box.className = 'share';
  function add(label, cls, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = label; b.className = cls; b.onclick = function () { fn(b); };
    box.appendChild(b);
  }
  if (navigator.share) add('Share', 'main', function () {
    navigator.share({ text: getText(), url: url('share_sheet') }).then(function () { log('web_share'); }).catch(function () {});
  });
  add('Post on X', navigator.share ? '' : 'main', function () {
    log('x');
    window.open('https://twitter.com/intent/tweet?text=' + encodeURIComponent(getText()) + '&url=' + encodeURIComponent(url('x')), '_blank');
  });
  add('WhatsApp', '', function () {
    log('whatsapp');
    window.open('https://wa.me/?text=' + encodeURIComponent(getText() + ' ' + url('whatsapp')), '_blank');
  });
  add('Copy', '', function (b) {
    navigator.clipboard.writeText(getText() + ' ' + url('copy_link')).then(function () {
      log('copy_link'); b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1800);
    }).catch(function () { b.textContent = 'Couldn\'t copy'; });
  });
  el.appendChild(box);
}
