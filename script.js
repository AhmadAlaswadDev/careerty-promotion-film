/* Careerty promotion page — small, dependency-free scripts. */
(function () {
  "use strict";

  var root = document.documentElement;

  /* theme -------------------------------------------------- */
  function readTheme() {
    try {
      return localStorage.getItem("careerty-theme");
    } catch (error) {
      return null;
    }
  }

  function saveTheme(value) {
    try {
      localStorage.setItem("careerty-theme", value);
    } catch (error) {
      /* storage can be unavailable in private mode */
    }
  }

  var toggle = document.getElementById("themeToggle");
  var prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (toggle) toggle.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  }

  setTheme(readTheme() || (prefersDark.matches ? "dark" : "light"));

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
      saveTheme(next);
    });
  }

  prefersDark.addEventListener("change", function (event) {
    if (!readTheme()) setTheme(event.matches ? "dark" : "light");
  });

  /* nav and reading progress -------------------------------- */
  var nav = document.getElementById("nav");
  var bar = document.getElementById("progressBar");

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;

    if (nav) nav.classList.toggle("nav--scrolled", y > 10);

    if (bar) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, y / max) : 0;
      bar.style.transform = "scaleX(" + ratio + ")";
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* mobile menu --------------------------------------------- */
  var burger = document.getElementById("burger");
  var links = document.getElementById("navLinks");

  function closeMenu() {
    if (!nav) return;
    nav.classList.remove("nav--open");
    if (burger) burger.setAttribute("aria-expanded", "false");
  }

  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("nav--open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  if (links) {
    links.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
  });

  /* reveal on scroll ---------------------------------------- */
  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );

    items.forEach(function (item) {
      observer.observe(item);
    });
  } else {
    items.forEach(function (item) {
      item.classList.add("is-in");
    });
  }

  /* stat counters ------------------------------------------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));

  function runCounter(el) {
    var target = Number(el.getAttribute("data-count"));
    var suffix = el.getAttribute("data-suffix") || "";
    var duration = 1400;
    var started = 0;

    function frame(now) {
      if (!started) started = now;
      var progress = Math.min(1, (now - started) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var counterObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              runCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );

      counters.forEach(function (counter) {
        counterObserver.observe(counter);
      });
    } else {
      counters.forEach(runCounter);
    }
  }

  /* signup form --------------------------------------------- */
  var form = document.getElementById("signupForm");
  var note = document.getElementById("formNote");

  if (form && note) {
    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var email = form.querySelector('input[type="email"]');
      var value = email && email.value ? email.value.trim() : "";
      var valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

      note.classList.toggle("cta__note--ok", valid);

      if (!valid) {
        note.textContent = "That email does not look right — check it and try again.";
        if (email) email.focus();
        return;
      }

      note.textContent = "You are on the list — check " + value + " for your invitation.";
      form.reset();
    });
  }

  /* year ---------------------------------------------------- */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
