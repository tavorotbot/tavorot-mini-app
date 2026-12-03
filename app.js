
// TAVOROT SYSTEM
// Version 0.2 Alpha

const tg = window.Telegram?.WebApp || null;
const user = tg?.initDataUnsafe?.user || null;

// Инициализация приложения

document.addEventListener("DOMContentLoaded", () => {
    initializeTelegram();
    initializeProfile();
    showPage("home");
});

// Подключение Telegram

function initializeTelegram() {
if (!tg) return;

    tg.ready();
    tg.expand();

    if (tg.isVersionAtLeast("6.1")) {
        tg.setHeaderColor("#101014");
        tg.setBackgroundColor("#101014");
    }
}

// Данные пользователя

function initializeProfile() {
    if (!user) return;

    const fullName = [
        user.first_name,
        user.last_name
    ].filter(Boolean).join(" ");

    setText("username", "Агент " + user.first_name);
    setText("profile-name", fullName);
    setText("profile-id", user.id);

    setText(
        "profile-username",
        user.username
            ? "@" + user.username
            : "Не указан"
    );

    document.querySelectorAll(".avatar").forEach(avatar => {
        if (user.photo_url) {
            avatar.src = user.photo_url;
        }
    });
}

// Обновление текста

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// Навигация между разделами

function showPage(pageId) {
    const target = document.getElementById("page-" + pageId);

    if (!target) {
        notify("Раздел находится в разработке.");
        return;
    }

    if (isDossierPageActive() && pageId !== "dossier") {
        clearDossier();
    }

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    target.classList.add("active");

    document.querySelectorAll(".nav button").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageId
        );
    });

    window.scrollTo(0, 0);

    if (tg?.isVersionAtLeast("6.1")) {
        if (pageId === "home") {
            tg.BackButton.hide();
        } else {
            tg.BackButton.show();
        }
    }

    if (pageId === "dossier") {
        loadDossier();
    }

    vibrate();
}
// Кнопка возврата Telegram

if (tg?.isVersionAtLeast("6.1")) {
    tg.BackButton.onClick(() => {
        const modal = document.getElementById("tavorot-modal");

        if (modal?.classList.contains("active")) {
            closeModal();
            return;
        }

        showPage("home");
    });
}

// Вибрация при нажатии

function vibrate() {
    if (tg?.isVersionAtLeast("6.1")) {
        tg.HapticFeedback?.impactOccurred("light");
    }
}

// Системные уведомления

let modalPreviousFocus = null;
let modalPreviousOverflow = "";

function closeModal() {
    const modal = document.getElementById("tavorot-modal");

    if (!modal || !modal.classList.contains("active")) return;

    modal.classList.remove("active");
    document.body.style.overflow = modalPreviousOverflow;

    if (modalPreviousFocus?.isConnected) {
        modalPreviousFocus.focus();
    }

    modal.setAttribute("aria-hidden", "true");
    modalPreviousFocus = null;
    if (tg?.isVersionAtLeast("6.1")) {
    const homePage = document.getElementById("page-home");

    if (homePage?.classList.contains("active")) {
        tg.BackButton.hide();
    } else {
        tg.BackButton.show();
    }
}
}

function notify(message, options = {}) {
    const modal = document.getElementById("tavorot-modal");
    const modalWindow = document.getElementById("tavorot-modal-window");

    if (!modal || !modalWindow) {
        alert(message);
        return;
    }

    const type = options.type || "info";

    const icons = {
        info: "🛡️",
        success: "✓",
        error: "⚠",
        locked: "🔒",
        development: "⚙️"
    };

    modalWindow.classList.remove(
    "info",
    "success",
    "error",
    "locked",
    "development"
);
    modalWindow.classList.add(type);

    setText("tavorot-modal-icon", options.icon || icons[type] || "🛡️");

    setText(
        "tavorot-modal-title",
        options.title || "Системное уведомление"
    );

    setText("tavorot-modal-message", message);

    const stats = document.getElementById("tavorot-modal-stats");
    const progress = document.getElementById("tavorot-modal-progress");

    const level = Number(options.level);

    const showStats =
        options.level != null &&
        Number.isInteger(level) &&
        level >= 0 &&
        level <= 5;

    stats.style.display = showStats ? "grid" : "none";
    progress.style.display = showStats ? "flex" : "none";

    if (showStats) {
        const romanLevels = ["0", "I", "II", "III", "IV", "V"];

        setText("modal-subscription-count", level + " / 5");
        setText("modal-access-level", romanLevels[level]);

        progress.querySelectorAll("span").forEach((segment, index) => {
            segment.classList.toggle("filled", index < level);
        });
    }

    if (!modal.classList.contains("active")) {
        modalPreviousFocus = document.activeElement;
        modalPreviousOverflow = document.body.style.overflow;
    }

    modal.setAttribute("aria-hidden", "false");
    modal.classList.add("active");
    if (tg?.isVersionAtLeast("6.1")) {
    tg.BackButton.show();
}
    document.body.style.overflow = "hidden";

    modal.querySelector(".tavorot-modal-confirm")?.focus();
}

// Открытие внешних ссылок

function openLink(url) {
    vibrate();

    if (tg?.initData) {
        tg.openLink(url);
    } else {
        window.open(url, "_blank", "noopener,noreferrer");
    }
}

// Открытие Telegram-каналов

function openTelegram(url) {
    vibrate();

    if (tg?.initData) {
        tg.openTelegramLink(url);
    } else {
        window.open(url, "_blank", "noopener,noreferrer");
    }
}

// Модули в разработке

function coming(section) {
    notify(
        "Модуль «" + section + "» находится в разработке.\n\n" +
        "Следите за обновлениями системы.",
        {
            type: "development",
            title: "Модуль в разработке",
            icon: "⚙️"
        }
    );
}

// Нейроядро

function locked() {
    notify(
        "Для доступа к этому модулю необходим III уровень допуска.\n\n" +
        "Подпишитесь на дополнительные социальные сети.",
        {
            type: "locked",
            title: "Доступ ограничен",
            icon: "🔒"
        }
    );
}

// Возвращение в чат с ботом

function closeApp() {
    if (tg?.initData) {
        tg.close();
    } else {
        notify("Приложение открыто вне Telegram.");
    }
}


// Подключение к серверу TAVOROT

const API_URL = "https://hook.eu1.make.com/thb7sgkxoo3ywm27dzu1h97q9wni5pxl";

async function testAPI() {
    try {
        const response = await fetch(
            API_URL + "?action=test"
        );

        if (!response.ok) {
            throw new Error("HTTP " + response.status);
        }

        const data = await response.json();

        notify(
            "🟢 Связь с сервером установлена\n\n" +
            "Система: " + data.system + "\n" +
            "Версия API: " + data.version
        );

    } catch (error) {
        notify(
            "🔴 Ошибка подключения\n\n" +
            error.message
        );
    }
}


// Авторизация пользователя TAVOROT

const SERVER_URL =
    "https://tavorot-api.rus-knyazev-2001.workers.dev";


 

function updateSubscriptionStatus(platform, status) {
    const button = document.getElementById("sub-" + platform);

    if (!button) return;

    button.classList.remove(
        "subscribed",
        "not-subscribed",
        "unknown"
    );

    if (status === 1) {
        button.textContent = "✓ Подписан";
        button.classList.add("subscribed");
    } else if (status === 0) {
        button.textContent = "Подписаться";
        button.classList.add("not-subscribed");
    } else {
        button.textContent = "Не проверено";
        button.classList.add("unknown");
    }
}

function updateSocialSubscriptions(profile) {
    updateSubscriptionStatus(
        "telegram",
        profile?.sub_telegram
    );

    updateSubscriptionStatus("twitch", null);
    updateSubscriptionStatus("youtube", null);
    updateSubscriptionStatus("tiktok", null);
        updateSubscriptionStatus("likee", null);
}

    function updateHomeProfile(profile) {
    const level = Number(profile.access_level);
    const romanLevels = ["0", "I", "II", "III", "IV", "V"];
    
    const profileLevel = document.getElementById("profile-access-level");
    const profileStatus = document.getElementById("profile-auth-status");

    if (profileLevel) {
        profileLevel.textContent = "Уровень допуска " + romanLevels[level];
        profileLevel.style.color = "#c5a5ff";
    }

    if (profileStatus) {
        profileStatus.textContent = "● Личность подтверждена";
        profileStatus.style.color = "#68dc99";
    }


    const levelElement = document.getElementById("home-access-level");
    const statusElement = document.getElementById("home-auth-status");
    const countElement = document.getElementById("home-subscription-count");

    if (levelElement) {
        levelElement.textContent = "Уровень допуска " + romanLevels[level];
    }

    if (statusElement) {
        statusElement.textContent = "● Личность подтверждена";
        statusElement.style.color = "#68dc99";
    }

    if (countElement) {
        countElement.textContent =
            "ПОДТВЕРЖДЕНО ПОДПИСОК: " + level + " ИЗ 5";
    }

    document.querySelectorAll("#home-progress span")
        .forEach((segment, index) => {
            segment.classList.toggle("filled", index < level);
        });
}


let currentProfile = null;
let authorizationInProgress = false;

let subscriptionTimerInterval = null;
let subscriptionDeadline = 0;
let subscriptionCooldownSeconds = 30;

function renderSubscriptionTimer() {
    const button = document.getElementById(
        "subscription-check-button"
    );

    const panel = document.getElementById(
        "subscription-cooldown"
    );

    const timer = document.getElementById(
        "subscription-timer"
    );

    const progress = document.getElementById(
        "subscription-progress-fill"
    );

    if (!button || !panel || !timer || !progress) {
        return;
    }

    const remaining = Math.max(
        0,
        Math.ceil(
            (subscriptionDeadline - performance.now()) / 1000
        )
    );

    const minutes = Math.floor(remaining / 60);
    const seconds = remaining % 60;

    timer.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

    const remainingPrecise = Math.max(
    0,
    (subscriptionDeadline - performance.now()) / 1000
);

const percent = Math.min(
    100,
    remainingPrecise / subscriptionCooldownSeconds * 100
);

    progress.style.width = percent + "%";

    panel.hidden = remaining === 0;

    button.disabled =
        remaining > 0 || authorizationInProgress;

    button.textContent = remaining > 0
        ? "⏳ Ожидание проверки"
        : authorizationInProgress
            ? "⏳ Проверка..."
            : "🔄 Проверить подписки";

    if (remaining === 0) {
        clearInterval(subscriptionTimerInterval);
        subscriptionTimerInterval = null;
    }
}

function applySubscriptionCheckState(state) {
    if (!state || typeof state !== "object") {
        return;
    }

    const cooldown = Number(state.cooldown_seconds);
    const remaining = Number(state.remaining_seconds);

    if (
        !Number.isFinite(cooldown) ||
        cooldown <= 0 ||
        !Number.isFinite(remaining) ||
        remaining < 0
    ) {
        return;
    }

    subscriptionCooldownSeconds = cooldown;

    subscriptionDeadline =
        performance.now() + remaining * 1000;

    const lastCheck = document.getElementById(
        "subscription-last-check"
    );

    if (lastCheck) {
        const date = state.last_check
            ? new Date(
                state.last_check.replace(" ", "T") + "Z"
            )
            : null;

        lastCheck.textContent =
            date && Number.isFinite(date.getTime())
                ? date.toLocaleString("ru-RU")
                : "Ещё не проверено";
    }

    clearInterval(subscriptionTimerInterval);
    subscriptionTimerInterval = null;

    if (remaining > 0) {
        subscriptionTimerInterval = setInterval(
            renderSubscriptionTimer,
            50
        );
    }

    renderSubscriptionTimer();
}

function showSubscriptionCheckResult(state) {
    const message = document.getElementById(
        "subscription-check-message"
    );

    if (!message) return;

    message.className = "subscription-check-message";

    switch (state?.status) {
        case "checked":
            message.textContent =
                "✓ Подписка Telegram успешно проверена.";
            message.classList.add("success");
            break;

        case "cooldown":
            message.textContent =
                "⏳ Отображаются сохранённые данные подписки.";
            message.classList.add("warning");
            break;

        case "error":
            message.textContent =
                "⚠ Telegram временно недоступен. " +
                "Последние подтверждённые данные сохранены.";
            message.classList.add("error");
            break;

        case "superseded":
            message.textContent =
                "⏳ Запущена более новая проверка подписки.";
            message.classList.add("warning");
            break;

        default:
            message.textContent =
                "Не удалось получить состояние проверки.";
            message.classList.add("warning");
    }
}

async function authorizeUser(silent = false, mode = "identity") {
    if (authorizationInProgress) return;

    authorizationInProgress = true;
    renderSubscriptionTimer();

    try {
        const initData = window.Telegram?.WebApp?.initData;

        if (!initData) {
            if (!silent) {
                notify("Откройте приложение через Telegram.");
            }
            return;
        }

        const response = await fetch(SERVER_URL + "/auth", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                initData: initData
            })
        });

        const data = await response.json();

        if (!response.ok || !data.authorized) {
            throw new Error(data.message || "Доступ запрещён");
        }
applySubscriptionCheckState(
    data.subscription_check
);
        showSubscriptionCheckResult(
    data.subscription_check
);
        currentProfile = data.profile;
        if (
    isDossierPageActive() &&
    (
        !Number.isInteger(currentProfile?.access_level) ||
        currentProfile.access_level < 1 ||
        currentProfile.access_level > 5
    )
) {
    clearDossier();
    setDossierState("locked");
}
updateHomeProfile(currentProfile);
updateSocialSubscriptions(currentProfile);

        
if (!silent) {
    const level = Number(data.profile.access_level);

    if (mode === "subscriptions") {

    const state = data.subscription_check;

    switch (state?.status) {

        case "checked":
            notify(
                "Подписка Telegram успешно проверена.",
                {
                    type: "success",
                    title: "Проверка завершена",
                    icon: "✓",
                    level: level
                }
            );
            break;

        case "cooldown":
            notify(
                "Повторная проверка доступна через " +
                state.remaining_seconds + " сек.",
                {
                    type: "info",
                    title: "Ожидание проверки",
                    icon: "⏳"
                }
            );
            break;

        case "error":
            notify(
                "Не удалось проверить подписку Telegram. " +
                "Последние подтверждённые данные сохранены.",
                {
                    type: "error",
                    title: "Сервис недоступен",
                    icon: "⚠️"
                }
            );
            break;

        case "superseded":
            notify(
                "Запущена более новая проверка подписки.",
                {
                    type: "info",
                    title: "Обновление данных",
                    icon: "🔄"
                }
            );
            break;

        default:
            notify(
                "Не удалось определить результат проверки.",
                {
                    type: "error",
                    title: "Ошибка проверки",
                    icon: "⚠️"
                }
            );
    }

} else {
        notify(
            "Агент: " + data.user.first_name +
            "\nАвторизация успешно завершена.",
            {
                type: "success",
                title: "Личность подтверждена",
                icon: "🛡️",
                level: level
            }
        );
    }
}


    
} catch (error) {
        const checkMessage = document.getElementById(
    "subscription-check-message"
);

if (checkMessage) {
    checkMessage.className =
        "subscription-check-message error";

    checkMessage.textContent =
        "Не удалось обновить данные. " +
        "Повторите попытку позже.";
}
    currentProfile = null;
        if (isDossierPageActive()) {
    showDossierError(
        "Не удалось подтвердить уровень допуска."
    );
}
    updateSocialSubscriptions(null);   
    const profileLevel = document.getElementById("profile-access-level");
    const profileStatus = document.getElementById("profile-auth-status");

    if (profileLevel) {
        profileLevel.textContent = "Уровень не определён";
        profileLevel.style.color = "#ff8585";
    }

    if (profileStatus) {
        profileStatus.textContent = "● Ошибка авторизации";
        profileStatus.style.color = "#ff8585";
    }


    const levelElement = document.getElementById("home-access-level");
    const statusElement = document.getElementById("home-auth-status");
    const countElement = document.getElementById("home-subscription-count");

    if (levelElement) {
        levelElement.textContent = "Уровень не определён";
    }

    if (statusElement) {
        statusElement.textContent = "● Ошибка авторизации";
        statusElement.style.color = "#ff8585";
    }

    if (countElement) {
        countElement.textContent = "ДАННЫЕ НЕДОСТУПНЫ";
    }

    document.querySelectorAll("#home-progress span")
        .forEach(segment => {
            segment.classList.remove("filled");
        });


        if (!silent) {
    notify(
        "Не удалось получить данные.\n" +
        "Попробуйте повторить операцию позже.",
        {
            type: "error",
            title: mode === "subscriptions"
                ? "Ошибка проверки подписок"
                : "Ошибка авторизации",
            icon: "⚠"
        }
    );
}
    } finally {
        authorizationInProgress = false;
        renderSubscriptionTimer();
    }
}


// Автоматическая авторизация при открытии Mini App

function initializeAuthorization() {
    authorizeUser(true);
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeAuthorization
    );
} else {
    initializeAuthorization();
}

// TAVOROT — управление всплывающими окнами

document.addEventListener("click", (event) => {
    const modal = document.getElementById("tavorot-modal");

    if (modal && event.target === modal) {
        closeModal();
    }
});

document.addEventListener("keydown", (event) => {
    const modal = document.getElementById("tavorot-modal");

    if (!modal?.classList.contains("active")) return;

    if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
    }

    if (event.key === "Tab") {
        const first = modal.querySelector(".tavorot-modal-close");
        const last = modal.querySelector(".tavorot-modal-confirm");

        if (!first || !last) return;

        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    }
});
async function testProtectedContent() {
    const initData = window.Telegram?.WebApp?.initData;

    if (!initData) {
        alert("Telegram authorization unavailable");
        return;
    }

    try {
        const results = await Promise.all(
            ["dossier", "games", "neural_core", "unknown"]
                .map(async section => {
                    const response = await fetch(
                        `${SERVER_URL}/content`,
                        {
                            method: "POST",
                            headers: {
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                initData,
                                section
                            })
                        }
                    );

                    const data = await response.json();

                    return [
                        section,
                        `HTTP: ${response.status}`,
                        `Authorized: ${data.authorized}`,
                        `Allowed: ${data.access?.allowed}`,
                        `Content: ${Object.hasOwn(data, "content")}`
                    ].join("\n");
                })
        );

        alert(results.join("\n\n"));

    } catch {
        alert("Protected content request failed");
    }
}
/* ========================================
   TAVOROT SYSTEM — PROTECTED DOSSIER
======================================== */

let dossierData = null;
let dossierRequestController = null;
let dossierRequestVersion = 0;
let dossierWarningAccepted = false;

function isDossierPageActive() {
    return document
        .getElementById("page-dossier")
        ?.classList.contains("active") === true;
}

function setDossierState(state) {
    const states = [
        "loading",
        "locked",
        "warning",
        "archive",
        "reader",
        "error"
    ];

    states.forEach(name => {
        const element = document.getElementById(
            "dossier-" + name
        );

        if (element) {
            element.hidden = name !== state;
        }
    });
}

function clearDossier() {
    dossierRequestVersion++;

    if (dossierRequestController) {
        dossierRequestController.abort();
        dossierRequestController = null;
    }

    dossierData = null;
    dossierWarningAccepted = false;

    const elements = [
        "dossier-title",
        "dossier-object",
        "dossier-classification",
        "dossier-count",
        "dossier-items",
        "dossier-document-content"
    ];

    elements.forEach(id => {
        const element = document.getElementById(id);

        if (element) {
            element.replaceChildren();
        }
    });

    setDossierState("loading");
}

function showDossierError(message) {
    clearDossier();

    const element = document.getElementById(
        "dossier-error-message"
    );

    if (element) {
        element.textContent = message;
    }

    setDossierState("error");
}

async function loadDossier() {
    if (!isDossierPageActive()) return;

    clearDossier();

    const requestVersion = dossierRequestVersion;

    const initData = window.Telegram?.WebApp?.initData;

    if (!initData) {
        showDossierError(
            "Откройте приложение через Telegram."
        );
        return;
    }

    const controller = new AbortController();

    dossierRequestController = controller;

    try {
        const response = await fetch(
            SERVER_URL + "/content",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                cache: "no-store",
                signal: controller.signal,
                body: JSON.stringify({
                    initData: initData,
                    section: "dossier"
                })
            }
        );

        const data = await response.json();

        if (
            requestVersion !== dossierRequestVersion ||
            !isDossierPageActive()
        ) {
            return;
        }

        if (
            response.status === 403 &&
            data.authorized === true &&
            data.access?.allowed === false
        ) {
            setDossierState("locked");
            return;
        }

        if (response.status === 401) {
            showDossierError(
                "Сессия авторизации недействительна. " +
                "Откройте приложение заново."
            );
            return;
        }

        if (response.status === 503) {
            showDossierError(
                "Личное дело временно недоступно."
            );
            return;
        }

        if (
            !response.ok ||
            data.success !== true ||
            data.authorized !== true ||
            data.access?.allowed !== true ||
            data.access?.section !== "dossier" ||
            !Array.isArray(data.content?.items)
        ) {
            throw new Error("Invalid dossier response");
        }

        dossierData = data.content;

        setDossierState("warning");

    } catch (error) {
        if (
            error.name === "AbortError" ||
            requestVersion !== dossierRequestVersion ||
            !isDossierPageActive()
        ) {
            return;
        }

        showDossierError(
            "Не удалось загрузить личное дело. " +
            "Повторите попытку позже."
        );

    } finally {
        if (dossierRequestController === controller) {
            dossierRequestController = null;
        }
    }
}

function acceptDossierWarning() {
    if (
        !isDossierPageActive() ||
        !dossierData
    ) {
        return;
    }

    dossierWarningAccepted = true;

    renderDossierArchive();

    vibrate();
}

function renderDossierArchive() {
    if (
        !isDossierPageActive() ||
        !dossierData ||
        !dossierWarningAccepted
    ) {
        return;
    }

    document.getElementById(
        "dossier-title"
    ).textContent = "📂 " + dossierData.title;

    document.getElementById(
        "dossier-object"
    ).textContent = dossierData.content;

    document.getElementById(
        "dossier-classification"
    ).textContent = dossierData.classification;

    const items = dossierData.items;

    document.getElementById(
        "dossier-count"
    ).textContent = String(items.length).padStart(2, "0");

    const container = document.getElementById(
        "dossier-items"
    );

    container.replaceChildren();

    items.forEach(item => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "dossier-item";

        const icon = document.createElement("div");

        icon.className = "dossier-item-icon";
        icon.textContent = item.icon;

        const info = document.createElement("div");

        info.className = "dossier-item-info";

        const title = document.createElement("div");

        title.className = "dossier-item-title";
        title.textContent = item.title;

        const code = document.createElement("div");

        code.className = "dossier-item-code";

        code.textContent =
            "FILE_" +
            String(item.sort_order).padStart(2, "0");

        const arrow = document.createElement("div");

        arrow.className = "dossier-item-arrow";
        arrow.textContent = "›";

        info.append(title, code);

        button.append(icon, info, arrow);

        button.addEventListener("click", () => {
            openDossierItem(item.item_key);
        });

        container.appendChild(button);
    });

    setDossierState("archive");

    window.scrollTo(0, 0);
}

function openDossierItem(itemKey) {
    if (
        !isDossierPageActive() ||
        !dossierData ||
        !dossierWarningAccepted
    ) {
        return;
    }

    const item = dossierData.items.find(
        entry => entry.item_key === itemKey
    );

    if (!item) return;

    renderDossierText(item.content);

    setDossierState("reader");

    window.scrollTo(0, 0);

    vibrate();
}

function backToDossierArchive() {
    if (
        !isDossierPageActive() ||
        !dossierData ||
        !dossierWarningAccepted
    ) {
        return;
    }

    document.getElementById(
        "dossier-document-content"
    ).replaceChildren();

    setDossierState("archive");

    window.scrollTo(0, 0);

    vibrate();
}

function renderDossierText(content) {
    const container = document.getElementById(
        "dossier-document-content"
    );

    container.replaceChildren();

    const parts = String(content ?? "").split(
        /(\*\*[\s\S]+?\*\*)/g
    );

    parts.forEach(part => {
        if (
            part.startsWith("**") &&
            part.endsWith("**") &&
            part.length > 4
        ) {
            const strong = document.createElement("strong");

            strong.textContent = part.slice(2, -2);

            container.appendChild(strong);

        } else {
            container.appendChild(
                document.createTextNode(part)
            );
        }
    });
}
