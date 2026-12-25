"use strict";

// 1. Navigation und mobiles Menü
const seiten = [...document.querySelectorAll(".seite")];
const startseite = document.getElementById("home");
const menueKnopf = document.querySelector(".menue-knopf");
const kopfzeile = document.querySelector(".kopfzeile");
const seitenLinks = document.querySelectorAll('a[href^="#"]');
const praxisName = document.title;

function menueAnzeigen(offen) {
  menueKnopf.setAttribute("aria-expanded", String(offen));
  menueKnopf.setAttribute("aria-label", offen ? "Menü schließen" : "Menü öffnen");
}

menueKnopf.addEventListener("click", () => {
  menueAnzeigen(menueKnopf.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menueKnopf.getAttribute("aria-expanded") === "true") {
    menueAnzeigen(false);
    menueKnopf.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!kopfzeile.contains(event.target)) menueAnzeigen(false);
});

window.matchMedia("(min-width: 48rem)").addEventListener("change", () => menueAnzeigen(false));

// 2. Bilder und Überschriften auf der Startseite
// Bilder, Themen und Texte stehen in index.html im Abschnitt „Startseite“.
const slider = document.querySelector(".slider");
const bilder = [...slider.querySelectorAll(".bilder img")];
const punkte = slider.querySelectorAll(".punkte button");
const thema = slider.querySelector(".slider-text p");
const ueberschrift = slider.querySelector("h1");
const pauseKnopf = slider.querySelector(".pause");
const wenigerBewegung = window.matchMedia("(prefers-reduced-motion: reduce)");
const wechselZeit = 4500; // Millisekunden
let aktuellesBild = bilder.findIndex((bild) => bild.classList.contains("aktiv"));
let pausiert = wenigerBewegung.matches;
let timer;

function bildAnzeigen(index) {
  // Nach dem letzten Bild kommt wieder das erste und umgekehrt.
  aktuellesBild = (index + bilder.length) % bilder.length;

  bilder.forEach((bild, i) => {
    const aktiv = i === aktuellesBild;
    bild.classList.toggle("aktiv", aktiv);
    bild.setAttribute("aria-hidden", String(!aktiv));
    if (aktiv) {
      punkte[i].setAttribute("aria-current", "true");
    } else {
      punkte[i].removeAttribute("aria-current");
    }
  });

  thema.textContent = bilder[aktuellesBild].dataset.thema;
  ueberschrift.textContent = bilder[aktuellesBild].dataset.text;
  timerAktualisieren();
}

function timerAktualisieren() {
  window.clearTimeout(timer);
  pauseKnopf.textContent = pausiert ? "Bildwechsel starten" : "Bildwechsel anhalten";
  if (pausiert || document.hidden || startseite.hidden) return;
  timer = window.setTimeout(() => bildAnzeigen(aktuellesBild + 1), wechselZeit);
}

slider.querySelector(".zurueck").addEventListener("click", () => bildAnzeigen(aktuellesBild - 1));
slider.querySelector(".weiter").addEventListener("click", () => bildAnzeigen(aktuellesBild + 1));
punkte.forEach((punkt, i) => punkt.addEventListener("click", () => bildAnzeigen(i)));

pauseKnopf.addEventListener("click", () => {
  pausiert = !pausiert;
  timerAktualisieren();
});

wenigerBewegung.addEventListener("change", () => {
  pausiert = wenigerBewegung.matches;
  timerAktualisieren();
});

document.addEventListener("visibilitychange", timerAktualisieren);

// Auf dem Smartphone nach links oder rechts wischen.
let startX;
let startY;

slider.addEventListener("touchstart", (event) => {
  startX = event.touches[0].clientX;
  startY = event.touches[0].clientY;
}, { passive: true });

slider.addEventListener("touchend", (event) => {
  const wegX = event.changedTouches[0].clientX - startX;
  const wegY = event.changedTouches[0].clientY - startY;
  if (Math.abs(wegX) > 45 && Math.abs(wegX) > Math.abs(wegY)) {
    bildAnzeigen(aktuellesBild + (wegX < 0 ? 1 : -1));
  }
}, { passive: true });

// 3. Seitenwechsel über die Adresse, z. B. index.html#team.
// Das funktioniert auch beim Öffnen der Datei direkt im Browser.
function seiteAnzeigen(fokusSetzen = true) {
  const ziel = window.location.hash.slice(1);
  const aktuelleSeite = seiten.find((seite) => seite.id === ziel) || startseite;

  menueAnzeigen(false);
  seiten.forEach((seite) => {
    seite.hidden = seite !== aktuelleSeite;
  });

  document.querySelectorAll("nav a").forEach((link) => {
    if (link.hash === "#" + aktuelleSeite.id) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  document.title = aktuelleSeite === startseite
    ? praxisName
    : aktuelleSeite.dataset.titel + " | " + praxisName;

  timerAktualisieren();
  if (fokusSetzen) {
    aktuelleSeite.tabIndex = -1;
    aktuelleSeite.focus({ preventScroll: true });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
}

seitenLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    // Beim Anklicken derselben Seite gibt es kein hashchange-Ereignis.
    if (link.hash === window.location.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      seiteAnzeigen();
    }
  });
});

window.addEventListener("hashchange", () => seiteAnzeigen());
seiteAnzeigen(false);
document.documentElement.classList.add("js");
