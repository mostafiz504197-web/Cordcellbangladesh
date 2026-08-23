(function(){
  "use strict";

  /* ---------- Language toggle ---------- */
  var root = document.documentElement;
  var stored = null;
  try { stored = localStorage.getItem("cordcell-lang"); } catch(e){}
  var lang = stored || root.getAttribute("data-lang") || "en";
  root.setAttribute("data-lang", lang);

  function setLang(l){
    lang = l;
    root.setAttribute("data-lang", l);
    try { localStorage.setItem("cordcell-lang", l); } catch(e){}
    document.querySelectorAll(".lang-switch button").forEach(function(btn){
      btn.classList.toggle("active", btn.getAttribute("data-set-lang") === l);
    });
    document.querySelectorAll("[data-en-title]").forEach(function(el){
      var key = l === "bn" ? "dataBnTitle" : "dataEnTitle";
      if (el.dataset[key]) el.setAttribute("title", el.dataset[key]);
    });
  }

  document.addEventListener("DOMContentLoaded", function(){
    setLang(lang);
    document.querySelectorAll(".lang-switch button").forEach(function(btn){
      btn.addEventListener("click", function(){ setLang(btn.getAttribute("data-set-lang")); });
    });

    /* ---------- Mobile nav toggle ---------- */
    var toggle = document.querySelector(".nav-toggle");
    var links = document.querySelector(".nav-links");
    if (toggle && links){
      toggle.addEventListener("click", function(){
        links.classList.toggle("open");
      });
      links.querySelectorAll("a").forEach(function(a){
        a.addEventListener("click", function(){ links.classList.remove("open"); });
      });
    }

    /* ---------- Active nav link ---------- */
    var path = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-links a[href]").forEach(function(a){
      var href = a.getAttribute("href");
      if (href === path || (path === "" && href === "index.html")){
        a.classList.add("active");
      }
    });

    /* ---------- Scroll reveal ---------- */
    var revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window && revealEls.length){
      var io = new IntersectionObserver(function(entries){
        entries.forEach(function(entry){
          if (entry.isIntersecting){
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -60px 0px" });
      revealEls.forEach(function(el){ io.observe(el); });
    } else {
      revealEls.forEach(function(el){ el.classList.add("in"); });
    }

    /* ---------- Header shadow on scroll ---------- */
    var header = document.querySelector(".site-header");
    if (header){
      window.addEventListener("scroll", function(){
        header.style.boxShadow = window.scrollY > 8 ? "0 4px 20px rgba(11,42,91,.08)" : "none";
      });
    }

    /* ---------- Contact form (static demo submit) ---------- */
    var form = document.getElementById("contact-form");
    if (form){
      form.addEventListener("submit", function(e){
        e.preventDefault();
        var status = document.getElementById("form-status");
        var name = form.querySelector("[name=name]").value.trim();
        var subject = encodeURIComponent("Website enquiry from " + (name || "a visitor"));
        var body = [];
        Array.prototype.forEach.call(form.elements, function(el){
          if (el.name) body.push(el.name + ": " + el.value);
        });
        var mailto = "mailto:cordcellbangladeshltd@gmail.com?subject=" + subject + "&body=" + encodeURIComponent(body.join("\n"));
        window.location.href = mailto;
        if (status){
          status.style.display = "block";
        }
      });
    }

    /* ---------- Footer year ---------- */
    var yearEls = document.querySelectorAll(".current-year");
    yearEls.forEach(function(el){ el.textContent = new Date().getFullYear(); });
  });
})();
