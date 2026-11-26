gsap.registerPlugin(ScrollTrigger);

const isMobile =
  /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
  window.innerWidth < 768;
const SCROLLER = isMobile ? window : "#main";

if (isMobile) document.documentElement.classList.add("is-mobile");

ScrollTrigger.config({ ignoreMobileResize: true });

function loco() {
  if (isMobile) return;

  const main = document.querySelector("#main");
  const locoScroll = new LocomotiveScroll({
    el: main,
    smooth: true,
    multiplier: 1,
    class: "is-reveal",
  });

  locoScroll.on("scroll", ScrollTrigger.update);

  ScrollTrigger.scrollerProxy(main, {
    scrollTop(value) {
      return arguments.length
        ? locoScroll.scrollTo(value, 0, 0)
        : locoScroll.scroll.instance.scroll.y;
    },
    getBoundingClientRect() {
      return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
    },
    pinType: main.style.transform ? "transform" : "fixed",
  });

  ScrollTrigger.addEventListener("refresh", () => locoScroll.update());
}

loco();

function splitText(selector) {
  const h1 = document.querySelector(selector);
  if (!h1) return;

  h1.innerHTML = h1.textContent
    .split("")
    .map((c) => `<span>${c}</span>`)
    .join("");

  gsap.to(`${selector} > span`, {
    scrollTrigger: {
      trigger: h1,
      start: "top bottom",
      end: "bottom top",
      scroller: SCROLLER,
      scrub: 0.5,
    },
    stagger: 0.2,
    color: "#fff",
  });
}

function imageSequence(canvasSelector, triggerSelector, frames) {
  const canvas = document.querySelector(canvasSelector);
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const images = [];
  const seq = { frame: 0 };
  let cssW = 0;
  let cssH = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cssW = window.innerWidth;
    cssH = window.innerHeight;
    canvas.width = cssW * dpr;
    canvas.height = cssH * dpr;
    canvas.style.width = cssW + "px";
    canvas.style.height = cssH + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function render() {
    const img = images[seq.frame];
    if (!img || !img.complete || !img.naturalWidth) return;

    const ratio = Math.max(cssW / img.naturalWidth, cssH / img.naturalHeight);
    const w = img.naturalWidth * ratio;
    const h = img.naturalHeight * ratio;

    ctx.clearRect(0, 0, cssW, cssH);
    ctx.drawImage(img, (cssW - w) / 2, (cssH - h) / 2, w, h);
  }

  resizeCanvas();

  let lastWidth = window.innerWidth;
  let resizeTimeout;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
      if (isMobile && window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      resizeCanvas();
      render();
    }, 100);
  });

  frames.forEach((src, i) => {
    const img = new Image();
    img.onload = () => {
      if (i === seq.frame) render();
    };
    img.src = src;
    images.push(img);
  });

  gsap.to(seq, {
    frame: frames.length - 1,
    snap: "frame",
    ease: "none",
    onUpdate: render,
    scrollTrigger: {
      trigger: triggerSelector,
      start: "top top",
      end: "250% top",
      scrub: isMobile ? 1 : 0.5,
      pin: true,
      anticipatePin: 1,
      scroller: SCROLLER,
    },
  });
}

const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => from + i);

const framesPage3 = [
  "foto1.png.jpg",
  ...range(2, 40).filter((n) => n !== 36).map((n) => `foto${n}.jpg`),
];
const framesPage5 = range(41, 72).map((n) => `foto${n}.jpg`);

splitText("#page2 > .page2-content > h1");
imageSequence("#page3 > canvas", "#page3", framesPage3);
splitText("#page4 > .page4-content > h1");
imageSequence("#page5 > canvas", "#page5", framesPage5);
splitText("#page6 > .page6-content > h1");

ScrollTrigger.refresh();
window.addEventListener("load", () => ScrollTrigger.refresh());
