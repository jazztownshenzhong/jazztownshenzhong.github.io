/* JazzTown 流派黑话、金句与标准曲速查脚本（中英文共用） */
(() => {
  const isEn = document.documentElement.lang.toLowerCase().startsWith('en');

  // 1. 选项卡切换
  const tabButtons = document.querySelectorAll('.lore-tab-btn');
  const tabPanels = document.querySelectorAll('.lore-tab-panel');
  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      tabButtons.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const targetPanel = document.getElementById(btn.getAttribute('data-tab'));
      if (targetPanel) targetPanel.classList.add('active');
    });
  });

  // 2. 随机金句生成器
  const QUOTES_ZH = [
      { text: "Do not fear mistakes. There are none.（不要害怕犯错。在爵士乐里根本没有错误这回事。）", author: "Miles Davis (迈尔斯·戴维斯)" },
      { text: "It's taken me all my life to learn what not to play.（我花了一整辈子的时间，才学会哪些音不要去弹。）", author: "Dizzy Gillespie (迪齐·吉莱斯皮)" },
      { text: "The wrong note played right is a right note.（如果你用恰当的自信弹出一个错音，它就是对的音。）", author: "Thelonious Monk (塞隆尼斯·蒙克)" },
      { text: "If you have to ask what jazz is, you'll never know.（如果你非得问爵士乐到底是什么，那你永远也不会懂得它。）", author: "Louis Armstrong (路易斯·阿姆斯特朗)" },
      { text: "Master your instrument, master the music, and then forget all that crap and just play.（熟练掌握你的乐器，吃透所有的乐理，然后把那些规矩全忘掉，痛快去吹吧。）", author: "Charlie Parker (查理·帕克)" },
      { text: "Jazz is not what you play, it's how you play it.（爵士乐不在于你演奏了什么，而在于你如何将它演奏出来。）", author: "Duke Ellington (杜克·埃灵顿)" },
      { text: "Simplicity is the most difficult thing to secure in that it requires absolute discipline.（简约是最难企及的境界，因为那需要绝对的克制与自律。）", author: "Bill Evans (比尔·埃文斯)" },
      { text: "Jazz is the only music in which the same note can be played night after night but differently each time.（爵士是唯一的这样一种音乐：同一个音符夜复一夜被奏响，却每一次都焕发出截然不同的生命。）", author: "Ornette Coleman (奥奈特·科尔曼)" },
      { text: "A genius is the one most like himself.（所谓天才，就是最像他自己本色的人。）", author: "Thelonious Monk (塞隆尼斯·蒙克)" }
    ];
  const QUOTES_EN = [
      { text: "Do not fear mistakes. There are none.", author: "Miles Davis " },
      { text: "It's taken me all my life to learn what not to play.", author: "Dizzy Gillespie " },
      { text: "The wrong note played right is a right note.", author: "Thelonious Monk " },
      { text: "If you have to ask what jazz is, you'll never know.", author: "Louis Armstrong " },
      { text: "Master your instrument, master the music, and then forget all that crap and just play.", author: "Charlie Parker " },
      { text: "Jazz is not what you play, it's how you play it.", author: "Duke Ellington " },
      { text: "Simplicity is the most difficult thing to secure in that it requires absolute discipline.", author: "Bill Evans " },
      { text: "Jazz is the only music in which the same note can be played night after night but differently each time.", author: "Ornette Coleman " },
      { text: "A genius is the one most like himself.", author: "Thelonious Monk " }
    ];
  const QUOTES = isEn ? QUOTES_EN : QUOTES_ZH;

  let currentQuoteIdx = 0;
  const displayQuoteText = document.getElementById('displayQuoteText');
  const displayQuoteAuthor = document.getElementById('displayQuoteAuthor');
  const btnNextQuote = document.getElementById('btnNextQuote');

  if (btnNextQuote && displayQuoteText && displayQuoteAuthor && QUOTES.length) {
    btnNextQuote.addEventListener('click', () => {
      let newIdx;
      do {
        newIdx = Math.floor(Math.random() * QUOTES.length);
      } while (newIdx === currentQuoteIdx && QUOTES.length > 1);
      currentQuoteIdx = newIdx;

      displayQuoteText.style.opacity = '0';
      displayQuoteAuthor.style.opacity = '0';
      setTimeout(() => {
        displayQuoteText.textContent = `"${QUOTES[currentQuoteIdx].text}"`;
        displayQuoteAuthor.textContent = `— ${QUOTES[currentQuoteIdx].author}`;
        displayQuoteText.style.opacity = '1';
        displayQuoteAuthor.style.opacity = '1';
      }, 200);
    });
  }

  // 3. 标准曲速查雷达
  const STANDARDS_ZH = [
      {
        name: "Autumn Leaves (秋叶)",
        composer: "Joseph Kosma",
        level: "bronze",
        levelText: "🥉 青铜必修",
        levelClass: "level-bronze",
        form: "32 小节 AABC 曲式",
        key: "G 小调 / B♭ 大调 (调号两降)",
        tempo: "Medium Swing (中速摇摆) ~ 120-140 BPM",
        points: "<strong>排练必修考点：</strong>最经典的大调 ii-V-I 与关系小调 iiø7-V7-i 的无缝切换。新手乐手通关的第一首入门圣经！"
      },
      {
        name: "C Jam Blues (C 调布鲁斯)",
        composer: "Duke Ellington",
        level: "bronze",
        levelText: "🥉 青铜必修",
        levelClass: "level-bronze",
        form: "12 小节标准大调布鲁斯",
        key: "C 调 (C7 - F7 - G7 框架)",
        tempo: "Medium / Up Swing ~ 130-180 BPM",
        points: "<strong>排练必修考点：</strong>旋律全曲几乎只有 G 和 C 两个音，极度考验独奏者的节奏切分（Time Feel）与布鲁斯音阶对话能力。"
      },
      {
        name: "Take the 'A' Train (乘上 A 号列车)",
        composer: "Billy Strayhorn / Duke Ellington",
        level: "bronze",
        levelText: "🥉 青铜必修",
        levelClass: "level-bronze",
        form: "32 小节 AABA 曲式",
        key: "C 大调",
        tempo: "Up-tempo Swing ~ 160-190 BPM",
        points: "<strong>排练必修考点：</strong>A 段第三小节著名的重属和弦 II7（D7♯11）全音阶声响，明快充满大都市列车飞驰感。"
      },
      {
        name: "Blue Bossa (蓝色波萨)",
        composer: "Kenny Dorham",
        level: "silver",
        levelText: "🥈 白银大师",
        levelClass: "level-silver",
        form: "16 小节紧凑结构",
        key: "C 小调 转向 D♭ 大调",
        tempo: "Bossa Nova (波萨诺瓦律动) ~ 130-150 BPM",
        points: "<strong>排练必修考点：</strong>前 8 小节 C 小调，第 9-12 小节突然半音离调到 D♭ 大调 ii-V-I，再切回 C 小调。拉美律动与转调控制首选。"
      },
      {
        name: "Fly Me to the Moon (带我飞向月球)",
        composer: "Bart Howard",
        level: "silver",
        levelText: "🥈 白银大师",
        levelClass: "level-silver",
        form: "32 小节 ABAB' 循环",
        key: "A 小调 / C 大调",
        tempo: "Medium Swing ~ 120 BPM",
        points: "<strong>排练必修考点：</strong>五度圈模进（Circle of Fifths Progression）的完美教科书。旋律优美通俗，即兴空间极度开阔。"
      },
      {
        name: "So What (那又怎样)",
        composer: "Miles Davis",
        level: "silver",
        levelText: "🥈 白银大师",
        levelClass: "level-silver",
        form: "32 小节 AABA (调式爵士)",
        key: "D Dorian (A段 16小节) → E♭ Dorian (B段 8小节)",
        tempo: "Medium Swing ~ 135 BPM",
        points: "<strong>排练必修考点：</strong>完全摆脱和弦密集跳跃！全曲只有两个调式，逼迫乐手彻底依靠旋律线条的起伏和调式特征音（大六度）来即兴。"
      },
      {
        name: "Giant Steps (巨人步)",
        composer: "John Coltrane",
        level: "boss",
        levelText: "🔥 王者社死",
        levelClass: "level-boss",
        form: "16 小节极速 Coltrane Changes",
        key: "B - G - E♭ 三大中心调大三度极速轮转",
        tempo: "Fast Swing ~ 250-290 BPM (极速飞行)",
        points: "<strong>排练必修考点：</strong>爵士即兴的“珠穆朗玛峰”。每两拍转一个相隔大三度的调，钢琴家 Tommy Flanagan 录音时曾当场懵掉。新手慎点！"
      },
      {
        name: "Donna Lee (唐娜·莉)",
        composer: "Charlie Parker / Miles Davis",
        level: "boss",
        levelText: "🔥 王者社死",
        levelClass: "level-boss",
        form: "32 小节 ABAC 曲式",
        key: "A♭ 大调",
        tempo: "Fast Bebop ~ 220-250 BPM",
        points: "<strong>排练必修考点：</strong>密集十六分音符半音阶爬音的马拉松。对管乐吐音手指协调、贝斯右手扒带是地狱级测试题。"
      }
    ];
  const STANDARDS_EN = [
      {
        name: "Autumn Leaves",
        composer: "Joseph Kosma",
        level: "bronze",
        levelText: "🥉 Bronze",
        levelClass: "level-bronze",
        form: "32-Bar AABC Form",
        key: "G Minor / B♭ Major (2 Flats)",
        tempo: "Medium Swing ~ 120-140 BPM",
        points: "<strong>Key Focus:</strong> Seamless transition between Major ii-V-I and relative Minor iiø7-V7-i. Every jazz beginner's essential first standard!"
      },
      {
        name: "C Jam Blues",
        composer: "Duke Ellington",
        level: "bronze",
        levelText: "🥉 Bronze",
        levelClass: "level-bronze",
        form: "12-Bar Standard Blues",
        key: "Key of C (C7 - F7 - G7)",
        tempo: "Medium / Up Swing ~ 130-180 BPM",
        points: "<strong>Key Focus:</strong> A two-note melody (G & C) that puts pure focus on rhythm, time feel, and blues phrasing."
      },
      {
        name: "Take the 'A' Train",
        composer: "Billy Strayhorn / Duke Ellington",
        level: "bronze",
        levelText: "🥉 Bronze",
        levelClass: "level-bronze",
        form: "32-Bar AABA Form",
        key: "C Major",
        tempo: "Up-tempo Swing ~ 160-190 BPM",
        points: "<strong>Key Focus:</strong> The iconic II7 (D7♯11) Lydian Dominant sound in bars 3-4 of the A section."
      },
      {
        name: "Blue Bossa",
        composer: "Kenny Dorham",
        level: "silver",
        levelText: "🥈 Silver",
        levelClass: "level-silver",
        form: "16-Bar Compact Form",
        key: "C Minor modulating to D♭ Major",
        tempo: "Bossa Nova ~ 130-150 BPM",
        points: "<strong>Key Focus:</strong> Smooth Bossa Nova groove with a sudden half-step modulation from C Minor to D♭ Major in bars 9–12."
      },
      {
        name: "Fly Me to the Moon",
        composer: "Bart Howard",
        level: "silver",
        levelText: "🥈 Silver",
        levelClass: "level-silver",
        form: "32-Bar ABAB' Form",
        key: "A Minor / C Major",
        tempo: "Medium Swing ~ 120 BPM",
        points: "<strong>Key Focus:</strong> Textbook Circle of Fifths progression with singable phrasing."
      },
      {
        name: "So What",
        composer: "Miles Davis",
        level: "silver",
        levelText: "🥈 Silver",
        levelClass: "level-silver",
        form: "32-Bar AABA (Modal Jazz)",
        key: "D Dorian (A: 16 bars) → E♭ Dorian (B: 8 bars)",
        tempo: "Medium Swing ~ 135 BPM",
        points: "<strong>Key Focus:</strong> Only two modal chords! Forces soloists to build melodic tension purely through phrasing and the natural 6th."
      },
      {
        name: "Giant Steps",
        composer: "John Coltrane",
        level: "boss",
        levelText: "🔥 Boss Level",
        levelClass: "level-boss",
        form: "16-Bar Coltrane Changes",
        key: "B - G - E♭ Major-Third Key Cycle",
        tempo: "Fast Swing ~ 250-290 BPM (Extreme)",
        points: "<strong>Key Focus:</strong> The Mt. Everest of jazz improvisation—modulating by major thirds every two beats at blistering speed!"
      },
      {
        name: "Donna Lee",
        composer: "Charlie Parker / Miles Davis",
        level: "boss",
        levelText: "🔥 Boss Level",
        levelClass: "level-boss",
        form: "32-Bar ABAC Form",
        key: "A♭ Major",
        tempo: "Fast Bebop ~ 220-250 BPM",
        points: "<strong>Key Focus:</strong> Relentless bebop chromatic eighth-note lines testing articulation and finger dexterity."
      }
    ];
  const STANDARDS_DATA = isEn ? STANDARDS_EN : STANDARDS_ZH;
  const L = isEn ? {
    form: 'Form:',
    key: 'Key:',
    tempo: 'Tempo:',
    tips: 'Solo Tip:',
    yt: 'Listen on YouTube',
  } : {
    form: '曲式：',
    key: '常用调：',
    tempo: '速度：',
    tips: '切入要点：',
    yt: 'YouTube 试听经典版本',
  };

  const standardsGrid = document.getElementById('standardsGrid');
  const filterPills = document.getElementById('standardFilterPills');

  function renderStandards(filterLevel = 'all') {
    if (!standardsGrid) return;
    standardsGrid.innerHTML = '';
    const filtered = filterLevel === 'all'
      ? STANDARDS_DATA
      : STANDARDS_DATA.filter(s => s.level === filterLevel);

    filtered.forEach(song => {
      const card = document.createElement('div');
      card.className = 'standard-card';
      card.innerHTML = `
        <div class="standard-card-head">
          <div class="standard-title">${song.title}</div>
          <span class="diff-badge ${song.diffClass}">${song.diffLabel}</span>
        </div>
        <div class="standard-composer">${song.composer}</div>
        <div class="standard-meta-grid">
          <div class="standard-meta-item"><strong>${L.form}</strong> ${song.form}</div>
          <div class="standard-meta-item"><strong>${L.key}</strong> ${song.key}</div>
          <div class="standard-meta-item"><strong>${L.tempo}</strong> ${song.tempo}</div>
        </div>
        <div class="standard-points-box">
          <strong>${L.tips}</strong> ${song.tips}
        </div>
        <div style="margin-top: 12px; display: flex; gap: 8px;">
          <a href="${song.yt}" target="_blank" rel="noopener noreferrer" class="btn-action btn-youtube" style="padding: 5px 10px; font-size: 11.5px;">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            ${L.yt}
          </a>
        </div>
      `;
      standardsGrid.appendChild(card);
    });
  }

  if (filterPills) {
    filterPills.querySelectorAll('.standard-filter-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        filterPills.querySelectorAll('.standard-filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderStandards(btn.getAttribute('data-level'));
      });
    });
  }

  renderStandards('all');
})();
