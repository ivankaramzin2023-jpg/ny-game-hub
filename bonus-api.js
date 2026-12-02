(() => {
    'use strict';

    const ENDPOINT = 'https://dashboard.fstrk.io/api/partners/push-messages/';
    const BOT_KEY = '9MJzhiPOFihSJUcaTLynQ8GTC5vgfwzJ3y8v1zh721vzQ64qv17ikGR4T6e5yopTUjLdQMHxG1ktEEKYdrRlHQ';

    function parseTelegramIdFromUrl() {
        const params = new URLSearchParams(window.location.search);
        const raw = params.get('telegram_id');
        if (!raw) return null;
        const trimmed = raw.trim();
        if (!/^\d+$/.test(trimmed)) return null;
        const num = Number(trimmed);
        return Number.isSafeInteger(num) && num > 0 ? num : null;
    }

    function buildPayload(telegramId, scoreValue) {
        return {
            chat: {
                telegram_id: telegramId
            },
            content: {
                type: 'NODE',
                node: {
                    name: 'Уровень 2 Начислили бонусы'
                },
                get_params: {
                    ball_2027: String(scoreValue)
                }
            },
            is_force: true
        };
    }

    async function sendResult(scoreValue) {
        const telegramId = parseTelegramIdFromUrl();
        if (!telegramId) return false;

        const payload = buildPayload(telegramId, scoreValue);
        try {
            const response = await fetch(ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'bot-key': BOT_KEY
                },
                body: JSON.stringify(payload)
            });
            if (!response.ok) {
                console.warn('Bonus push failed:', response.status);
                return false;
            }
            return true;
        } catch (err) {
            console.warn('Bonus push error:', err);
            return false;
        }
    }

    function initAlertModal() {
        const modal = document.getElementById('tgIdAlertModal');
        const closeBtn = document.getElementById('tgIdAlertCloseBtn');
        if (!modal) return;

        if (!parseTelegramIdFromUrl()) {
            modal.classList.remove('hidden');
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.classList.add('hidden');
            });
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        });
    }

    function exitGame(hubUrl = '../../index.html') {
        const tg = window.Telegram && window.Telegram.WebApp;
        const isRealTelegram = Boolean(tg && (tg.initData || (tg.platform && tg.platform !== 'unknown')));

        if (isRealTelegram && typeof tg.close === 'function') {
            try {
                tg.close();
            } catch (err) {
                console.warn('Telegram WebApp close error:', err);
            }
        }

        const params = new URLSearchParams(window.location.search);
        params.set('screen', 'select');
        const targetUrl = `${hubUrl}?${params.toString()}`;

        setTimeout(() => {
            window.location.href = targetUrl;
        }, isRealTelegram ? 300 : 0);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAlertModal);
    } else {
        initAlertModal();
    }

    window.LB_BONUS_API = {
        getTelegramId: parseTelegramIdFromUrl,
        buildPayload,
        sendResult,
        exitGame
    };
})();
