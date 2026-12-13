/* ============================================================
   Careerty promotion film — timeline renderer.
   Every value is computed from the film time, so the same frame
   always looks the same. No wall-clock animations are used.
   ============================================================ */

(function () {
  "use strict";

  var easeOut = function (t) {
    return 1 - Math.pow(1 - t, 3);
  };

  var clamp = function (value, min, max) {
    return Math.min(max, Math.max(min, value));
  };

  var DEFAULT_TIMELINE = {
    width: 1920,
    height: 1080,
    total: 42,
    scenes: [
      { id: "intro", start: 0, dur: 4.8 },
      { id: "problem", start: 4.8, dur: 5.8 },
      { id: "builder", start: 10.6, dur: 7.4 },
      { id: "toolkit", start: 18, dur: 6.6 },
      { id: "reach", start: 24.6, dur: 6.4 },
      { id: "proof", start: 31, dur: 5.6 },
      { id: "cta", start: 36.6, dur: 5.4 }
    ]
  };

  var config = null;
  var scenes = [];
  var hudFill = null;
  var hudBrand = null;
  var loopHandle = null;
  var docEl = null;
  var docTheme = "";

  function animateItem(el, local) {
    var anim = el.dataset.anim || "up";
    var inAt = Number(el.dataset.in || 0.2);
    var dur = Number(el.dataset.dur || 0.8);
    var progress = easeOut(clamp((local - inAt) / dur, 0, 1));

    if (anim === "grow") {
      el.style.opacity = "1";
      el.style.transform = "scaleX(" + progress.toFixed(4) + ")";
      return;
    }

    if (anim === "ring") {
      el.style.opacity = "1";
      el.style.setProperty("--p", (92 * progress).toFixed(2));
      return;
    }

    if (anim === "count") {
      el.style.opacity = "1";
      var target = Number(el.dataset.value || 0);
      el.textContent = Math.round(target * progress) + (el.dataset.suffix || "");
      return;
    }

    el.style.opacity = progress.toFixed(3);

    var leaving = 0;
    if (el.dataset.out) {
      leaving = easeOut(clamp((local - Number(el.dataset.out)) / 0.45, 0, 1));
      el.style.opacity = (progress * (1 - leaving)).toFixed(3);
    }

    switch (anim) {
      case "fade":
        el.style.transform = "none";
        break;
      case "scale":
        el.style.transform = "scale(" + (0.93 + 0.07 * progress).toFixed(4) + ")";
        break;
      case "left":
        el.style.transform = "translateX(" + ((1 - progress) * -80).toFixed(2) + "px)";
        break;
      case "right":
        el.style.transform = "translateX(" + ((1 - progress) * 80).toFixed(2) + "px)";
        break;
      case "clip":
        el.style.transform = "translateY(" + ((1 - progress) * 22).toFixed(2) + "px)";
        el.style.clipPath = "inset(0 " + ((1 - progress) * 100).toFixed(2) + "% 0 0)";
        break;
      case "stamp":
        el.style.transform = "rotate(-12deg) scale(" + (1.6 - 0.6 * progress).toFixed(3) + ")";
        break;
      default:
        el.style.transform = "translateY(" + ((1 - progress) * 48).toFixed(2) + "px)";
    }
  }

  function setDocTheme(local) {
    if (!docEl) return;
    var themes = ["pro", "exec", "creative", "min"];
    var index = clamp(Math.floor((local - 1) / 1.25), 0, themes.length - 1);
    var next = themes[index];
    if (next !== docTheme) {
      docTheme = next;
      docEl.dataset.theme = next;
    }
  }

  function render(t) {
    if (!config) return;

    var time = clamp(t, 0, config.total);
    var stage = document.querySelector(".stage");
    if (stage) stage.style.setProperty("--t", time.toFixed(3));

    if (hudFill) {
      hudFill.style.transform = "scaleX(" + clamp(time / config.total, 0, 1).toFixed(4) + ")";
    }

    if (hudBrand) {
      var last = config.scenes[config.scenes.length - 1];
      var visible = time > config.scenes[0].dur - 0.3 && time < last.start - 0.2;
      hudBrand.style.opacity = visible ? "1" : "0";
    }

    for (var i = 0; i < scenes.length; i++) {
      var el = scenes[i];
      var start = Number(el.dataset.start);
      var dur = Number(el.dataset.dur);
      var local = time - start;
      var live = local >= -0.01 && local <= dur + 0.01;

      el.style.display = live ? "grid" : "none";
      if (!live) continue;

      var localClamped = clamp(local, 0, dur);
      el.style.setProperty("--lt", localClamped.toFixed(3));
      el.style.opacity = Math.min(
        clamp(local / 0.55, 0, 1),
        clamp((dur - local) / 0.6, 0, 1)
      ).toFixed(3);
      el.style.transform = "scale(" + (1.004 + 0.016 * clamp(local / dur, 0, 1)).toFixed(4) + ")";

      var items = el.querySelectorAll("[data-anim]");
      for (var j = 0; j < items.length; j++) {
        animateItem(items[j], localClamped);
      }

      if (el.dataset.scene === "builder") setDocTheme(localClamped);
    }

    // the "call" tile bars breathe without a clock of their own
    var bars = document.querySelectorAll(".call__dots i");
    for (var k = 0; k < bars.length; k++) {
      var wave = 0.45 + 0.55 * Math.abs(Math.sin(time * 2.2 + k * 0.9));
      bars[k].style.transform = "scaleY(" + wave.toFixed(3) + ")";
    }
  }

  function setup(timeline) {
    config = timeline && timeline.scenes ? timeline : DEFAULT_TIMELINE;
    scenes = Array.prototype.slice.call(document.querySelectorAll(".scene"));

    var byId = {};
    config.scenes.forEach(function (scene) {
      byId[scene.id] = scene;
    });

    scenes.forEach(function (el) {
      var scene = byId[el.dataset.scene];
      if (!scene) return;
      el.dataset.start = scene.start;
      el.dataset.dur = scene.dur;
    });

    hudFill = document.getElementById("hudFill");
    hudBrand = document.getElementById("hudBrand");
    docEl = document.getElementById("filmDoc");
    docTheme = "";

    render(0);
  }

  function fit() {
    var stage = document.querySelector(".stage");
    if (!stage) return;
    var scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.transform = "scale(" + scale + ")";
  }

  window.setupFilm = function (timeline) {
    if (loopHandle) {
      cancelAnimationFrame(loopHandle);
      loopHandle = null;
    }
    setup(timeline);
  };

  window.setFilmTime = function (t) {
    render(t);
  };

  // Opened directly (not captured): play the film as a preview loop.
  window.addEventListener("load", function () {
    fit();
    window.addEventListener("resize", fit);

    if ("fonts" in document && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(fit);
    }

    setTimeout(function () {
      if (config) return;
      setup(DEFAULT_TIMELINE);
      var started = performance.now();
      var step = function (now) {
        var seconds = ((now - started) / 1000) % DEFAULT_TIMELINE.total;
        render(seconds);
        loopHandle = requestAnimationFrame(step);
      };
      loopHandle = requestAnimationFrame(step);
    }, 300);
  });
})();
