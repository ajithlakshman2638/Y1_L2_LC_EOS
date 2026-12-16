/* ==========================================================
   narration.js - every line Riya says, one clip id per line.
   open1 and finale come from the sheet's EOS intro / outro scripts
   (tab "L2LC Consolidated"); the story lines come from
   Input/L2LC_Consolidated_Story.docx.
   A clip vo/<clip id>.mp3 plays if it exists; otherwise the
   browser voice reads the line.
   ========================================================== */
(function () {
  'use strict';
  var NARRATION = window.NARRATION = {
    open1: "Hey Word Ninjas! Welcome back to Ulipsu’s realm of Language and Communication! You’ve unlocked the secret of words, and now it’s time for the final challenge.",
    open2: "I’m Riya, editor of the school magazine. The new issue is due, but its articles, letters and stories are unfinished. I need a Junior Editor to prepare it. Will you help?",
    open3: "We have three places to visit, with six tasks at each stop: eighteen in all. Listen to each task. When the bar is full, it’s your turn. Ready? Let’s go!",
    ch1: "Our first stop is the Writer’s Workshop. Let’s prepare the diary, paragraph and language style pages. Complete the six tasks to collect our first mission token.",
    ch2: "Our next stop is the Correspondence Centre. Let’s organise the report and get the letters ready for their readers. Complete the six tasks to collect our next mission token.",
    ch3: "Our last stop is the Publishing Studio. Let’s finish the formal letters, polish the stories and release the issue. Complete the six tasks to collect our final mission token.",
    m1: "Great, this stop is complete! Here is your Workshop Quill token. Let’s move to the Correspondence Centre.",
    m2: "Great, this stop is complete! Here is your Sealed Letter token. Let’s move to the Publishing Studio.",
    m3: "All three stops are complete! Here is your Press Star token. Our mission is ready. Let’s launch the magazine!",
    finale: "You’ve reached the final step in your Language and Communication journey. Every word you write, every thought you share and every story you tell has the power to make an impact. Keep using your words to inspire, connect and shine."
  };
  var SCREENS = {
    story: ['open1', 'open2', 'open3'],
    chapter1: ['ch1'], chapter2: ['ch2'], chapter3: ['ch3'],
    milestone1: ['m1'], milestone2: ['m2'], milestone3: ['m3'],
    finale: ['finale']
  };
  var App = window.App = window.App || {};
  App.NARRATION = {}; App.NARRATION_IDS = SCREENS;
  Object.keys(SCREENS).forEach(function (k) { App.NARRATION[k] = SCREENS[k].map(function (id) { return NARRATION[id]; }); });
})();
