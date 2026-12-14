const root = document.documentElement;
const pages = [...document.querySelectorAll(".page")];
const tabs = [...document.querySelectorAll(".tabs a")];
const projectToggles = [...document.querySelectorAll(".project-toggle")];
const topBar = document.querySelector(".site-header");
const menu = document.getElementById("menu");
const menuLabel = document.getElementById("menu-label");
const ambientCursor = document.querySelector(".ambient-cursor");
const siteTitle = document.title;
let wheelNavigationLocked = false;

let pointerX = 0;
let pointerY = 0;
let pointerFrame = 0;

addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (pointerFrame) return;
    pointerFrame = requestAnimationFrame(() => {
        ambientCursor.style.setProperty("--cursor-x", `${pointerX}px`);
        ambientCursor.style.setProperty("--cursor-y", `${pointerY}px`);
        ambientCursor.classList.add("is-visible");
        pointerFrame = 0;
    });
}, { passive: true });

function pageFor(hash) {
    const target = hash && document.getElementById(hash);
    return target ? target.closest(".page") : null;
}

function setMenu(open) {
    topBar.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
}

function showPage(page, { focus = false, animate = false } = {}) {
    if (!page) return;

    root.dataset.page = page.id;

    for (const tab of tabs) {
        if (tab.hash === `#${page.id}`) {
            tab.setAttribute("aria-current", "page");
            menuLabel.textContent = tab.textContent.trim();
        } else {
            tab.removeAttribute("aria-current");
        }
    }

    setMenu(false);

    const heading = page.querySelector("h1, h2");
    document.title = page === pages[0]
        ? siteTitle
        : `${heading.textContent.trim()} — SrShadowy`;

    const body = page.querySelector(".page-body");
    if (body) body.scrollTop = 0;

    // No celular, a troca de tela precisa começar do topo da nova seção.
    if (window.scrollY > 0) {
        const previous = root.style.scrollBehavior;
        root.style.scrollBehavior = "auto";
        scrollTo(0, 0);
        root.style.scrollBehavior = previous;
    }

    if (animate) {
        page.classList.remove("is-entering");
        void page.offsetWidth;
        page.classList.add("is-entering");
    }

    if (focus) heading.focus({ preventScroll: true });
}

function canScrollPage(page, direction) {
    if (window.innerWidth > 900) {
        const body = page.querySelector(".page-body");
        if (direction < 0) return body.scrollTop > 0;
        return body.scrollTop + body.clientHeight < body.scrollHeight - 1;
    }

    const bounds = page.getBoundingClientRect();
    const pageTop = bounds.top + window.scrollY;
    const pageBottom = bounds.bottom + window.scrollY;
    if (direction < 0) return window.scrollY > pageTop + 1;
    return window.scrollY + window.innerHeight < pageBottom - 1;
}

for (const toggle of projectToggles) {
    toggle.addEventListener("click", () => {
        const expanded = toggle.getAttribute("aria-expanded") !== "true";
        toggle.setAttribute("aria-expanded", String(expanded));
        toggle.closest(".project-card").classList.toggle("is-expanded", expanded);
    });
}

menu.addEventListener("click", () => {
    setMenu(!topBar.classList.contains("open"));
});

topBar.querySelector("nav").addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
});

document.addEventListener("click", (event) => {
    if (!topBar.contains(event.target)) setMenu(false);
});

addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
});

addEventListener("wheel", (event) => {
    if (event.deltaY === 0) return;

    const currentIndex = pages.findIndex((page) => page.id === root.dataset.page);
    const direction = Math.sign(event.deltaY);
    const nextPage = pages[currentIndex + direction];
    if (!nextPage || canScrollPage(pages[currentIndex], direction)) return;

    event.preventDefault();
    if (wheelNavigationLocked) return;

    wheelNavigationLocked = true;
    history.replaceState(null, "", `#${nextPage.id}`);
    showPage(nextPage, { animate: true });
    setTimeout(() => {
        wheelNavigationLocked = false;
    }, 500);
}, { passive: false });

addEventListener("hashchange", () => {
    const next = pageFor(location.hash.slice(1));
    if (!next) return;
    showPage(next, { focus: true, animate: true });
});

showPage(pageFor(location.hash.slice(1)) ?? pages[0]);
