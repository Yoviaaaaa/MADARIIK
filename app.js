const scrollTargets = document.querySelectorAll("[data-scroll]");
const viewTargets = document.querySelectorAll("[data-view]");
const navLinks = document.querySelectorAll(".nav-link");
const dashboardLinks = document.querySelectorAll(".dashboard-link");
const viewSections = document.querySelectorAll(".view-section");
const scrollPage = document.querySelector(".scroll-page");
const dashboard = document.querySelector(".mobile-dashboard");
const dashboardToggle = document.querySelector(".dashboard-toggle");
const dashboardClose = document.querySelector(".dashboard-close");
const dashboardOverlay = document.querySelector(".dashboard-overlay");
const backToTop = document.querySelector(".back-to-top");
const themeToggle = document.querySelector(".theme-toggle");
const themeStorageKey = "maktaba-color-mode";

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle?.setAttribute(
    "aria-label",
    isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن",
  );
  themeToggle?.setAttribute(
    "title",
    isDark ? "التبديل إلى الوضع الفاتح" : "التبديل إلى الوضع الداكن",
  );
  const icon = themeToggle?.querySelector("i");
  if (icon) icon.className = `fas fa-${isDark ? "sun" : "moon"}`;
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem(themeStorageKey);
} catch {
  // The page can still switch themes when storage is unavailable.
}

const systemPrefersDark = window.matchMedia?.(
  "(prefers-color-scheme: dark)",
).matches;
applyTheme(savedTheme || (systemPrefersDark ? "dark" : "light"));

themeToggle?.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
  try {
    localStorage.setItem(themeStorageKey, nextTheme);
  } catch {
    // Keep the selected mode for this page session if storage is unavailable.
  }
});

function setActiveNavigation(sectionId) {
  navLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.dataset.scroll === sectionId || link.dataset.view === sectionId,
    );
  });

  dashboardLinks.forEach((link) => {
    link.classList.toggle(
      "active",
      link.dataset.scroll === sectionId || link.dataset.view === sectionId,
    );
  });
}

function closeDashboard() {
  dashboard?.classList.remove("open");
  dashboardOverlay?.classList.remove("open");
  dashboardToggle?.classList.remove("open");
  dashboardToggle?.setAttribute("aria-expanded", "false");
  if (dashboard) {
    dashboard.style.setProperty("display", "none", "important");
    dashboard.style.setProperty("transform", "translateX(105%)", "important");
    dashboard.style.setProperty("visibility", "hidden", "important");
  }
  if (dashboardOverlay) {
    dashboardOverlay.style.setProperty("display", "none", "important");
    dashboardOverlay.style.setProperty("opacity", "0", "important");
    dashboardOverlay.style.setProperty("visibility", "hidden", "important");
  }
}

function openDashboard() {
  dashboard?.classList.add("open");
  dashboardOverlay?.classList.add("open");
  dashboardToggle?.classList.add("open");
  dashboardToggle?.setAttribute("aria-expanded", "true");
  if (dashboard) {
    dashboard.style.setProperty("display", "flex", "important");
    dashboard.style.setProperty("transform", "translateX(0)", "important");
    dashboard.style.setProperty("visibility", "visible", "important");
  }
  if (dashboardOverlay) {
    dashboardOverlay.style.setProperty("display", "block", "important");
    dashboardOverlay.style.setProperty("opacity", "1", "important");
    dashboardOverlay.style.setProperty("visibility", "visible", "important");
  }
}

function showView(viewId) {
  document.body.classList.add("view-mode");
  viewSections.forEach((section) => {
    const isActive = section.id === viewId;
    section.classList.toggle("active", isActive);
    section.setAttribute("aria-hidden", String(!isActive));
  });
  setActiveNavigation(viewId);
  closeDashboard();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function showScrollSection(sectionId) {
  document.body.classList.remove("view-mode");
  viewSections.forEach((section) => {
    section.classList.remove("active");
    section.setAttribute("aria-hidden", "true");
  });
  setActiveNavigation(sectionId);
  closeDashboard();

  requestAnimationFrame(() => {
    const section = document.getElementById(sectionId);
    if (section) {
      const headerHeight =
        document.querySelector(".site-header")?.getBoundingClientRect()
          .height || 0;
      const targetTop = sectionId === "welcome" ? 0 : section.offsetTop;
      window.scrollTo({
        top: targetTop,
        behavior: "smooth",
      });
    }
  });
}

scrollTargets.forEach((target) => {
  target.addEventListener("click", () =>
    showScrollSection(target.dataset.scroll),
  );
});

viewTargets.forEach((target) => {
  target.addEventListener("click", () => showView(target.dataset.view));
});

dashboardToggle?.addEventListener("click", () => {
  dashboard.classList.contains("open") ? closeDashboard() : openDashboard();
});

dashboardClose?.addEventListener("click", closeDashboard);
dashboardOverlay?.addEventListener("click", closeDashboard);

backToTop?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

window.addEventListener(
  "scroll",
  () => {
    if (!document.body.classList.contains("view-mode")) {
      backToTop?.classList.toggle("visible", window.scrollY > 350);
    }
  },
  { passive: true },
);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeDashboard();
});

const scrollSections = scrollPage.querySelectorAll(".section");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (document.body.classList.contains("view-mode")) return;

      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (visible) {
        setActiveNavigation(visible.target.id);
      }
    },
    { rootMargin: "-20% 0px -55% 0px", threshold: [0.1, 0.25, 0.5] },
  );

  scrollSections.forEach((section) => observer.observe(section));
}

window.addEventListener("resize", () => {
  if (window.innerWidth > 1024) closeDashboard();
});

// Replace the placeholder media URLs and project details when they are ready.
const galleryItems = [
  {
    type: "image",
    url: "Assets/Work/1.jpeg",
    title: "ركن شارك بفكرك",
    description:
      "مساحة تفاعلية تعرض إبداعات الطلاب وأفكارهم، وتشجعهم على المشاركة والتعبير عن آرائهم.",
  },
  {
    type: "image",
    url: "Assets/Work/14.jpeg",
    title: "المجسم التفاعلي للمكتبة",
    description:
      "نفذنا مجسمًا لمكتبة حديثة تضم: الكتب, المجلات, الروايات, أرفف المكتبة. فكرته توضيح شكل المكتبة وإمكانياتها بطريقة بصرية ملموسة.",
  },
  {
    type: "image",
    url: "Assets/Work/8.jpeg",
    title: "المطويات واللافتات",
    description:
      "اشتغلنا على مواد تعريفية وتوعوية، منها: مطوية عن المكتبة وخدماتها, مطويات عن القراءة, مطويات عن أختام التعلم, لافتات وملصقات للدعاية للأنشطة.",
  },
  {
    type: "image",
    url: "Assets/Work/5.jpeg",
    title: "ملف الإنجازات",
    description:
      "جهزنا ملفًا ورقيًا يوثق رحلة الفريق، ويضم من نحن, الرؤية والرسالة والأهداف, توزيع المسؤوليات, صور الأنشطة والتنفيذ, المطويات واللافتات, المجسم, المبادرات والمشروعات, التفاعل والنتائج التحديات التي واجهتنا وكيف تعاملنا معها",
  },
  {
    type: "image",
    url: "Assets/Work/2.jpeg ",
    title: "بعض الأعمال و الأنشطة الأخرى",

  },
  {
    type: "image",
    url: "Assets/Work/3.jpeg ",
    title: "بعض الأعمال و الأنشطة الأخرى",

  },
  {
    type: "image",
    url: "Assets/Work/6.jpeg ",
    title: "بعض الأعمال و الأنشطة الأخرى",

  },
  {
    type: "image",
    url: "Assets/Work/7.jpeg ",
    title: "بعض الأعمال و الأنشطة الأخرى",

  },
  {
    type: "image",
    url: "Assets/Work/9.jpeg ",
    title: "بعض الأعمال و الأنشطة الأخرى",

  },
  {
    type: "image",
    url: "Assets/Work/10.jpeg ",
    title: "بعض الأعمال و الأنشطة الأخرى",

  },
];

let galleryIndex = 0;

function renderGallery() {
  const track = document.querySelector(".gallery-track");
  if (!track) return;

  track.replaceChildren();

  galleryItems.forEach((item, index) => {
    const slide = document.createElement("article");
    slide.className = "gallery-slide";
    slide.setAttribute("role", "group");
    slide.setAttribute("aria-roledescription", "شريحة");
    slide.setAttribute("aria-label", `${index + 1} من ${galleryItems.length}`);
    slide.setAttribute("aria-hidden", String(index !== galleryIndex));

    const media = document.createElement("div");
    media.className = "gallery-media";

    if (!item.url || item.url.startsWith("GALLERY_")) {
      const placeholder = document.createElement("div");
      placeholder.className = "gallery-placeholder";
      const icon = document.createElement("i");
      icon.className = `fas fa-${item.type === "video" ? "video" : "image"}`;
      icon.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = item.title;
      const hint = document.createElement("small");
      hint.textContent = `أضف رابط ${item.type === "video" ? "الفيديو" : "الصورة"} عند جاهزيته`;
      placeholder.append(icon, label, hint);
      media.append(placeholder);
     } else if (item.type === "video") {
  const iframe = document.createElement("iframe");
  const fileId = item.url.match(/\/d\/([^/]+)/)?.[1];

  iframe.src = `https://drive.google.com/file/d/${fileId}/preview`;
  iframe.allow = "autoplay; fullscreen";
  iframe.allowFullscreen = true;
  iframe.setAttribute("title", item.title);
  media.append(iframe);
}else {
      const image = document.createElement("img");
      image.src = item.url;
      image.alt = item.title;
      media.append(image);
    }

    const details = document.createElement("div");
    details.className = "gallery-details";
    const title = document.createElement("h3");
    title.className = "gallery-title";
    title.textContent = item.title;
    const description = document.createElement("p");
    description.className = "gallery-description";
    description.textContent = item.description;
    details.append(title, description);
    slide.append(media, details);
    track.append(slide);
  });

  updateGallery();
}

function updateGallery() {
  const track = document.querySelector(".gallery-track");
  if (!track) return;
  track.style.setProperty("--gallery-index", galleryIndex);
  track.querySelectorAll(".gallery-slide").forEach((slide, index) => {
    const isActive = index === galleryIndex;
    slide.setAttribute("aria-hidden", String(!isActive));
    slide.inert = !isActive;
    slide.querySelectorAll("video").forEach((video) => {
      if (!isActive) video.pause();
    });
  });
}

function moveGallery(direction) {
  if (!galleryItems.length) return;
  galleryIndex =
    (galleryIndex + direction + galleryItems.length) % galleryItems.length;
  updateGallery();
}

document
  .querySelector(".gallery-prev")
  ?.addEventListener("click", () => moveGallery(-1));
document
  .querySelector(".gallery-next")
  ?.addEventListener("click", () => moveGallery(1));
renderGallery();

const galleryViewport = document.querySelector(".gallery-viewport");
let galleryStartX = 0;
let galleryStartY = 0;
let galleryTracking = false;
galleryViewport?.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "mouse") return;
  galleryStartX = event.clientX;
  galleryStartY = event.clientY;
  galleryTracking = true;
});
galleryViewport?.addEventListener("pointerup", (event) => {
  if (!galleryTracking) return;
  galleryTracking = false;
  const dx = event.clientX - galleryStartX;
  const dy = event.clientY - galleryStartY;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
    moveGallery(dx < 0 ? 1 : -1);
  }
});
galleryViewport?.addEventListener("pointercancel", () => {
  galleryTracking = false;
});

// Services carousel: one-step sliding track, RTL-aware.
// Track item 0 sits at the right edge. Moving to a higher index slides the
// track to the right (the next card enters from the left); a lower index slides
// it to the left (the previous card enters from the right).
(() => {
  const carousel = document.querySelector(".services-carousel");
  if (!carousel) return;

  const viewport = carousel.querySelector(".services-viewport");
  const track = carousel.querySelector(".services-track");
  const prevButton = carousel.querySelector(".services-prev");
  const nextButton = carousel.querySelector(".services-next");
  if (!viewport || !track || !prevButton || !nextButton) return;

  const SLIDE_MS = 450;
  let index = 0;
  let locked = false;
  let unlockTimer = 0;

  const visibleCount = () =>
    Number.parseInt(
      getComputedStyle(carousel).getPropertyValue("--services-visible"),
      10,
    ) || 3;
  const maxIndex = () => Math.max(0, track.children.length - visibleCount());

  function render() {
    track.style.setProperty("--services-index", String(index));
    prevButton.disabled = index <= 0;
    nextButton.disabled = index >= maxIndex();
  }

  function unlock() {
    locked = false;
    clearTimeout(unlockTimer);
  }

  // direction: +1 = next card (enters from the left), -1 = previous (enters from the right)
  function go(direction) {
    if (locked) return;
    const target = Math.min(Math.max(index + direction, 0), maxIndex());
    if (target === index) return;
    index = target;
    locked = true;
    render();
    unlockTimer = setTimeout(unlock, SLIDE_MS + 80);
  }

  track.addEventListener("transitionend", (event) => {
    if (event.target === track && event.propertyName === "transform") unlock();
  });

  prevButton.addEventListener("click", () => go(-1));
  nextButton.addEventListener("click", () => go(1));

  // Touch / pen swipe. Dragging the content left reveals the card on the right
  // (previous in RTL); dragging right reveals the card on the left (next).
  let startX = 0;
  let startY = 0;
  let tracking = false;
  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    startX = event.clientX;
    startY = event.clientY;
    tracking = true;
  });
  viewport.addEventListener("pointerup", (event) => {
    if (!tracking) return;
    tracking = false;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      go(dx < 0 ? -1 : 1);
    }
  });
  viewport.addEventListener("pointercancel", () => {
    tracking = false;
  });

  // Breakpoint changes (3 / 2 / 1 visible): clamp the index, no animation.
  let resizeFrame = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(() => {
      index = Math.min(index, maxIndex());
      track.style.transition = "none";
      render();
      void track.offsetWidth;
      track.style.transition = "";
      unlock();
    });
  });

  render();
})();

const worksTouchTrack = document.querySelector(".gallery-track");
if (worksTouchTrack) {
  let worksStartX = 0;
  let worksStartY = 0;
  worksTouchTrack.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return;
    worksStartX = event.clientX;
    worksStartY = event.clientY;
  });
  worksTouchTrack.addEventListener("pointerup", (event) => {
    if (event.pointerType === "mouse") return;
    const dx = event.clientX - worksStartX;
    const dy = event.clientY - worksStartY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      moveGallery(dx < 0 ? 1 : -1);
    }
  });
}

const desktopNav = document.querySelector(".desktop-nav");
if (desktopNav && !desktopNav.querySelector('[data-scroll="newsletters"]')) {
  const servicesLink = document.createElement("button");
  servicesLink.className = "nav-link";
  servicesLink.type = "button";
  servicesLink.dataset.scroll = "newsletters";
  servicesLink.textContent = "الخدمات المكتبية";
  servicesLink.addEventListener("click", () =>
    showScrollSection("newsletters"),
  );
  desktopNav.insertBefore(
    servicesLink,
    desktopNav.querySelector('[data-scroll="news"]'),
  );
}
