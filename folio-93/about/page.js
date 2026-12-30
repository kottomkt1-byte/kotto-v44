import { mountDirectory, quiet, memory } from "../directory.js?v=scroll-1";
import { cursorInk } from "./relief.js";
import { makeDrawing } from "./drawing.js";

const $ = (selector) => document.querySelector(selector);
const menu = $("#navigation"),
  motion = $("#motion");
const pref = matchMedia("(prefers-reduced-motion: reduce)");
let reduce = quiet();
const openMenu = () => menu.showModal();
$("#menu").onclick = openMenu;
mountDirectory(menu, openMenu);

if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
let active;
const printing = cursorInk(() => reduce);
function setup() {
  document.documentElement.classList.toggle("quiet", reduce);
  document.documentElement.classList.toggle("paused", reduce);
  motion.setAttribute("aria-pressed", String(reduce));
  motion.setAttribute("aria-disabled", String(pref.matches));
  motion.textContent = pref.matches ? "기기 설정에 따라 동작 줄임" : reduce ? "움직임 켜기" : "움직임 줄이기";
  active?.revert();
  printing();
  if (reduce || !window.gsap || !window.ScrollTrigger) return;
  active = gsap.context(() => {
    gsap.fromTo(".shine", { x: 355 }, { x: 2110, ease: "sine.inOut", duration: 2.9, delay: 0.18 });
    gsap.fromTo(
      ".gleam",
      { x: -280 },
      {
        x: 1500,
        ease: "sine.inOut",
        duration: 2.55,
        scrollTrigger: { trigger: ".plate", start: "top 64%", once: true },
      },
    );
    gsap.fromTo(
      ".plate .print",
      { yPercent: -2.4 },
      {
        yPercent: 2.4,
        ease: "none",
        scrollTrigger: { trigger: ".plate", start: "top bottom", end: "bottom top", scrub: 0.42 },
      },
    );
  });
}
pref.addEventListener("change", () => {
  reduce = quiet();
  setup();
});
addEventListener("pageshow", e => {
  if (e.persisted && reduce !== quiet()) {
    reduce = quiet();
    setup();
  }
});
motion.onclick = () => {
  if (pref.matches) return;
  reduce = !reduce;
  memory("pause", reduce ? "1" : "0");
  setup();
};
setup();
makeDrawing(() => reduce);
document.fonts.ready.then(() => window.ScrollTrigger?.refresh());
(() => {
  const inquiry = document.getElementById("inquiry");
  const title = document.getElementById("inquirytitle");
  const instructions = document.getElementById("instructions");
  const email = document.getElementById("email");
  const mailto = email.href;
  const contacts = {
    company: {
      title: "기업 광고 문의",
      note: "어떤 제품을 누구에게 알리고 싶으신가요? 브랜드명과 제품, 희망하시는 일정을 알려 주세요.",
      fields: ["기업 또는 브랜드명", "제품명", "제품을 알리고 싶은 대상", "원하는 일정과 문의 내용"],
    },
    store: {
      title: "안경원 광고 문의",
      note: "안경원 이름과 지역, 마케팅에 관한 고민을 들려주세요. 운영 중인 블로그나 플레이스 주소가 있다면 함께 보내주세요.",
      fields: ["안경원명", "지역", "운영 중인 채널 주소", "상담하고 싶은 내용"],
    },
  };

  // Keep the regular contact page as a fallback for new tabs and older browsers.
  document.querySelectorAll("[data-inquiry]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !inquiry.showModal) return;
      event.preventDefault();
      const contact = contacts[link.dataset.inquiry];
      title.textContent = contact.title;
      instructions.textContent = contact.note;
      const subject = encodeURIComponent("[고또마케팅] " + contact.title);
      const body = encodeURIComponent(contact.fields.map((field) => field + "  ").join("\r\n\r\n"));
      email.href = mailto + "?subject=" + subject + "&body=" + body;
      inquiry.showModal();
    });
  });

  inquiry.querySelector(".close").addEventListener("click", () => inquiry.close());
  inquiry.addEventListener("click", (event) => {
    if (event.target !== inquiry) return;
    const area = inquiry.getBoundingClientRect();
    if (
      event.clientX < area.left ||
      event.clientX > area.right ||
      event.clientY < area.top ||
      event.clientY > area.bottom
    )
      inquiry.close();
  });
})();
