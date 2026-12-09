// mascot.js - R.B. Mascot with Presenter Pose, Voice Narration, Idle Peek & Compact Zzz Pill

(function () {
  const rbLines = [
    {
      en: "Hi! I'm R.B. (Recovery Buddy)! Click me for 4R facts!",
      bm: "Hai! Saya R.B. (Recovery Buddy)! Klik saya untuk fakta 4R!",
    },
    {
      en: "Did you know? Malaysia generates around 38,000 tonnes of solid waste every single day!",
      bm: "Tahukah anda? Malaysia menjana kira-kira 38,000 tan sisa pepejal setiap hari!",
    },
    {
      en: "Always follow the 4R hierarchy in order: Reduce first, then Reuse, Recycle, and finally Recover!",
      bm: "Sentiasa ikut hierarki 4R mengikut urutan: Kurangkan dahulu, Guna Semula, Kitar Semula, dan Perolehan Semula!",
    },
    {
      en: "Recycling just one aluminum can saves 95% of the energy needed to make a brand new one!",
      bm: "Mengitar semula satu tin aluminium menjimatkan 95% tenaga berbanding membuat tin baharu!",
    },
    {
      en: "Remember the Malaysian bin colors: Blue for Paper, Orange for Plastics and Metals, and Brown for Glass!",
      bm: "Ingat warna tong kitar semula Malaysia: Biru untuk Kertas, Jingga untuk Plastik dan Logam, dan Coklat untuk Kaca!",
    },
    {
      en: "Never crush lithium batteries in regular trash! Take e-waste to registered DOE recovery centres.",
      bm: "Jangan buang bateri litium dalam tong biasa! Hantar e-waste ke pusat berdaftar Jabatan Alam Sekitar.",
    },
    {
      en: "Waste-to-Energy plants like Tanah Merah reduce landfill waste volume by up to 90% while generating clean electricity!",
      bm: "Loji Sisa-ke-Tenaga seperti Tanah Merah mengurangkan isipadu tapak pelupusan sehingga 90% sambil menjana elektrik bersih!",
    },
    {
      en: "Empty, rinse, and flatten your Tetra Pak drink cartons before dropping them into the Blue Paper bin!",
      bm: "Kosongkan, bilas, dan leperkan kotak minuman Tetra Pak sebelum memasukkannya ke dalam Tong Biru!",
    },
  ];

  let currentLineIndex = 0;
  let idleTimer = null;
  const IDLE_DELAY_MS = 7000; // Tucks down after 7 seconds without clicks

  function injectMascotStyles() {
    if (document.getElementById("rb-mascot-styles")) return;
    const style = document.createElement("style");
    style.id = "rb-mascot-styles";
    style.textContent = `
      .rb-widget-wrapper {
        position: fixed;
        bottom: 0;
        left: 20px;
        z-index: 9999;
        display: flex;
        align-items: flex-end;
        gap: 10px;
        transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        transform: translateY(-8px);
        user-select: none;
        font-family: 'Segoe UI', Arial, sans-serif;
      }

      /* Tucked / Peeking state: Only R.B.'s top terminals, orange head & sleeping eyes pop out */
      .rb-widget-wrapper.rb-peeking {
        transform: translateY(58%);
      }

      .rb-widget-wrapper.rb-peeking:hover {
        transform: translateY(46%);
      }

      .rb-character {
        width: 86px;
        height: 106px;
        cursor: pointer;
        flex-shrink: 0;
        transition: transform 0.2s ease;
        filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.22));
      }

      .rb-character:hover {
        transform: scale(1.05);
      }

      /* Face & Pose states */
      .rb-face-awake { display: block; }
      .rb-face-sleep { display: none; }

      .rb-widget-wrapper.rb-peeking .rb-face-awake { display: none; }
      .rb-widget-wrapper.rb-peeking .rb-face-sleep { display: block; }

      /* Speaking bounce & gesturing arm */
      .rb-character.rb-speaking {
        animation: rbSpeakBounce 0.3s infinite alternate;
      }

      .rb-character.rb-speaking .rb-pointing-arm {
        animation: rbPointGesture 0.45s infinite alternate;
        transform-origin: 98px 60px;
      }

      @keyframes rbSpeakBounce {
        from { transform: translateY(0) scale(1); }
        to   { transform: translateY(-3px) scale(1.03); }
      }

      @keyframes rbPointGesture {
        from { transform: rotate(0deg); }
        to   { transform: rotate(-6deg); }
      }

      /* Active Speech Bubble */
      .rb-speech-bubble {
        background: #ffffff;
        border: 2.5px solid #000000;
        border-radius: 14px;
        padding: 10px 14px;
        max-width: 245px;
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.16);
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.38;
        color: #0f172a;
        margin-bottom: 20px;
        cursor: pointer;
      }

      /* Small Compact "Zzz..." Pill when peeking */
      .rb-zzz-pill {
        background: #ffffff;
        border: 2px solid #000000;
        border-radius: 10px;
        padding: 2px 8px;
        font-size: 11px;
        font-weight: 800;
        color: #334155;
        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.14);
        margin-bottom: 58px;
        cursor: pointer;
        display: none;
        animation: rbZzzFloat 2s ease-in-out infinite;
      }

      @keyframes rbZzzFloat {
        0%, 100% { transform: translateY(0); }
        50%      { transform: translateY(-3px); }
      }

      .rb-widget-wrapper.rb-peeking .rb-speech-bubble {
        display: none;
      }
      .rb-widget-wrapper.rb-peeking .rb-zzz-pill {
        display: inline-block;
      }

      @media (max-width: 640px) {
        .rb-widget-wrapper {
          left: 10px;
        }
        .rb-speech-bubble {
          max-width: 190px;
          font-size: 11.5px;
          padding: 8px 11px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function speakRBLine(text, lang) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "bm" ? "ms-MY" : "en-US";
    utterance.pitch = 1.2;
    utterance.rate = 1.04;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      if (lang === "bm") {
        const bmVoice = voices.find(
          (v) =>
            v.lang.toLowerCase().includes("ms") ||
            v.lang.toLowerCase().includes("id"),
        );
        if (bmVoice) utterance.voice = bmVoice;
      } else {
        const enVoice = voices.find((v) => v.lang.toLowerCase().includes("en"));
        if (enVoice) utterance.voice = enVoice;
      }
    }

    const charEl = document.getElementById("rb-character");
    utterance.onstart = () => {
      if (charEl) charEl.classList.add("rb-speaking");
    };
    utterance.onend = () => {
      if (charEl) charEl.classList.remove("rb-speaking");
    };
    utterance.onerror = () => {
      if (charEl) charEl.classList.remove("rb-speaking");
    };

    window.speechSynthesis.speak(utterance);
  }

  function resetIdleTimer() {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      const wrapper = document.getElementById("rb-widget-wrapper");
      if (wrapper) {
        wrapper.classList.add("rb-peeking");
      }
    }, IDLE_DELAY_MS);
  }

  function wakeAndSpeak() {
    const wrapper = document.getElementById("rb-widget-wrapper");
    const textEl = document.getElementById("rb-speech-text");
    const lang = localStorage.getItem("site_lang") || "en";

    if (wrapper) {
      wrapper.classList.remove("rb-peeking");
    }

    currentLineIndex = (currentLineIndex + 1) % rbLines.length;

    const lineObj = rbLines[currentLineIndex];
    const spokenText = lang === "bm" ? lineObj.bm : lineObj.en;

    if (textEl) {
      textEl.textContent = spokenText;
    }

    speakRBLine(spokenText, lang);
    resetIdleTimer();
  }

  function initRBMascot() {
    injectMascotStyles();

    const existing = document.getElementById("rb-widget-wrapper");
    if (existing) existing.remove();

    const lang = localStorage.getItem("site_lang") || "en";
    const initialText = lang === "bm" ? rbLines[0].bm : rbLines[0].en;

    const wrapper = document.createElement("div");
    wrapper.id = "rb-widget-wrapper";
    wrapper.className = "rb-widget-wrapper";

    // Exact R.B. Presenter Pose: Left hand on hip, right arm pointing toward speech bubble
    wrapper.innerHTML = `
      <div class="rb-character" id="rb-character" title="Click R.B. for voice tips!">
        <svg viewBox="0 0 145 160" width="86" height="106" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <clipPath id="rb-body-clip">
              <rect x="42" y="22" width="56" height="92" rx="16"/>
            </clipPath>
          </defs>

          <!-- Two Top Black Battery Terminals -->
          <rect x="52" y="12" width="11" height="11" fill="#000000"/>
          <rect x="77" y="12" width="11" height="11" fill="#000000"/>

          <!-- Left Arm Bent with Hand Resting on Hip -->
          <polyline points="42,62 20,82 39,102" fill="none" stroke="#000000" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="39" cy="102" r="4.8" fill="#000000"/>

          <!-- Right Arm Pointing Upward Toward Speech Bubble -->
          <g class="rb-pointing-arm">
            <polyline points="98,60 116,84 134,66" fill="none" stroke="#000000" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="134" cy="66" r="4.8" fill="#000000"/>
          </g>

          <!-- Left & Right Legs + Round Feet -->
          <line x1="58" y1="114" x2="58" y2="144" stroke="#000000" stroke-width="3"/>
          <ellipse cx="55" cy="145" rx="6" ry="3.8" fill="#000000"/>

          <line x1="82" y1="114" x2="82" y2="144" stroke="#000000" stroke-width="3"/>
          <ellipse cx="85" cy="145" rx="6" ry="3.8" fill="#000000"/>

          <!-- Clipped Two-Tone Rounded Body (White Base + Burnt Orange Top Cap) -->
          <g clip-path="url(#rb-body-clip)">
            <rect x="42" y="22" width="56" height="92" fill="#ffffff"/>
            <rect x="42" y="22" width="56" height="44" rx="14" fill="#c85a17" stroke="#000000" stroke-width="3.5"/>
            <line x1="42" y1="71" x2="98" y2="71" stroke="#000000" stroke-width="2.5"/>
          </g>

          <!-- Outer Body Outline -->
          <rect x="42" y="22" width="56" height="92" rx="16" fill="none" stroke="#000000" stroke-width="3.5"/>

          <!-- Awake Face (Vertical Oval Eyes + Happy D-Smile) -->
          <g class="rb-face-awake">
            <ellipse cx="60" cy="40" rx="4.2" ry="7" fill="#000000"/>
            <ellipse cx="80" cy="40" rx="4.2" ry="7" fill="#000000"/>
            <path d="M 63 51 L 77 51 A 7 8 0 0 1 63 51 Z" fill="none" stroke="#000000" stroke-width="3.2" stroke-linejoin="round"/>
          </g>

          <!-- Sleeping Face (Shown when peeking) -->
          <g class="rb-face-sleep">
            <path d="M 55 41 Q 60 46 65 41" fill="none" stroke="#000000" stroke-width="3" stroke-linecap="round"/>
            <path d="M 75 41 Q 80 46 85 41" fill="none" stroke="#000000" stroke-width="3" stroke-linecap="round"/>
            <path d="M 66 53 Q 70 56 74 53" fill="none" stroke="#000000" stroke-width="2.5" stroke-linecap="round"/>
          </g>

          <!-- Clean "R" Letter on White Torso -->
          <text x="70" y="99" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="600" text-anchor="middle" fill="#000000">R</text>
        </svg>
      </div>

      <div class="rb-speech-bubble" id="rb-speech-bubble">
        <div id="rb-speech-text">${initialText}</div>
      </div>

      <div class="rb-zzz-pill" id="rb-zzz-pill">Zzz...</div>
    `;

    document.body.appendChild(wrapper);

    document
      .getElementById("rb-character")
      .addEventListener("click", wakeAndSpeak);
    document
      .getElementById("rb-speech-bubble")
      .addEventListener("click", wakeAndSpeak);
    document
      .getElementById("rb-zzz-pill")
      .addEventListener("click", wakeAndSpeak);

    if ("speechSynthesis" in window) {
      window.speechSynthesis.getVoices();
    }

    resetIdleTimer();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRBMascot);
  } else {
    initRBMascot();
  }
})();
