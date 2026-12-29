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

  // The two destinations share a row on larger screens.
  let timer;
  document.querySelectorAll(".shortcuts a").forEach((link) => {
    link.addEventListener("click", () => {
      clearTimeout(timer);
      document.querySelector(".audiences .chosen")?.classList.remove("chosen");
      const active = document.querySelector(link.hash);
      active.classList.add("chosen");
      timer = setTimeout(() => active.classList.remove("chosen"), 2600);
    });
  });

  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("seen");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  document.documentElement.classList.add("js");
})();
