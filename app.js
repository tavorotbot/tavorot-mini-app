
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

async function authorizeUser(silent = false, mode = "identity") {
    if (authorizationInProgress) return;

    authorizationInProgress = true;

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
console.log(
    "TAVOROT_SUBSCRIPTION_CHECK",
    data.subscription_check
);
        currentProfile = data.profile;
updateHomeProfile(currentProfile);
updateSocialSubscriptions(currentProfile);

        
if (!silent) {
    const level = Number(data.profile.access_level);

    if (mode === "subscriptions") {
        notify(
            "Данные профиля обновлены.",
            {
                type: "success",
                title: "Проверка завершена",
                icon: "✓",
                level: level
            }
        );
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
    currentProfile = null;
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
