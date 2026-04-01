const reportNum = document.getElementById('reportNum');
const reportDay = document.getElementById('reportDay');
const reportTime = document.getElementById('reportTime');
const reportDate = document.getElementById('reportDate');
const garageLeadership = document.getElementById('garageLeadership');
const generalSupervisor = document.getElementById('generalSupervisor');
const areaSupervisors = document.getElementById('areaSupervisors');
const fieldWave = document.getElementById('fieldWave');
const deputyGuide = document.getElementById('deputyGuide');
const comCenter = document.getElementById('comCenter');
const certifiedPlayer = document.getElementById('certifiedPlayer');
const losCodes = document.getElementById('losCodes');
const sandyCodes = document.getElementById('sandyCodes');
const bolitoCodes = document.getElementById('bolitoCodes');
const checkoutCodes = document.getElementById('checkoutCodes');
const embedColor = document.getElementById('embedColor');
const thumbnailUrl = document.getElementById('thumbnailUrl');
const webhookInput = document.getElementById('webhookUrl');
const sendBtn = document.getElementById('sendBtn');
const copyBtn = document.getElementById('copyBtn');
const startAutoBtn = document.getElementById('startAutoBtn');
const stopAutoBtn = document.getElementById('stopAutoBtn');
const autoStatusSpan = document.getElementById('autoStatus');
const statusDiv = document.getElementById('statusMsg');
const cooldownMsgDiv = document.getElementById('cooldownMsg');
const previewEmbedDiv = document.getElementById('previewEmbed');
const previewTimestamp = document.getElementById('previewTimestamp');

const discordLoginBtn = document.getElementById('discordLoginBtn');
const discordUserInfo = document.getElementById('discordUserInfo');
const userAvatar = document.getElementById('userAvatar');
const userNameSpan = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');
const guildSelectorDiv = document.getElementById('guildSelector');
const guildSelect = document.getElementById('guildSelect');
const channelSelect = document.getElementById('channelSelect');
const fetchWebhooksBtn = document.getElementById('fetchWebhooksBtn');
const webhookSelect = document.getElementById('webhookSelect');

const unlockWebhookBtn = document.getElementById('unlockWebhookBtn');
const webhookPasswordContainer = document.getElementById('webhookPasswordContainer');
const webhookPassword = document.getElementById('webhookPassword');
const verifyWebhookPasswordBtn = document.getElementById('verifyWebhookPasswordBtn');
const webhookInputContainer = document.getElementById('webhookInputContainer');
const saveWebhookBtn = document.getElementById('saveWebhookBtn');
const cancelWebhookBtn = document.getElementById('cancelWebhookBtn');
const webhookStatus = document.getElementById('webhookStatus');

const WEBHOOK_PASSWORD = 'EBRAHEEM12em@';

let lastSendTime = 0;
const COOLDOWN_MINUTES = 60;
const COOLDOWN_MS = COOLDOWN_MINUTES * 60 * 1000;
let countdownInterval = null;
let autoInterval = null;
let accessToken = null;
let currentWebhook = '';

// Helper: truncate string to max length, add ellipsis if truncated
function truncate(str, max) {
    if (!str) return '';
    if (str.length <= max) return str;
    return str.substring(0, max - 3) + '...';
}

function loadWebhook() {
    const stored = localStorage.getItem('webhook_url');
    if (stored && isValidWebhookUrl(stored)) {
        currentWebhook = stored;
        webhookInput.value = stored;
        webhookStatus.innerHTML = `<i class="fas fa-check-circle"></i> Webhook محفوظ`;
        sendBtn.disabled = false;
        updateCooldownUI();
    } else {
        webhookStatus.innerHTML = `<i class="fas fa-exclamation-triangle"></i> الرجاء إدخال Webhook (باستخدام كلمة السر)`;
        sendBtn.disabled = true;
    }
}

unlockWebhookBtn.addEventListener('click', () => {
    webhookPasswordContainer.style.display = 'block';
    webhookPassword.focus();
});

function verifyPassword() {
    const entered = webhookPassword.value;
    if (entered === WEBHOOK_PASSWORD) {
        webhookPasswordContainer.style.display = 'none';
        webhookInputContainer.style.display = 'block';
        webhookInput.focus();
        webhookPassword.value = '';
    } else {
        webhookStatus.innerHTML = `<i class="fas fa-times-circle"></i> كلمة سر خاطئة`;
        webhookPassword.value = '';
    }
}

verifyWebhookPasswordBtn.addEventListener('click', verifyPassword);
webhookPassword.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') verifyPassword();
});

function saveWebhook() {
    const url = webhookInput.value.trim();
    if (!url) {
        webhookStatus.innerHTML = `<i class="fas fa-exclamation-triangle"></i> الرجاء إدخال رابط Webhook`;
        return;
    }
    if (!isValidWebhookUrl(url)) {
        webhookStatus.innerHTML = `<i class="fas fa-times-circle"></i> رابط غير صالح! تأكد من الرابط`;
        return;
    }
    currentWebhook = url;
    localStorage.setItem('webhook_url', url);
    webhookStatus.innerHTML = `<i class="fas fa-check-circle"></i> Webhook تم حفظه بنجاح`;
    webhookInputContainer.style.display = 'none';
    sendBtn.disabled = false;
    updateCooldownUI();
}

function cancelWebhook() {
    webhookInput.value = '';
    webhookInputContainer.style.display = 'none';
}

saveWebhookBtn.addEventListener('click', saveWebhook);
cancelWebhookBtn.addEventListener('click', cancelWebhook);

function loadLastSend() {
    const stored = localStorage.getItem('lastSendTimestamp');
    if (stored) {
        lastSendTime = parseInt(stored);
        updateCooldownUI();
    }
}

function formatList(value) {
    if (!value.trim()) return "—";
    const lines = value.split(/\r?\n/).filter(l => l.trim().length > 0);
    if (lines.length === 0) return "—";
    return lines.map(l => `• ${l.trim()}`).join('\n');
}

function getReportData() {
    return {
        num: reportNum.value.trim() || "غير محدد",
        day: reportDay.value.trim() || "غير محدد",
        time: reportTime.value.trim() || "غير محدد",
        date: reportDate.value.trim() || "غير محدد",
        leadership: garageLeadership.value.trim() || "—",
        supervisor: generalSupervisor.value.trim() || "—",
        areaSup: areaSupervisors.value.trim() || "—",
        field: fieldWave.value.trim() || "—",
        deputy: deputyGuide.value.trim() || "—",
        com: comCenter.value.trim() || "—",
        player: certifiedPlayer.value.trim() || "—",
        los: formatList(losCodes.value),
        sandy: formatList(sandyCodes.value),
        bolito: formatList(bolitoCodes.value),
        checkout: formatList(checkoutCodes.value)
    };
}

function buildEmbed() {
    const d = getReportData();

    const fields = [
        { name: "قيادة الكراج", value: d.leadership, inline: false },
        { name: "المشرف العام", value: d.supervisor, inline: true },
        { name: "مشرفين المناطق", value: d.areaSup, inline: false },
        { name: "الموجة الميداني", value: d.field, inline: true },
        { name: "نائب موجه", value: d.deputy, inline: true },
        { name: "مركز الاتصالات", value: d.com, inline: true },
        { name: "لاعب معتمد", value: d.player, inline: true },
        { name: "لوس (LOS)", value: d.los, inline: false },
        { name: "ساندي (Sandy)", value: d.sandy, inline: false },
        { name: "بوليتو (Bolito)", value: d.bolito, inline: false },
        { name: "تسجيل خروج", value: d.checkout, inline: false }
    ];

    const embed = {
        title: `التقرير الميداني #${d.num}`,
        description: `**اليوم:** ${d.day}  |  **الساعة:** ${d.time}  |  **التاريخ:** ${d.date}`,
        color: parseInt(embedColor.value.slice(1), 16) || 0xff9f4a,
        fields: fields,
        footer: { text: `نظام التقارير • ${new Date().toLocaleString('ar-EG')}` },
        timestamp: new Date().toISOString(),
        author: { name: "كراج الميكانيك", icon_url: "https://cdn.discordapp.com/embed/avatars/0.png" }
    };

    if (thumbnailUrl.value.trim()) {
        const url = thumbnailUrl.value.trim();
        if (url.startsWith('http')) {
            embed.thumbnail = { url: url };
        }
    }
    return embed;
}

function updatePreview() {
    const embed = buildEmbed();
    let fieldsHTML = '';
    embed.fields.forEach(field => {
        fieldsHTML += `
            <div class="field-row">
                <div class="field-name">${escapeHtml(field.name)}</div>
                <div class="field-value" style="white-space:pre-line;">${escapeHtml(field.value)}</div>
            </div>
        `;
    });

    let thumbnailHTML = '';
    if (embed.thumbnail && embed.thumbnail.url) {
        thumbnailHTML = `<img src="${escapeHtml(embed.thumbnail.url)}" class="embed-thumbnail" alt="thumbnail">`;
    }

    const embedHTML = `
        <div class="discord-embed" style="border-left-color: ${embedColor.value};">
            <div class="embed-author">
                <div class="embed-author-icon"><i class="fas fa-tools"></i></div>
                <div class="embed-author-name">${escapeHtml(embed.author.name)}</div>
            </div>
            ${thumbnailHTML}
            <div class="embed-title">${escapeHtml(embed.title)}</div>
            <div class="embed-description">${escapeHtml(embed.description)}</div>
            <div class="embed-fields">${fieldsHTML}</div>
            <div class="embed-footer">
                <span>${escapeHtml(embed.footer.text)}</span>
                <span>#تقرير-ميداني</span>
            </div>
        </div>
    `;
    previewEmbedDiv.innerHTML = embedHTML;
    previewTimestamp.innerText = `اليوم في ${new Date().toLocaleTimeString('ar-EG')}`;
}

function generateTextReport() {
    const d = getReportData();
    return `**يتم استلام التقرير الميداني لكراج الميكانيكي رقم التقرير (${d.num}) يوم ( ${d.day} ) الساعة ( ${d.time} ) التاريخ ( ${d.date} )**

**قيادة الكراج :** ${d.leadership}

**المشرف العام :** ${d.supervisor}

**مشرفين المناطق :** 
${d.areaSup}

**الموجة الميداني :** ${d.field}

**نائب موجه :** ${d.deputy}

**مركز الاتصالات :** ${d.com}

**لاعب معتمد :** ${d.player}

**لوس :**
${d.los}

**ساندي :** 
${d.sandy}

**بوليتو :**
${d.bolito}

**تسجيل خروج**
${d.checkout}`;
}

async function copyReport() {
    const text = generateTextReport();
    try {
        await navigator.clipboard.writeText(text);
        statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> ✅ تم نسخ التقرير النصي إلى الحافظة';
        setTimeout(() => statusDiv.innerHTML = '', 3000);
    } catch (err) {
        statusDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> فشل النسخ: ' + err.message;
    }
}

async function sendEmbedToDiscord(embed, webhook) {
    // Clone the embed to avoid mutating the preview
    const payloadEmbed = JSON.parse(JSON.stringify(embed));

    // Truncate title (max 256)
    if (payloadEmbed.title) payloadEmbed.title = truncate(payloadEmbed.title, 256);
    // Truncate description (max 4096, but we'll use 2000 to be safe)
    if (payloadEmbed.description) payloadEmbed.description = truncate(payloadEmbed.description, 2000);
    // Truncate author name (max 256)
    if (payloadEmbed.author && payloadEmbed.author.name) payloadEmbed.author.name = truncate(payloadEmbed.author.name, 256);
    // Truncate footer text (max 2048)
    if (payloadEmbed.footer && payloadEmbed.footer.text) payloadEmbed.footer.text = truncate(payloadEmbed.footer.text, 2048);

    // Process fields
    if (payloadEmbed.fields && Array.isArray(payloadEmbed.fields)) {
        const validFields = [];
        for (const field of payloadEmbed.fields) {
            let name = field.name ? field.name.trim() : '';
            let value = field.value ? field.value.trim() : '';
            if (name === '') continue; // skip empty field names
            name = truncate(name, 256);
            value = truncate(value, 1024);
            validFields.push({ name, value, inline: field.inline || false });
        }
        payloadEmbed.fields = validFields;
    } else {
        payloadEmbed.fields = [];
    }

    // Remove any fields that are still empty (name or value empty)
    payloadEmbed.fields = payloadEmbed.fields.filter(f => f.name !== '' && f.value !== '');

    // Ensure color is a number
    if (typeof payloadEmbed.color !== 'number' || isNaN(payloadEmbed.color)) payloadEmbed.color = 0xff9f4a;

    // Build the final payload
    const payload = {
        embeds: [payloadEmbed],
        username: "منظومة تقارير الميكانيك",
        avatar_url: "https://media.discordapp.net/attachments/1483833032183119962/1486653286890082365/5f14fe0c1305aba8.png?ex=69c64944&is=69c4f7c4&hm=7597781bdd87e412453225f1fdbf66e79e78d6f9fc97795a216d44c58ba607cb&=&format=webp&quality=lossless"
    };

    // Log the payload for debugging
    console.log('Sending embed payload:', JSON.stringify(payload, null, 2));

    const response = await fetch(webhook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    });
    return response;
}

function isValidWebhookUrl(url) {
    const regex = /^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;
    return regex.test(url);
}

function updateCooldownUI() {
    const now = Date.now();
    const timeLeft = lastSendTime + COOLDOWN_MS - now;
    if (timeLeft > 0) {
        const minutesLeft = Math.ceil(timeLeft / 60000);
        cooldownMsgDiv.innerHTML = `<i class="fas fa-hourglass-half"></i> يمكنك الإرسال مرة أخرى بعد ${minutesLeft} دقيقة.`;
        sendBtn.disabled = true;
        if (countdownInterval === null) {
            countdownInterval = setInterval(() => {
                const remaining = lastSendTime + COOLDOWN_MS - Date.now();
                if (remaining <= 0) {
                    clearInterval(countdownInterval);
                    countdownInterval = null;
                    cooldownMsgDiv.innerHTML = '';
                    if (currentWebhook && isValidWebhookUrl(currentWebhook)) {
                        sendBtn.disabled = false;
                    }
                } else {
                    const mins = Math.ceil(remaining / 60000);
                    cooldownMsgDiv.innerHTML = `<i class="fas fa-hourglass-half"></i> يمكنك الإرسال مرة أخرى بعد ${mins} دقيقة.`;
                }
            }, 1000);
        }
    } else {
        cooldownMsgDiv.innerHTML = '';
        if (currentWebhook && isValidWebhookUrl(currentWebhook)) {
            sendBtn.disabled = false;
        }
        if (countdownInterval) {
            clearInterval(countdownInterval);
            countdownInterval = null;
        }
    }
}

async function sendCurrentEmbed() {
    if (!currentWebhook) {
        statusDiv.innerHTML = '<i class="fas fa-exclamation-triangle"></i> الرجاء إدخال Webhook أولاً (باستخدام كلمة السر)';
        return;
    }
    if (!isValidWebhookUrl(currentWebhook)) {
        statusDiv.innerHTML = '<i class="fas fa-ban"></i> رابط webhook غير صالح!';
        return;
    }

    const now = Date.now();
    if (now - lastSendTime < COOLDOWN_MS) {
        const minutesLeft = Math.ceil((lastSendTime + COOLDOWN_MS - now) / 60000);
        statusDiv.innerHTML = `<i class="fas fa-clock"></i> يرجى الانتظار ${minutesLeft} دقيقة قبل الإرسال مرة أخرى.`;
        return;
    }

    const embed = buildEmbed();
    statusDiv.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> جاري الإرسال...';
    try {
        const response = await sendEmbedToDiscord(embed, currentWebhook);
        if (response.ok) {
            statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> ✅ تم إرسال الإمبيد بنجاح إلى ديسكورد!';
            lastSendTime = Date.now();
            localStorage.setItem('lastSendTimestamp', lastSendTime.toString());
            updateCooldownUI();
            setTimeout(() => statusDiv.innerHTML = '', 4000);
        } else {
            const errText = await response.text();
            statusDiv.innerHTML = `<i class="fas fa-times-circle"></i> فشل الإرسال (${response.status}): ${errText.substring(0, 200)}`;
            console.error('Discord error:', errText);
        }
    } catch (err) {
        statusDiv.innerHTML = `<i class="fas fa-bug"></i> خطأ في الاتصال: ${err.message}`;
    }
}

function startAutoSend() {
    if (autoInterval) clearInterval(autoInterval);
    autoInterval = setInterval(async () => {
        if (!currentWebhook || !isValidWebhookUrl(currentWebhook)) {
            autoStatusSpan.innerText = '⚠️ Webhook غير صالح';
            return;
        }
        const now = Date.now();
        if (now - lastSendTime < COOLDOWN_MS) {
            autoStatusSpan.innerText = `⏳ في مهلة الإرسال`;
            return;
        }
        autoStatusSpan.innerText = '⏳ جاري الإرسال التلقائي...';
        const embed = buildEmbed();
        try {
            const response = await sendEmbedToDiscord(embed, currentWebhook);
            if (response.ok) {
                lastSendTime = Date.now();
                localStorage.setItem('lastSendTimestamp', lastSendTime.toString());
                updateCooldownUI();
                autoStatusSpan.innerText = `✅ أرسل في ${new Date().toLocaleTimeString()}`;
            } else {
                autoStatusSpan.innerText = `❌ فشل: ${response.status}`;
            }
        } catch (err) {
            autoStatusSpan.innerText = `❌ خطأ: ${err.message}`;
        }
    }, 3600000);
    autoStatusSpan.innerText = '🔄 يعمل (كل 60 دقيقة)';
}

function stopAutoSend() {
    if (autoInterval) {
        clearInterval(autoInterval);
        autoInterval = null;
        autoStatusSpan.innerText = '⏹️ متوقف';
    }
}

const DISCORD_CLIENT_ID = '1359753370236092426';
const REDIRECT_URI = encodeURIComponent(window.location.href.split('#')[0]);
const DISCORD_AUTH_URL = `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${REDIRECT_URI}&response_type=token&scope=identify%20guilds`;

function handleDiscordLogin() {
    window.location.href = DISCORD_AUTH_URL;
}

function handleDiscordCallback() {
    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const token = params.get('access_token');
    if (token) {
        accessToken = token;
        localStorage.setItem('discord_token', token);
        fetchDiscordUser(token);
        window.history.replaceState(null, null, window.location.pathname);
    } else {
        const storedToken = localStorage.getItem('discord_token');
        if (storedToken) {
            accessToken = storedToken;
            fetchDiscordUser(storedToken);
        }
    }
}

async function fetchDiscordUser(token) {
    try {
        const userRes = await fetch('https://discord.com/api/users/@me', {
            headers: { Authorization: `Bearer ${token}` }
        });
        const user = await userRes.json();
        if (user.id) {
            userAvatar.src = `https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png`;
            userNameSpan.innerText = user.username;
            discordUserInfo.style.display = 'flex';
            discordLoginBtn.style.display = 'none';
            const guildsRes = await fetch('https://discord.com/api/users/@me/guilds', {
                headers: { Authorization: `Bearer ${token}` }
            });
            const guilds = await guildsRes.json();
            populateGuilds(guilds);
        }
    } catch (err) {
        console.error('Discord user fetch error:', err);
    }
}

function populateGuilds(guilds) {
    guildSelect.innerHTML = '<option value="">اختر السيرفر</option>';
    guilds.forEach(g => {
        const option = document.createElement('option');
        option.value = g.id;
        option.textContent = g.name;
        guildSelect.appendChild(option);
    });
    guildSelectorDiv.style.display = 'block';
    guildSelect.onchange = () => fetchChannels(guildSelect.value);
}

async function fetchChannels(guildId) {
    if (!accessToken) return;
    const res = await fetch(`https://discord.com/api/guilds/${guildId}/channels`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
    const channels = await res.json();
    channelSelect.innerHTML = '<option value="">اختر الروم</option>';
    channels.filter(c => c.type === 0).forEach(c => {
        const option = document.createElement('option');
        option.value = c.id;
        option.textContent = `#${c.name}`;
        channelSelect.appendChild(option);
    });
}

fetchWebhooksBtn.onclick = async () => {
    const guildId = guildSelect.value;
    const channelId = channelSelect.value;
    if (!guildId || !channelId) return;
    const res = await fetch(`https://discord.com/api/channels/${channelId}/webhooks`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
    const webhooks = await res.json();
    webhookSelect.innerHTML = '<option value="">اختر webhook</option>';
    webhooks.forEach(w => {
        const option = document.createElement('option');
        option.value = w.url;
        option.textContent = w.name;
        webhookSelect.appendChild(option);
    });
    webhookSelect.onchange = () => {
        if (webhookSelect.value) {
            currentWebhook = webhookSelect.value;
            localStorage.setItem('webhook_url', currentWebhook);
            webhookInput.value = currentWebhook;
            webhookStatus.innerHTML = `<i class="fas fa-check-circle"></i> Webhook تم تحديثه`;
            sendBtn.disabled = false;
            updateCooldownUI();
        }
    };
};

function logoutDiscord() {
    localStorage.removeItem('discord_token');
    accessToken = null;
    discordUserInfo.style.display = 'none';
    discordLoginBtn.style.display = 'flex';
    guildSelectorDiv.style.display = 'none';
}

discordLoginBtn.onclick = handleDiscordLogin;
logoutBtn.onclick = logoutDiscord;

function escapeHtml(str) {
    if (!str) return "";
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

const allInputs = [
    reportNum, reportDay, reportTime, reportDate,
    garageLeadership, generalSupervisor, areaSupervisors,
    fieldWave, deputyGuide, comCenter, certifiedPlayer,
    losCodes, sandyCodes, bolitoCodes, checkoutCodes,
    embedColor, thumbnailUrl
];
allInputs.forEach(input => {
    input.addEventListener('input', updatePreview);
    input.addEventListener('change', updatePreview);
});

sendBtn.addEventListener('click', sendCurrentEmbed);
copyBtn.addEventListener('click', copyReport);
startAutoBtn.addEventListener('click', startAutoSend);
stopAutoBtn.addEventListener('click', stopAutoSend);

updatePreview();
loadWebhook();
loadLastSend();
updateCooldownUI();
handleDiscordCallback();