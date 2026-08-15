const MENU_SOURCE = "assets/data/menu.json";
const BRAND_LOGO = "assets/images/logo.png";
const CONTACTS = {
    phoneLandlineDisplay: "03 3911333",
    phoneLandlineRaw: "033911333",
    phoneMobileDisplay: "01020574448",
    phoneMobileRaw: "01020574448",
    whatsappRaw: "+201020574448",
    whatsappUrl: "https://wa.me/+201020574448",
    facebookUrl: "https://www.fb.com/Yemene.coffee"
};

let appData = null;
let selectedSectionKey = "all";
let sections = [];

const refs = {
    heroBg: document.getElementById("heroBg"),
    brandLogo: document.getElementById("brandLogo"),
    brandName: document.getElementById("brandName"),
    brandTagAr: document.getElementById("brandTagAr"),
    brandTagEn: document.getElementById("brandTagEn"),
    heroMeta: document.getElementById("heroMeta"),
    heroActions: document.getElementById("heroActions"),
    menuKicker: document.getElementById("menuKicker"),
    menuTitle: document.getElementById("menuTitle"),
    menuSubtitle: document.getElementById("menuSubtitle"),
    categoryTrack: document.getElementById("categoryTrack"),
    allCategoryBtn: document.getElementById("allCategoryBtn"),
    menuGrid: document.getElementById("menuGrid"),
    footerName: document.getElementById("footerName"),
    footerAddress: document.getElementById("footerAddress"),
    footerLinks: document.getElementById("footerLinks"),
    floatingTop: document.getElementById("floatingTop"),
    dockWhats: document.getElementById("dockWhats"),
    dockCall: document.getElementById("dockCall"),
    dockFacebook: document.getElementById("dockFacebook"),
    scrollProgressBar: document.getElementById("scrollProgressBar")
};

let lastScrollY = 0;

document.addEventListener("DOMContentLoaded", init);

async function init() {
    bindGlobalUI();
    renderLoadingState();

    try {
        appData = await loadMenuData();
        validateMenuData(appData);
        sections = extractSections(appData.menu);

        applyBrand(appData);
        renderSectionTabs();
        renderMenu();
    } catch (error) {
        renderError(error instanceof Error ? error.message : "Unknown error while loading menu data");
    }
}

async function loadMenuData() {
    const response = await fetch(MENU_SOURCE, { cache: "no-store" });
    if (!response.ok) {
        throw new Error("Unable to load menu JSON file. Please check assets/data/menu.json");
    }
    return response.json();
}

function validateMenuData(data) {
    if (!data || typeof data !== "object" || typeof data.menu !== "object") {
        throw new Error("Invalid JSON: missing menu object.");
    }

    const sectionEntries = Object.entries(data.menu);
    if (!sectionEntries.length) {
        throw new Error("Menu sections are empty.");
    }

    sectionEntries.forEach(([sectionKey, sectionValue]) => {
        if (!sectionValue || typeof sectionValue !== "object") {
            throw new Error(`Section ${sectionKey} is invalid.`);
        }

        const primaryItems = Array.isArray(sectionValue.items) ? sectionValue.items : [];
        const secondaryItems = Array.isArray(sectionValue.additional_items_visible_below)
            ? sectionValue.additional_items_visible_below
            : [];

        if (!primaryItems.length && !secondaryItems.length) {
            throw new Error(`Section ${sectionKey} has no items.`);
        }

        [...primaryItems, ...secondaryItems].forEach((item, index) => {
            if (!item?.name_ar) {
                throw new Error(`Item ${index + 1} in ${sectionKey} is missing name_ar.`);
            }
            if (!extractPriceEntries(item).length) {
                throw new Error(`Item ${item.name_ar} in ${sectionKey} has no price.`);
            }
        });
    });
}

function extractSections(menuObj) {
    return Object.entries(menuObj).map(([key, value]) => ({
        key,
        name: value.section_name_ar || key,
        data: value
    }));
}

function applyBrand(data) {
    document.documentElement.lang = "ar";
    document.documentElement.dir = "rtl";

    const brand = data.brand || {};
    const metadata = data.metadata || {};
    const contact = data.contact || {};

    document.title = `${brand.name_ar || "المنيو"} | ${brand.name_en || "Cafe Menu"}`;

    const finalNameAr = brand.name_ar || "بن اليمني";
    const finalNameEn = brand.name_en || "Ben El Yemeni";

    refs.brandName.textContent = finalNameAr;
    refs.brandTagAr.textContent = brand.slogan_ar || metadata.slogan || "اصل المزاج عندنا وبس";
    refs.brandTagEn.textContent = finalNameEn.toUpperCase();

    refs.menuKicker.textContent = "PREMIUM DIGITAL MENU";
    refs.menuTitle.textContent = "المنيو";
    refs.menuSubtitle.textContent = "تجربة تصفح احترافية مع أسعار واضحة ومحدثة";

    refs.footerName.textContent = `${finalNameAr} | ${finalNameEn}`;
    refs.footerAddress.textContent = `${CONTACTS.phoneLandlineDisplay} | ${CONTACTS.phoneMobileDisplay}`;

    applyBrandAssets(brand, finalNameAr);

    const meta = [
        metadata.currency ? `العملة: ${metadata.currency}` : null,
        metadata.language ? `اللغة: ${metadata.language}` : null,
        `☎ ${CONTACTS.phoneLandlineDisplay}`,
        `☎ ${CONTACTS.phoneMobileDisplay}`
    ].filter(Boolean);
    renderHeroMeta(meta);

    renderHeroActions(contact);
    renderFooterLinks(buildContactLinks(contact));
    bindMobileDock();
}

function applyBrandAssets(brand, finalNameAr) {
    refs.heroBg.style.backgroundImage = 'url("assets/images/2.png")';

    refs.brandLogo.src = BRAND_LOGO;
    refs.brandLogo.hidden = false;

    refs.brandLogo.alt = `${finalNameAr} logo`;
}

function buildContactLinks(contact) {
    return [
        { label: "WhatsApp", href: CONTACTS.whatsappUrl },
        { label: "Facebook", href: CONTACTS.facebookUrl },
        { label: "اتصال", href: `tel:${CONTACTS.phoneMobileRaw}` }
    ];
}

function renderHeroMeta(meta) {
    refs.heroMeta.innerHTML = "";
    meta.forEach((label) => {
        const chip = document.createElement("span");
        chip.className = "meta-pill";
        chip.textContent = label;
        refs.heroMeta.appendChild(chip);
    });
}

function renderHeroActions(contact) {
    refs.heroActions.innerHTML = "";

    refs.heroActions.appendChild(createHeroCta("WhatsApp", CONTACTS.whatsappUrl, "primary", true));
    refs.heroActions.appendChild(createHeroCta("اتصل الآن", `tel:${CONTACTS.phoneMobileRaw}`, "ghost"));
    refs.heroActions.appendChild(createHeroCta("Facebook", CONTACTS.facebookUrl, "ghost", true));

    refs.heroActions.appendChild(createHeroCta("تصفح المنيو", "#menu", "ghost"));
}

function bindMobileDock() {
    refs.dockWhats.href = CONTACTS.whatsappUrl;
    refs.dockWhats.target = "_blank";
    refs.dockWhats.rel = "noopener noreferrer";

    refs.dockCall.href = `tel:${CONTACTS.phoneMobileRaw}`;

    refs.dockFacebook.href = CONTACTS.facebookUrl;
    refs.dockFacebook.target = "_blank";
    refs.dockFacebook.rel = "noopener noreferrer";
}

function createHeroCta(text, href, variant, external = false) {
    const a = document.createElement("a");
    a.className = `hero-cta ${variant}`;
    a.href = href;
    a.textContent = text;
    if (external) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
    }
    return a;
}

function renderFooterLinks(links) {
    refs.footerLinks.innerHTML = "";

    links.forEach((item) => {
        if (!item?.label || !item?.href) return;

        const a = document.createElement("a");
        a.className = "footer-link";
        a.href = item.href;
        a.textContent = item.label;

        if (/^https?:/i.test(item.href)) {
            a.target = "_blank";
            a.rel = "noopener noreferrer";
        }

        refs.footerLinks.appendChild(a);
    });
}

function renderSectionTabs() {
    refs.categoryTrack.innerHTML = "";

    sections.forEach((section) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "category-pill";
        btn.dataset.id = section.key;
        btn.textContent = section.name;
        btn.setAttribute("aria-pressed", "false");
        btn.addEventListener("click", () => {
            selectedSectionKey = section.key;
            syncCategoryActiveState();
            renderMenu();
        });
        refs.categoryTrack.appendChild(btn);
    });

    refs.allCategoryBtn.textContent = "كل الأقسام";
    refs.allCategoryBtn.addEventListener("click", () => {
        selectedSectionKey = "all";
        syncCategoryActiveState();
        renderMenu();
    });
}

function syncCategoryActiveState() {
    const isAll = selectedSectionKey === "all";
    refs.allCategoryBtn.classList.toggle("active", isAll);
    refs.allCategoryBtn.setAttribute("aria-pressed", String(isAll));

    const categoryButtons = refs.categoryTrack.querySelectorAll(".category-pill");
    categoryButtons.forEach((btn) => {
        const active = btn.dataset.id === selectedSectionKey;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-pressed", String(active));

        if (active) {
            btn.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
    });
}

function renderMenu() {
    const filteredSections = selectedSectionKey === "all"
        ? sections
        : sections.filter((section) => section.key === selectedSectionKey);

    refs.menuGrid.innerHTML = "";

    if (!filteredSections.length) {
        refs.menuGrid.innerHTML = '<div class="status">لا توجد عناصر في هذا القسم حالياً.</div>';
        return;
    }

    filteredSections.forEach((section) => {
        refs.menuGrid.insertAdjacentHTML("beforeend", renderSectionBlock(section));
    });

    initSectionReveal();
}

function renderSectionBlock(section) {
    const primaryItems = Array.isArray(section.data.items) ? section.data.items : [];
    const extraItems = Array.isArray(section.data.additional_items_visible_below)
        ? section.data.additional_items_visible_below
        : [];

    const primaryItemsHtml = primaryItems.map((item) => renderItemCard(item)).join("");
    const extraTitle = extraItems.length ? '<p class="sub-title">عناصر إضافية</p>' : "";
    const extraItemsHtml = extraItems.map((item) => renderItemCard(item)).join("");
    const addOnHtml = section.data.add_on ? renderAddOnCard(section.data.add_on) : "";

    const sectionHint = buildSectionHint(section.data);

    return `
        <section class="menu-section" id="section-${escapeHtml(section.key)}">
            <header class="section-top">
                <h3 class="category-title">${escapeHtml(section.name)}</h3>
                <p class="category-sub">${escapeHtml(section.key.replaceAll("_", " "))}</p>
                ${sectionHint}
            </header>
            <div class="items-wrap">
                <div class="item-grid">${primaryItemsHtml}</div>
                ${extraTitle}
                ${extraItems.length ? `<div class="item-grid">${extraItemsHtml}</div>` : ""}
                ${addOnHtml}
            </div>
        </section>
    `;
}

function buildSectionHint(sectionData) {
    if (sectionData.pack_size) {
        return `<span class="info-chip">حجم العبوة: ${escapeHtml(sectionData.pack_size)}</span>`;
    }

    if (sectionData.size) {
        return `<span class="info-chip">الحجم المتاح: ${escapeHtml(sectionData.size)}</span>`;
    }

    if (sectionData.size_columns) {
        return '<span class="info-chip">الأحجام: M / L</span>';
    }

    return "";
}

function renderItemCard(item) {
    const prices = extractPriceEntries(item);
    const ingredients = Array.isArray(item.ingredients_ar) ? item.ingredients_ar.join(" - ") : "";
    const note = item.verification_note || item.note_visible || "";
    const flags = [item.age_restriction_visible].filter(Boolean).join(" ");

    return `
        <article class="menu-card">
            <header class="menu-card-head">
                <div class="menu-name">
                    <h4 class="name-ar">${escapeHtml(item.name_ar || "")}</h4>
                    ${flags ? `<p class="name-en">${escapeHtml(flags)}</p>` : ""}
                </div>
                <div class="price-wrap">${prices.map((price) => renderPricePill(price.label, price.value)).join("")}</div>
            </header>
            ${ingredients ? `<p class="menu-desc">${escapeHtml(ingredients)}</p>` : ""}
            ${note ? `<p class="menu-desc warn">${escapeHtml(note)}</p>` : ""}
        </article>
    `;
}

function renderAddOnCard(addOn) {
    const flavors = Array.isArray(addOn.flavors_ar) ? `(${addOn.flavors_ar.join(" - ")})` : "";
    return `
        <article class="menu-card add-on">
            <header class="menu-card-head">
                <div class="menu-name">
                    <h4 class="name-ar">${escapeHtml(addOn.name_ar || "إضافة")}</h4>
                    ${flavors ? `<p class="name-en">${escapeHtml(flavors)}</p>` : ""}
                </div>
                <div class="price-wrap">${renderPricePill("+", addOn.price)}</div>
            </header>
        </article>
    `;
}

function extractPriceEntries(item) {
    const map = [
        { key: "price", label: "السعر" },
        { key: "price_m", label: "M" },
        { key: "price_l", label: "L" },
        { key: "price_plain", label: "سادة" },
        { key: "price_mixed", label: "مدوج" }
    ];

    return map
        .filter((entry) => item[entry.key] !== null && item[entry.key] !== undefined)
        .map((entry) => ({ label: entry.label, value: item[entry.key] }));
}

function renderPricePill(size, value) {
    return `
        <div class="price-pill" aria-label="${escapeHtml(size)} ${escapeHtml(String(value))}">
            <span class="price-size">${escapeHtml(size)}</span>
            <span class="price-value">${escapeHtml(String(value))}</span>
            <span class="price-currency">ج.م</span>
        </div>
    `;
}

function bindGlobalUI() {
    refs.floatingTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.addEventListener("scroll", () => {
        refs.floatingTop.classList.toggle("show", window.scrollY > 260);
        updateScrollProgress();
        updateDockVisibility();
        updateHeroParallax();
    }, { passive: true });

    updateScrollProgress();
}

function updateScrollProgress() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? (window.scrollY / max) * 100 : 0;
    refs.scrollProgressBar.style.width = `${Math.min(100, Math.max(0, ratio))}%`;
}

function updateDockVisibility() {
    const current = window.scrollY;
    const scrollingDown = current > lastScrollY + 8;
    const shouldHide = scrollingDown && current > 220;
    document.body.classList.toggle("nav-hidden", shouldHide);
    lastScrollY = current;
}

function updateHeroParallax() {
    const y = Math.min(window.scrollY * 0.12, 36);
    refs.heroBg.style.transform = `scale(1.08) translateY(${y}px)`;
}

function initSectionReveal() {
    const sectionsEls = refs.menuGrid.querySelectorAll(".menu-section");

    sectionsEls.forEach((el) => {
        el.classList.add("reveal-init");
    });

    if (!("IntersectionObserver" in window)) {
        sectionsEls.forEach((el) => {
            el.classList.remove("reveal-init");
            el.classList.add("reveal-in");
        });
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.remove("reveal-init");
            entry.target.classList.add("reveal-in");
            obs.unobserve(entry.target);
        });
    }, {
        root: null,
        threshold: 0.12
    });

    sectionsEls.forEach((el) => observer.observe(el));
}

function renderLoadingState() {
    refs.menuGrid.innerHTML = `
        <div class="skeleton"></div>
        <div class="skeleton"></div>
        <div class="skeleton"></div>
        <div class="skeleton"></div>
    `;
}

function renderError(message) {
    refs.menuGrid.innerHTML = `<div class="status error">${escapeHtml(message)}</div>`;
}

function escapeHtml(value) {
    return String(value)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#39;");
}
