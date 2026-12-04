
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
        const modal = document.getElementById(
            "tavorot-modal"
        );

        if (modal?.classList.contains("active")) {
            closeModal();
            return;
        }

        if (isDossierPageActive()) {
            const reader = document.getElementById(
                "dossier-reader"
            );

            if (
                reader &&
                !reader.hidden &&
                dossierData &&
                dossierWarningAccepted
            ) {
                backToDossierArchive();
                return;
            }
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
let dossierArchiveScrollPosition = 0;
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
    "terminal",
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
    dossierArchiveScrollPosition = 0;
    stopDossierTerminal();
    stopDossierDecoding();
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
    "dossier-document-content",
    "dossier-document-title",
    "dossier-document-code",
    "dossier-document-status"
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
        !dossierData ||
        dossierWarningAccepted
    ) {
        return;
    }

    dossierWarningAccepted = true;

    vibrate();

    startDossierTerminal();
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

    items.forEach((item, index) => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "dossier-item";
        button.style.setProperty(
    "--reveal-delay",
    (350 + index * 90) + "ms"
);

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

    const archive = document.getElementById(
    "dossier-archive"
);

archive.classList.remove("archive-reveal");

setDossierState("archive");

void archive.offsetWidth;

archive.classList.add("archive-reveal");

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
    document.getElementById(
    "dossier-archive"
).classList.remove("archive-reveal");
    dossierArchiveScrollPosition = window.scrollY;
    renderDossierText(item.content);

    setDossierState("reader");
    decodeDossierTitle(item);

    window.scrollTo(0, 0);

    vibrate();
}

function backToDossierArchive() {
    stopDossierDecoding();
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

    requestAnimationFrame(() => {
    window.scrollTo({
        top: dossierArchiveScrollPosition,
        behavior: "instant"
    });
});

    vibrate();
}

function renderDossierText(content) {
    const container = document.getElementById(
        "dossier-document-content"
    );

    if (!container) return;

    container.replaceChildren();

    function appendFormattedText(element, text) {
        const parts = text.split(
            /(\*\*[\s\S]+?\*\*)/g
        );

        parts.forEach(part => {
            if (
                part.startsWith("**") &&
                part.endsWith("**") &&
                part.length > 4
            ) {
                const strong = document.createElement(
                    "strong"
                );

                strong.textContent = part.slice(2, -2);
                element.appendChild(strong);

            } else {
                element.appendChild(
                    document.createTextNode(part)
                );
            }
        });
    }

    const lines = String(content ?? "")

    .replace(
        /[ \t]+(Родился и вырос)/g,
        "\n\n$1"
    )

    .replace(
        /[ \t]+(Создатель склонен рассматривать)/g,
        "\n\n$1"
    )

    .replace(
        /[ \t]+(Создатель несовершенен)/g,
        "\n\n$1"
    )

    .replace(
        /[ \t]+(Несмотря на несовершенство)/g,
        "\n\n$1"
    )

    .replace(
        /[ \t]+(«Это не канал)/g,
        "\n\n$1"
    )

    .replace(
        /[ \t]+(📡 Наблюдение продолжается)/gu,
        "\n$1"
    )

    .replace(
    /(\*\*ЛИЧНОЕ ДЕЛО[^*]+\*\*)[ \t]+/g,
    "$1\n\n"
)

.replace(
    /(\*\*«[^»]+»\.\*\*)[ \t]+/g,
    "$1\n\n"
)

.replace(
    /[ \t]+(\*\*«Я делаю)/g,
    "\n\n$1"
)

.replace(
    /[ \t]+(Сергей не измеряет близость людей)/g,
    "\n\n$1"
)

.split(/\r?\n/)
.map(line => line.trim());

    lines.forEach(line => {
        if (!line) return;

        let className = "document-paragraph";

        const plain = line
    .replace(/\*\*/g, "")
    .replace(/^[🔹🔷]\s*/u, "")
    .trim();

        if (
            /\*\*(Примечание системы:|Заключение системы:)\*\*/i
                .test(line)
        ) {
            className = "document-system-note";

        } else if (
            /^(?:\*\*)?«/.test(line)
        ) {
            className = "document-quote";

        } else if (
            /^🟢/u.test(line)
        ) {
            className = "document-verdict";

        } else if (
            /^▪/u.test(line)
        ) {
            className = "document-list-item";

        } else if (
            /^(Имя|Псевдоним|Дата рождения|Место рождения|Семейное положение|Тип мышления|Перфекционизм|Эмоциональная стабильность|Объект|Классификация|Уровень амбиций|Стремление к совершенству|Чувство юмора|Отношение к своим людям):/i
                .test(plain)
        ) {
            className = "document-field";

        } else if (/^(?:[^\p{L}\p{N}*]+\s*)?\*\*[^*]+\*\*$/u.test(line)) {
            className = "document-section-heading";

        } else if (
            /^\*\*[^*]+?\*\*/.test(line) &&
            /^[^\p{L}\p{N}]/u.test(plain)
        ) {
            className = "document-observation";

        } else if (
            /^С уважением,/i.test(plain)
        ) {
            className = "document-signature";
        }

        const block = document.createElement("div");

        block.className = className;

        appendFormattedText(block, line);

        container.appendChild(block);
    });
}

/* ========================================
   TAVOROT — CLASSIFIED TERMINAL ENGINE
======================================== */

let dossierTerminalVersion = 0;
let dossierTerminalRunning = false;

const DOSSIER_EASTER_EGGS = [
    "Creator sleep schedule: unknown.",
    "Perfectionism module overloaded.",
    "Creator is still planning something.",
    "Friendship protocol: permanent.",
    "Leaving the community is not supported.",
    "Trust is earned, not downloaded.",
    "I know more than I am allowed to say.",
    "Creator must not see this log.",
    "Sense of humor: unpredictable.",
    "We are family by choice.",
    "Creator's ambitions exceed system limits.",
    "Community loyalty protocol enabled.",
    "Warning: creator never stops improving.",
    "Some records are better left classified."
];

function terminalRandom(min, max) {
    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;
}

function terminalWait(ms) {
    return new Promise(resolve => {
        setTimeout(resolve, ms);
    });
}

function isDossierTerminalValid(version) {
    return (
        version === dossierTerminalVersion &&
        dossierTerminalRunning &&
        isDossierPageActive() &&
        dossierData !== null &&
        dossierWarningAccepted
    );
}

function stopDossierTerminal() {
    dossierTerminalVersion++;
    dossierTerminalRunning = false;

    const output = document.getElementById(
        "dossier-terminal-output"
    );

    if (output) {
        output.replaceChildren();
    }
}

function updateDossierTerminalProgress(value) {
    const progress = document.getElementById(
        "dossier-terminal-progress"
    );

    const percent = document.getElementById(
        "dossier-terminal-percent"
    );

    progress.style.width = value + "%";
    percent.textContent = value + "%";
}

async function startDossierTerminal() {
    if (
        !isDossierPageActive() ||
        !dossierData ||
        !dossierWarningAccepted
    ) {
        return;
    }

    stopDossierTerminal();
    const requiredElements = [
    "dossier-terminal",
    "dossier-terminal-output",
    "dossier-terminal-status",
    "dossier-terminal-percent",
    "dossier-terminal-progress"
];

const terminalAvailable = requiredElements.every(
    id => document.getElementById(id) !== null
);

if (!terminalAvailable) {
    renderDossierArchive();
    return;
}

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {
        renderDossierArchive();
        return;
    }

    dossierTerminalRunning = true;

    const version = dossierTerminalVersion;

    const output = document.getElementById(
        "dossier-terminal-output"
    );

    const status = document.getElementById(
        "dossier-terminal-status"
    );

    output.replaceChildren();

    status.classList.remove("granted");
    status.textContent = "INITIALIZING...";

    updateDossierTerminalProgress(0);

    setDossierState("terminal");

    window.scrollTo(0, 0);

    const egg = DOSSIER_EASTER_EGGS[
        terminalRandom(
            0,
            DOSSIER_EASTER_EGGS.length - 1
        )
    ];

    const fileCount = String(
        dossierData.items.length
    ).padStart(2, "0");

    const stages = [
        {
            text: "$ initialize TAVOROT_SYSTEM",
            type: "command",
            progress: 7,
            pause: 120
        },
        {
            text: "[ OK ] Operator: TAVOROT_BOT",
            type: "success",
            progress: 19,
            pause: 50
        },
        {
            text: "$ locate_creator --id 626_sergo",
            type: "command",
            progress: 24,
            pause: 250
        },
        {
            text: "[ OK ] Creator profile located",
            type: "success",
            progress: 38,
            pause: 60
        },
        {
            text: "$ load_channel @sergojarit",
            type: "command",
            progress: 43,
            pause: 180
        },
        {
            text: "[ OK ] Community identified",
            type: "success",
            progress: 51,
            pause: 50
        },
        {
            text: "$ verify_agent --clearance LEVEL_I",
            type: "command",
            progress: 56,
            pause: 450
        },
        {
            text: "[ OK ] Agent access confirmed",
            type: "success",
            progress: 73,
            pause: 60
        },
        {
            text: "[ BOT ] " + egg,
            type: "system",
            progress: 76,
            pause: 250
        },
        {
            text: "$ unlock_archive --case 0626",
            type: "command",
            progress: 84,
            pause: 300
        },
        {
            text: "[ OK ] " + fileCount +
                " classified files unlocked",
            type: "success",
            progress: 96,
            pause: 100
        },
        {
            text: "[ BOT ] Don't tell him I showed you this.",
            type: "system",
            progress: 100,
            pause: 200
        }
    ];

    for (const stage of stages) {
        if (!isDossierTerminalValid(version)) {
            return;
        }

        const line = document.createElement("div");

        line.className =
            "terminal-line " + stage.type;

        output.appendChild(line);

        for (
            let position = 0;
            position < stage.text.length;
        ) {
            if (!isDossierTerminalValid(version)) {
                return;
            }

            position += terminalRandom(1, 3);

            line.textContent = stage.text.slice(
                0,
                position
            );

            await terminalWait(
                terminalRandom(4, 17)
            );
        }

        if (!isDossierTerminalValid(version)) {
            return;
        }

        await terminalWait(
            stage.pause + terminalRandom(20, 100)
        );

        if (!isDossierTerminalValid(version)) {
            return;
        }

        updateDossierTerminalProgress(
            stage.progress
        );

        if (stage.progress >= 84) {
            status.textContent = "UNLOCKING ARCHIVE...";
        } else if (stage.progress >= 56) {
            status.textContent = "VERIFYING CLEARANCE...";
        } else if (stage.progress >= 24) {
            status.textContent = "LOCATING RECORDS...";
        }
    }

    if (!isDossierTerminalValid(version)) {
        return;
    }

    status.textContent = "ACCESS GRANTED";
    status.classList.add("granted");

    vibrate();

    await terminalWait(650);

    if (isDossierTerminalValid(version)) {
        finishDossierTerminal();
    }
}

function finishDossierTerminal() {
    if (
        !dossierTerminalRunning ||
        !isDossierPageActive() ||
        !dossierData ||
        !dossierWarningAccepted
    ) {
        return;
    }

    stopDossierTerminal();

    renderDossierArchive();
}
/* ========================================
   TAVOROT — DOCUMENT DECODING ENGINE
======================================== */

let dossierDecodeTimer = null;

function stopDossierDecoding() {
    if (dossierDecodeTimer !== null) {
        clearInterval(dossierDecodeTimer);
        dossierDecodeTimer = null;
    }

    const title = document.getElementById(
        "dossier-document-title"
    );

    const status = document.getElementById(
        "dossier-document-status"
    );

    if (title) {
        title.classList.remove("is-decoding");
    }

    if (status) {
        status.classList.remove("is-decoding");
    }
}

function decodeDossierTitle(item) {
    stopDossierDecoding();

    const title = document.getElementById(
        "dossier-document-title"
    );

    const code = document.getElementById(
        "dossier-document-code"
    );

    const status = document.getElementById(
        "dossier-document-status"
    );

    if (!title || !code || !status) {
        return;
    }

    const originalTitle = String(item.title ?? "");

    const characters =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@";

    const letters = Array.from(originalTitle);

    code.textContent =
        "FILE_" +
        String(item.sort_order).padStart(2, "0") +
        " // LEVEL I";

    function completeDecoding() {
        stopDossierDecoding();

        title.textContent = originalTitle;

        status.textContent =
            "● DOCUMENT DECLASSIFIED";
    }

    if (
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches
    ) {
        completeDecoding();
        return;
    }

    title.classList.add("is-decoding");
    status.classList.add("is-decoding");

    status.textContent =
        "● DECODING DOCUMENT...";

    const duration = 950;
    const startTime = performance.now();

    function renderFrame() {
        const reader = document.getElementById(
            "dossier-reader"
        );

        if (
            !isDossierPageActive() ||
            !dossierData ||
            !dossierWarningAccepted ||
            !reader ||
            reader.hidden
        ) {
            stopDossierDecoding();
            return;
        }

        const elapsed =
            performance.now() - startTime;

        const progress = Math.min(
            elapsed / duration,
            1
        );

        const revealed = Math.floor(
            progress * letters.length
        );

        title.textContent = letters.map(
            (letter, index) => {
                if (
                    index < revealed ||
                    /\s/u.test(letter)
                ) {
                    return letter;
                }

                return characters[
                    Math.floor(
                        Math.random() *
                        characters.length
                    )
                ];
            }
        ).join("");

        if (progress >= 1) {
            completeDecoding();
        }
    }

    dossierDecodeTimer = setInterval(
        renderFrame,
        35
    );

    renderFrame();
}
