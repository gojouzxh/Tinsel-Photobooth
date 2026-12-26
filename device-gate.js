/* Tinsel Photobooth — desktop and tablet access gate.
   Loaded at the start of <body> so unsupported phones see the notice
   before the photobooth interface is displayed. */
(function () {
  "use strict";

  var userAgent = navigator.userAgent || "";
  var screenWidth = window.screen && window.screen.width ? window.screen.width : window.innerWidth;
  var screenHeight = window.screen && window.screen.height ? window.screen.height : window.innerHeight;
  var shortestScreenSide = Math.min(screenWidth, screenHeight);
  var coarsePointer = !!(window.matchMedia && window.matchMedia("(pointer: coarse)").matches);
  var touchCapable = (navigator.maxTouchPoints || 0) > 0;

  // iPadOS can identify itself as a Mac. Its physical screen is still tablet-sized.
  var isIPadOS = /macintosh/i.test(userAgent) && touchCapable && shortestScreenSide >= 600;
  var isAndroidTablet =
    /android/i.test(userAgent) && !/mobile/i.test(userAgent) && shortestScreenSide >= 600;
  var isTablet =
    /ipad|tablet|kindle|silk|playbook/i.test(userAgent) ||
    isAndroidTablet ||
    isIPadOS;

  // The screen-size fallback also catches phones using a browser's "Desktop site" mode.
  var isPhone =
    !isTablet &&
    (/iphone|ipod|windows phone|mobile/i.test(userAgent) ||
      (/android/i.test(userAgent) && /mobile/i.test(userAgent)) ||
      ((coarsePointer || touchCapable) && shortestScreenSide < 600));

  if (!isPhone) return;

  var style = document.createElement("style");
  style.textContent = `
    html, body {
      min-height: 100%;
      margin: 0;
      background: #080b0f;
    }

    body > *:not(#tinsel-device-notice) {
      display: none !important;
    }

    #tinsel-device-notice {
      position: fixed;
      inset: 0;
      z-index: 2147483647;
      display: grid;
      place-items: center;
      box-sizing: border-box;
      min-height: 100vh;
      min-height: 100dvh;
      padding: 24px;
      overflow: auto;
      color: #f4f1ea;
      background:
        radial-gradient(520px circle at 18% 18%, rgba(255, 179, 92, .12), transparent 62%),
        radial-gradient(560px circle at 88% 84%, rgba(80, 130, 255, .10), transparent 62%),
        #080b0f;
      font-family: "DM Sans", system-ui, sans-serif;
      text-align: center;
    }

    #tinsel-device-notice .tinsel-notice-card {
      width: min(100%, 520px);
      box-sizing: border-box;
      padding: clamp(32px, 7vw, 52px) clamp(24px, 6vw, 44px);
      border: 1px solid rgba(255, 255, 255, .14);
      border-radius: 26px;
      background: rgba(255, 255, 255, .035);
      box-shadow: 0 28px 90px rgba(0, 0, 0, .42);
    }

    #tinsel-device-notice .tinsel-notice-star {
      margin-bottom: 12px;
      color: #ffb35c;
      font-size: 30px;
    }

    #tinsel-device-notice .tinsel-notice-brand {
      margin: 0 0 26px;
      color: #98a2b0;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: .22em;
    }

    #tinsel-device-notice h1 {
      margin: 0 0 18px;
      font: 400 clamp(38px, 8vw, 58px)/.98 Anton, Impact, sans-serif;
      letter-spacing: .015em;
      text-transform: uppercase;
    }

    #tinsel-device-notice h1 em {
      display: block;
      margin-top: 7px;
      color: #ffb35c;
      font: italic 400 1.02em/1.1 "Instrument Serif", Georgia, serif;
      text-transform: none;
    }

    #tinsel-device-notice .tinsel-notice-copy {
      max-width: 38ch;
      margin: 0 auto;
      color: #98a2b0;
      font-size: 15px;
      line-height: 1.75;
    }

    #tinsel-device-notice .tinsel-notice-label {
      display: inline-flex;
      align-items: center;
      gap: 9px;
      margin-top: 28px;
      padding: 12px 18px;
      border: 1px solid rgba(255, 179, 92, .42);
      border-radius: 999px;
      color: #ffca8b;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: .16em;
    }

    #tinsel-device-notice .tinsel-notice-label::before,
    #tinsel-device-notice .tinsel-notice-label::after {
      content: "✦";
      color: #ffb35c;
      font-size: 10px;
    }
  `;
  document.head.appendChild(style);

  var notice = document.createElement("main");
  notice.id = "tinsel-device-notice";
  notice.setAttribute("role", "status");
  notice.innerHTML = `
    <section class="tinsel-notice-card" aria-labelledby="tinsel-device-title">
      <div class="tinsel-notice-star" aria-hidden="true">✦</div>
      <p class="tinsel-notice-brand">TINSEL PHOTOBOOTH</p>
      <h1 id="tinsel-device-title">Please use a <em>desktop or tablet.</em></h1>
      <p class="tinsel-notice-copy">
        Tinsel Photobooth is designed for desktop computers and tablets.
        Please open this link on a supported device to enjoy the booth.
      </p>
      <span class="tinsel-notice-label">DESKTOP &amp; TABLET ONLY</span>
    </section>
  `;
  document.body.prepend(notice);
})();
