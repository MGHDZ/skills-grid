
const CACHE_KEY = 'gitchat_messages_cache';

// 1. دالة حفظ الرسائل في التخزين المؤقت
function saveToCache(channel, messages) {
  try {
    const allCache = JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
    allCache[channel] = messages;
    localStorage.setItem(CACHE_KEY, JSON.stringify(allCache));
  } catch (e) {
    console.error('فشل الحفظ في التخزين المؤقت:', e);
  }
}

// 2. دالة جلب الرسائل من التخزين المؤقت
function getFromCache(channel) {
  try {
    const allCache = JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
    return allCache[channel] || null;
  } catch (e) {
    return null;
  }
}

// 3. دالة مسح التخزين المؤقت (عند الحاجة)
function clearChatCache() {
  localStorage.removeItem(CACHE_KEY);
}
