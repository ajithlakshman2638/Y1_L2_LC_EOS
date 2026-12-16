/* ==========================================================
   missions.js - the 18 Story Studio tasks.
   Each task is a game layer over ONE sheet item (content.js).
   Option text is always the sheet's own wording, read from
   api.options. `o` is the ORIGINAL option index (0 = Option 1),
   and api.set(o) records it; sequence tasks record the full order.
   Nothing here knows or shows which option is correct.

   api.order    options in the learner's shuffled order
   api.options  the sheet's option texts
   api.set(v)   record a response (index, array for a sequence, or null)
   ========================================================== */
(function () {
  'use strict';
  var App = window.App, h = App.h, img = App.img;

  function scene(root, bg, cls) {
    root.className = 'scene ' + cls;
    root.innerHTML = '<div class="scene__bg" style="background-image:url(Assets/Images/Backgrounds/' + bg + '.webp)"></div>';
  }
  function add(root, sel, attrs, html) { var n = h(sel, attrs || {}, html || ''); root.appendChild(n); return n; }
  function again(n, cls) { n.classList.remove(cls); void n.offsetWidth; n.classList.add(cls); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  /* Pieces that go into ONE place (drag onto the target, or just tap a piece). */
  function intoOne(api, pieces, target, place) {
    function put(p) {
      pieces.forEach(function (x) { x.classList.toggle('is-used', x === p); x.setAttribute('aria-pressed', x === p); });
      place(+p.dataset.o, p); target.classList.add('is-full'); again(target, 'is-hit');
      api.set(+p.dataset.o);
    }
    target.setAttribute('data-drop', 'slot');
    pieces.forEach(function (p) {
      p.setAttribute('aria-pressed', 'false');
      App.drag(p, { onDrop: function (t) { if (t === target || target.contains(t)) put(p); }, onTap: function () { put(p); } });
    });
  }
  /* One tool dragged onto one of several options (or tap an option). */
  function toolOnto(api, tool, spots, place) {
    function pick(s) {
      spots.forEach(function (x) { x.classList.toggle('is-picked', x === s); x.setAttribute('aria-pressed', x === s); });
      place(+s.dataset.o, s); api.set(+s.dataset.o);
    }
    spots.forEach(function (s) { s.setAttribute('data-drop', 'spot'); s.setAttribute('aria-pressed', 'false'); s.addEventListener('click', function () { pick(s); }); });
    App.drag(tool, { onDrop: function (t) { var s = spots.indexOf(t); if (s >= 0) pick(spots[s]); }, onTap: function () { spots.forEach(function (s) { again(s, 'is-hinting'); }); } });
  }
  /* Cards put in order in numbered slots. Tap = next free slot; tap a placed card = take it out. */
  function sorter(api, slots, cards, tray) {
    var held = slots.map(function () { return null; });
    function paint() {
      cards.forEach(function (c) { var i = held.indexOf(c); (i < 0 ? tray : slots[i].querySelector('.slot__in')).appendChild(c); c.classList.toggle('is-placed', i >= 0); });
      slots.forEach(function (s, i) { s.classList.toggle('is-full', !!held[i]); });
      var v = held.map(function (c) { return c ? +c.dataset.o : null; });
      api.set(v.indexOf(null) < 0 ? v : (v.some(function (x) { return x !== null; }) ? v.filter(function (x) { return x !== null; }) : null));
    }
    function put(c, i) {
      var from = held.indexOf(c), other = held[i];
      if (from >= 0) held[from] = other && other !== c ? other : null;
      held[i] = c; App.sound('place'); paint();
    }
    slots.forEach(function (s) { s.setAttribute('data-drop', 'slot'); });
    cards.forEach(function (c) {
      App.drag(c, {
        onDrop: function (t) {
          var i = slots.indexOf(t);
          if (i >= 0) put(c, i); else if (held.indexOf(c) >= 0) { held[held.indexOf(c)] = null; paint(); }
        },
        onTap: function () {
          var at = held.indexOf(c), free = held.indexOf(null);
          if (at >= 0) { held[at] = null; App.sound('tap'); paint(); } else if (free >= 0) put(c, free);
          c.focus({ preventScroll: true });
        }
      });
    });
    paint();
  }
  /* option pieces in shuffled order */
  function pieces(api, tray, sel, html) {
    return api.order.map(function (o, i) {
      var p = h('button.' + sel, { 'data-o': o }, html(api.options[o], o, i)); tray.appendChild(p); return p;
    });
  }

  var M = App.MISSIONS = {};

  /* ================= Stop 1 · Writer's Workshop ================= */

  /* 1 - stick a note on the planner's future page */
  M['L2LC-EOS-01'] = {
    title: 'The Future Planner', how: 'Stick one note on the planner’s <em>Future</em> page.',
    mount: function (root, api) {
      scene(root, 'bg_workshop', 't1');
      var cal = add(root, 'div.planner', {}, img('Objects/calendar') + '<div class="planner__page"><span class="planner__day">Future page</span><div class="planner__slot"><i>Stick a note here</i></div></div>');
      var tray = add(root, 'div.tray.tray--notes');
      var list = pieces(api, tray, 'piece.note', function (t, o, i) { return '<span class="note__pin"></span><span>' + esc(t) + '</span>'; });
      list.forEach(function (p, i) { p.classList.add('note--' + (i + 1)); });
      intoOne(api, list, cal, function (o, p) { cal.querySelector('.planner__slot').innerHTML = '<b class="note note--stuck ' + p.className.match(/note--\d/)[0] + '">' + esc(api.options[o]) + '</b>'; App.sound('place'); });
    }
  };

  /* 2 - write a caption into Layla's diary */
  M['L2LC-EOS-02'] = {
    title: 'Layla’s Trip Diary', how: 'Drag one sentence strip onto the empty diary page.',
    mount: function (root, api) {
      scene(root, 'bg_workshop', 't2');
      var diary = add(root, 'div.diary', {}, img('Objects/diary') + '<div class="diary__slot"><small>Layla’s diary · School trip</small><i>Your sentence goes here</i></div>');
      var tray = add(root, 'div.tray.tray--strips');
      var list = pieces(api, tray, 'piece.strip', function (t) { return '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, diary, function (o) { diary.querySelector('.diary__slot').innerHTML = '<small>Layla’s diary · School trip</small><p class="hand">' + esc(api.options[o]) + '</p>'; App.sound('place'); });
    }
  };

  /* 3 - pin a blueprint on the editor's board */
  M['L2LC-EOS-03'] = {
    title: 'The Paragraph Blueprint', how: 'Pin one blueprint on the editor’s board.',
    mount: function (root, api) {
      scene(root, 'bg_workshop', 't3');
      var board = add(root, 'div.board', {}, '<h3>Plan: a well-organised paragraph</h3><div class="board__sheet"><i>Pin a blueprint here</i></div>');
      var tray = add(root, 'div.tray.tray--scrolls');
      var list = pieces(api, tray, 'piece.scroll', function (t) { return img('Objects/blueprint', 'scroll__pic') + '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, board, function (o) { board.querySelector('.board__sheet').innerHTML = '<div class="blue"><b class="blue__pin"></b><span>' + esc(api.options[o]) + '</span></div>'; App.sound('stamp'); });
    }
  };

  /* 4 - put the manuscript strips in order (sequence) */
  M['L2LC-EOS-04'] = {
    title: 'Manuscript Mix-up', how: 'Put the three manuscript strips in order, first to last.',
    mount: function (root, api) {
      scene(root, 'bg_workshop', 't4');
      var page = add(root, 'div.manuscript', {}, '<h3>Magazine page · Why write?</h3>');
      var slots = [1, 2, 3].map(function (n) { var s = h('div.slot', {}, '<b class="slot__n">' + n + '</b><div class="slot__in"></div>'); page.appendChild(s); return s; });
      var tray = add(root, 'div.tray.tray--torn');
      var list = pieces(api, tray, 'piece.torn', function (t) { return '<span>' + esc(t) + '</span>'; });
      sorter(api, slots, list, tray);
    }
  };

  /* 5 - send a definition card to the Literal Language desk tray */
  M['L2LC-EOS-05'] = {
    title: 'The Literal Language Desk', how: 'Send one card to the <em>Literal Language</em> desk tray.',
    mount: function (root, api) {
      scene(root, 'bg_workshop', 't5');
      var desk = add(root, 'div.desk', {},
        '<div class="desk__plate"><small>Sorting desk</small>Literal Language</div>' +
        '<div class="desk__tray"><div class="desk__back"></div><div class="desk__in"><i class="desk__hint">Drop a card here</i></div><div class="desk__lip"><span>IN</span></div></div>');
      var tray = add(root, 'div.tray.tray--cards', {}, '<h3 class="rack__title">Incoming cards</h3>');
      var tabs = ['A', 'B', 'C'];
      var list = pieces(api, tray, 'piece.icard', function (t, o, i) { return '<b class="icard__tab">Card ' + tabs[i] + '</b><span>' + esc(t) + '</span>'; });
      intoOne(api, list, desk, function (o, p) {
        desk.querySelector('.desk__in').innerHTML = '<div class="icard icard--in">' + p.querySelector('.icard__tab').outerHTML + '<span>' + esc(api.options[o]) + '</span></div>';
        App.sound('place');
      });
    }
  };

  /* 6 - dip the brush in the paint pot with the author's reason */
  M['L2LC-EOS-06'] = {
    title: 'The Author’s Paint Pots', how: 'Dip the brush in one paint pot, or tap a pot.',
    mount: function (root, api) {
      scene(root, 'bg_workshop', 't6');
      var easel = add(root, 'div.canvas', {}, '<small>An author’s reason for figurative language</small><p><i>Paint the reason here</i></p>');
      var row = add(root, 'div.pots');
      var spots = pieces(api, row, 'pot', function (t, o, i) { return img('Objects/paint_pot_' + (i + 1), 'pot__pic pot__pic--' + (i + 1)) + '<span>' + esc(t) + '</span>'; });
      var brush = add(root, 'button.brush', { 'aria-label': 'Paintbrush. Choose a paint pot.' }, '<svg viewBox="0 0 60 200" aria-hidden="true"><rect x="24" y="0" width="12" height="120" rx="6" fill="#b5651d"/><rect x="21" y="112" width="18" height="26" rx="3" fill="#c9ccd3"/><path d="M21 138h18c2 22-4 44-9 58-5-14-11-36-9-58z" fill="#333"/></svg><span>Brush</span>');
      toolOnto(api, brush, spots, function (o, s) {
        var hue = s.querySelector('.pot__pic').className.match(/pot__pic--(\d)/)[1];
        easel.className = 'canvas is-painted paint--' + hue; easel.querySelector('p').textContent = api.options[o]; App.sound('place');
      });
    }
  };

  /* ================= Stop 2 · Correspondence Centre ================= */

  /* 7 - tie a label tag to the topic sentence */
  M['L2LC-EOS-07'] = {
    title: 'The Label Maker', how: 'Tie one tag to the highlighted topic sentence.',
    mount: function (root, api) {
      scene(root, 'bg_post', 't7');
      var para = add(root, 'div.para', {}, '<h3>Paragraph from the magazine</h3><p><mark class="para__topic">Our school garden is a busy and happy place.</mark> Students plant vegetables there every Monday. Butterflies visit the flowers each morning, and the gardening club meets after lunch.</p><div class="para__tag"><i>Tie a tag here: why this sentence matters</i></div>');
      var tray = add(root, 'div.tray.tray--tags');
      var list = pieces(api, tray, 'piece.tagp', function (t) { return '<b class="tagp__hole"></b><span>' + esc(t) + '</span>'; });
      var spot = para.querySelector('.para__tag');
      intoOne(api, list, para, function (o) { spot.innerHTML = '<b class="tagp tagp--tied"><b class="tagp__hole"></b>' + esc(api.options[o]) + '</b>'; App.sound('place'); });
    }
  };

  /* 8 - file one sentence into the Amazon report folder */
  M['L2LC-EOS-08'] = {
    title: 'The Rainforest Report', how: 'File one sentence card into the report folder.',
    mount: function (root, api) {
      scene(root, 'bg_post', 't8');
      var folder = add(root, 'div.folder', {}, img('Objects/folder', 'folder__pic') + '<div class="folder__label">Factual Report<br><b>The Amazon Rainforest</b></div><div class="folder__in"><i>Drop a sentence card here</i></div>');
      var tray = add(root, 'div.tray.tray--files');
      var list = pieces(api, tray, 'piece.fcard', function (t) { return '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, folder, function (o) { folder.querySelector('.folder__in').innerHTML = '<b class="fcard fcard--in">' + esc(api.options[o]) + '</b>'; App.sound('place'); });
    }
  };

  /* 9 - press a wax seal on the friendly letter */
  M['L2LC-EOS-09'] = {
    title: 'Seal the Friendly Letter', how: 'Press one wax seal onto the letter to close it.',
    mount: function (root, api) {
      scene(root, 'bg_post', 't9');
      var letter = add(root, 'div.letter.letter--friend', {}, '<p class="salute">Dear Meera,</p><p class="body">The summer fair was so much fun! I wish you had been there. I saved you a bookmark from the craft stall.</p><div class="letter__end"><i>Seal the closing here</i></div><p class="sign">Anaya</p>');
      var tray = add(root, 'div.tray.tray--seals');
      var list = pieces(api, tray, 'piece.seal', function (t) { return img('Objects/wax_seal', 'seal__pic') + '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, letter, function (o) { letter.querySelector('.letter__end').innerHTML = '<b class="wax">' + esc(api.options[o]) + '</b>'; App.sound('stamp'); });
    }
  };

  /* 10 - write the ending on a postcard to an old friend */
  M['L2LC-EOS-10'] = {
    title: 'Postcard to an Old Friend', how: 'Choose one ending to write on the postcard.',
    mount: function (root, api) {
      scene(root, 'bg_post', 't10');
      var card = add(root, 'div.postcard', {}, img('Objects/postcard', 'postcard__pic') + '<div class="postcard__text"><p class="hand">Dear Kabir,</p><p class="hand">It has been such a long time! I still laugh about our cricket matches in the lane.</p><p class="hand postcard__end"><i>…write the ending here</i></p></div>');
      var tray = add(root, 'div.tray.tray--ribbons');
      var list = pieces(api, tray, 'piece.ribbon', function (t) { return '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, card, function (o) {
        var end = card.querySelector('.postcard__end'); end.textContent = ''; end.classList.add('is-writing');
        var s = api.options[o], k = 0; clearInterval(card._t);
        card._t = setInterval(function () { k += 2; end.textContent = s.slice(0, k); if (k >= s.length) { clearInterval(card._t); end.classList.remove('is-writing'); } }, 30);
        App.sound('place');
      });
    }
  };

  /* 11 - drag an editing tool onto Riya's letter */
  M['L2LC-EOS-11'] = {
    title: 'The Editor’s Toolkit', how: 'Drag one tool onto the end of Riya’s letter.',
    mount: function (root, api) {
      scene(root, 'bg_post', 't11');
      var letter = add(root, 'div.letter.letter--riya', {}, '<p class="salute">Dear Tanvi,</p><p class="body">Guess what? I am now the editor of our school magazine! We are busy finishing the new issue.</p><div class="letter__end letter__end--edit"><p>Take care,</p><p>Riya</p></div><span class="letter__fix" aria-live="polite"></span>');
      var tray = add(root, 'div.tray.tray--tools');
      var pics = ['fountain_pen', 'stamp', 'eraser'];
      var list = pieces(api, tray, 'piece.tool', function (t, o) { return img('Objects/' + pics[o], 'tool__pic') + '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, letter, function (o) {
        letter.querySelector('.letter__fix').innerHTML = img('Objects/' + pics[o], '') + '<span>' + esc(api.options[o]) + '</span>'; App.sound('place');
      });
    }
  };

  /* 12 - stamp the closing on the formal letter */
  M['L2LC-EOS-12'] = {
    title: 'Stamp the Formal Letter', how: 'Stamp one closing onto the formal letter.',
    mount: function (root, api) {
      scene(root, 'bg_post', 't12');
      var letter = add(root, 'div.letter.letter--formal', {}, '<p class="addr">The Manager<br>City Library</p><p class="salute">Dear Sir or Madam,</p><p class="body">I am writing to request permission for our class to visit the library’s rare book collection next month.</p><div class="letter__end letter__end--stamp"><i>Stamp the closing here</i></div>');
      var tray = add(root, 'div.tray.tray--stamps');
      var list = pieces(api, tray, 'piece.rstamp', function (t) { return img('Objects/stamp', 'rstamp__pic') + '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, letter, function (o) { letter.querySelector('.letter__end').innerHTML = '<b class="ink">' + esc(api.options[o]).replace(', ', ',<br>') + '</b>'; App.sound('stamp'); });
    }
  };

  /* ================= Stop 3 · Publishing Studio ================= */

  /* 13 - feed a sentence into the typewriter for the principal's letter */
  M['L2LC-EOS-13'] = {
    title: 'The Principal’s Typewriter', how: 'Feed one sentence slip into the typewriter.',
    mount: function (root, api) {
      scene(root, 'bg_press', 't13');
      var letter = add(root, 'div.letter.letter--typed', {}, '<p class="salute">Dear Principal,</p><p class="body">I would like to suggest a reading corner in every classroom, with a small shelf of books chosen by students.</p><p class="typed__gap"><i>The typewriter will type a sentence here.</i></p><p class="sign sign--left">Yours sincerely,<br>Aarav, Class 6</p>');
      var tw = add(root, 'div.typewriter', {}, img('Objects/typewriter', 'typewriter__pic') + '<span class="typewriter__slot">Feed a slip here</span>');
      var tray = add(root, 'div.tray.tray--slips');
      var list = pieces(api, tray, 'piece.slip', function (t) { return '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, tw, function (o) {
        var g = letter.querySelector('.typed__gap'), s = api.options[o], k = 0; g.textContent = ''; g.classList.add('is-typing'); clearInterval(tw._t);
        tw._t = setInterval(function () { k++; g.textContent = s.slice(0, k); if (k % 3 === 0) App.sound('tap'); if (k >= s.length) { clearInterval(tw._t); g.classList.remove('is-typing'); } }, 28);
        again(tw, 'is-clacking');
      });
    }
  };

  /* 14 - pull a lever on the quality-check panel */
  M['L2LC-EOS-14'] = {
    title: 'Quality Check Panel', how: 'Pull one lever on the quality-check panel.',
    mount: function (root, api) {
      scene(root, 'bg_press', 't14');
      add(root, 'div.letter.letter--qc', {}, '<span class="qc__tag">Quality check</span><p class="salute">Dear Mrs Rao,</p><p class="body">Thank you for judging our school science fair. Your feedback helped every team improve its project.</p><div class="qc__end"><p class="qc__mark">Best wishes,</p><p>Kiran Shah<br>Science Club Secretary</p></div>');
      var panel = add(root, 'div.panel', {}, '<h3>Quality-check panel</h3>');
      var levers = api.order.map(function (o) {
        var l = h('button.lever', { 'data-o': o, 'aria-pressed': 'false' }, '<span class="lever__track"><b class="lever__knob"></b></span><span class="lever__lamp"></span><span class="lever__txt">' + esc(api.options[o]) + '</span>');
        panel.appendChild(l);
        l.addEventListener('click', function () { pull(l); });
        return l;
      });
      function pull(l) {
        levers.forEach(function (x) { x.classList.toggle('is-down', x === l); x.setAttribute('aria-pressed', x === l); });
        App.sound('stamp'); api.set(+l.dataset.o);
      }
    }
  };

  /* 15 - caption the storyboard panel */
  M['L2LC-EOS-15'] = {
    title: 'The Storyboard Caption', how: 'Drag one caption under the storyboard panel.',
    mount: function (root, api) {
      scene(root, 'bg_press', 't15');
      var board = add(root, 'div.story', {}, '<div class="story__strip"><span class="story__frame story__frame--dim"></span><span class="story__frame story__frame--main">' + img('Characters/riya', 'story__pic') + '<span class="story__clock"></span></span><span class="story__frame story__frame--dim"></span></div><div class="story__cap"><i>Caption goes here</i></div>');
      var tray = add(root, 'div.tray.tray--caps');
      var list = pieces(api, tray, 'piece.cap', function (t) { return '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, board, function (o) { board.querySelector('.story__cap').innerHTML = '<p>' + esc(api.options[o]) + '</p>'; App.sound('place'); });
    }
  };

  /* 16 - load the revision steps onto the press line in order (sequence) */
  M['L2LC-EOS-16'] = {
    title: 'The Revision Press Line', how: 'Load the three revision steps onto the press line in order.',
    mount: function (root, api) {
      scene(root, 'bg_press', 't16');
      var line = add(root, 'div.pressline', {}, '<h3>Story revision line</h3><div class="pressline__belt"></div>');
      var belt = line.querySelector('.pressline__belt');
      var slots = ['First', 'Next', 'Last'].map(function (n, i) { var s = h('div.slot.station', {}, '<b class="slot__n">' + (i + 1) + '</b><small>' + n + '</small><div class="slot__in"></div>'); belt.appendChild(s); return s; });
      var tray = add(root, 'div.tray.tray--steps');
      var list = pieces(api, tray, 'piece.step', function (t) { return '<span>' + esc(t) + '</span>'; });
      sorter(api, slots, list, tray);
    }
  };

  /* 17 - choose a detective tool for the novel */
  M['L2LC-EOS-17'] = {
    title: 'The Theme Detective', how: 'Drag one detective tool onto the novel.',
    mount: function (root, api) {
      scene(root, 'bg_press', 't17');
      var book = add(root, 'div.novel', {}, '<h3 class="novel__label">Case file: the novel’s central message</h3>' + img('Objects/storybook', 'novel__pic') + '<div class="novel__found"><i>Drop a detective tool here</i></div>');
      var tray = add(root, 'div.tray.tray--kit');
      var pics = ['magnifier', 'name_cards', 'bookmark'];
      var list = pieces(api, tray, 'piece.kit', function (t, o) { return img('Objects/' + pics[o], 'kit__pic') + '<span>' + esc(t) + '</span>'; });
      intoOne(api, list, book, function (o) { book.querySelector('.novel__found').innerHTML = '<div class="found">' + img('Objects/' + pics[o], '') + '<span>' + esc(api.options[o]) + '</span></div>'; App.sound('place'); });
    }
  };

  /* 18 - fit a lens on the story camera */
  M['L2LC-EOS-18'] = {
    title: 'The Story Camera', how: 'Fit one lens on the story camera.',
    mount: function (root, api) {
      scene(root, 'bg_press', 't18');
      var cam = add(root, 'div.cam', {}, '<div class="cam__switch"><span class="is-from">First person · “I”</span><b>→</b><span>Third person · “she”</span></div>' + img('Objects/camera', 'cam__pic') + '<span class="cam__mount"></span><div class="cam__screen"><i>Fit a lens to see what changes</i></div>');
      var tray = add(root, 'div.tray.tray--lenses');
      var list = pieces(api, tray, 'piece.lens', function (t, o, i) { return '<b class="lens__glass lens__glass--' + (i + 1) + '"></b><span>' + esc(t) + '</span>'; });
      intoOne(api, list, cam, function (o, p) {
        cam.querySelector('.cam__mount').className = 'cam__mount is-on ' + p.querySelector('.lens__glass').className.split(' ')[1];
        cam.querySelector('.cam__screen').innerHTML = '<p>' + esc(api.options[o]) + '</p>'; App.sound('place');
      });
    }
  };
})();
