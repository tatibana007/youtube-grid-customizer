// DOM要素の取得
const enabledToggle = document.getElementById('enabled');
const homeSlider = document.getElementById('homeSlider');
const homeNumber = document.getElementById('homeNumber');
const searchSlider = document.getElementById('searchSlider');
const searchNumber = document.getElementById('searchNumber');
const hideAdsToggle = document.getElementById('hideAds');
const hideChannelsToggle = document.getElementById('hideChannels');
const hideChaptersToggle = document.getElementById('hideChapters');
const status = document.getElementById('status');

// 設定を読み込み
chrome.storage.sync.get(['enabled', 'homeColumns', 'searchColumns', 'hideAds', 'hideChannels', 'hideChapters'], (result) => {
  const enabled = result.enabled !== false;
  const homeColumns = result.homeColumns || 4;
  const searchColumns = result.searchColumns || 4;
  const hideAds = result.hideAds !== false;
  const hideChannels = result.hideChannels !== false;
  const hideChapters = result.hideChapters !== false;

  enabledToggle.checked = enabled;
  homeSlider.value = homeColumns;
  homeNumber.value = homeColumns;
  searchSlider.value = searchColumns;
  searchNumber.value = searchColumns;
  hideAdsToggle.checked = hideAds;
  hideChannelsToggle.checked = hideChannels;
  hideChaptersToggle.checked = hideChapters;
  updateStatus(enabled);
});

// 有効/無効の切り替え
enabledToggle.addEventListener('change', () => {
  const enabled = enabledToggle.checked;
  chrome.storage.sync.set({ enabled }, () => {
    updateStatus(enabled);
    notifyContentScript();
  });
});

// ホーム - スライダーの変更
homeSlider.addEventListener('input', () => {
  const value = parseInt(homeSlider.value);
  homeNumber.value = value;
  saveSettings('homeColumns', value);
});

// ホーム - 数値入力の変更
homeNumber.addEventListener('change', () => {
  let value = parseInt(homeNumber.value);
  value = Math.max(2, Math.min(10, value));
  homeNumber.value = value;
  homeSlider.value = value;
  saveSettings('homeColumns', value);
});

// 検索 - スライダーの変更
searchSlider.addEventListener('input', () => {
  const value = parseInt(searchSlider.value);
  searchNumber.value = value;
  saveSettings('searchColumns', value);
});

// 検索 - 数値入力の変更
searchNumber.addEventListener('change', () => {
  let value = parseInt(searchNumber.value);
  value = Math.max(2, Math.min(10, value));
  searchNumber.value = value;
  searchSlider.value = value;
  saveSettings('searchColumns', value);
});

// 広告非表示の切り替え
hideAdsToggle.addEventListener('change', () => {
  const hideAds = hideAdsToggle.checked;
  chrome.storage.sync.set({ hideAds }, () => {
    notifyContentScript();
  });
});

// チャンネルセクション非表示の切り替え
hideChannelsToggle.addEventListener('change', () => {
  const hideChannels = hideChannelsToggle.checked;
  chrome.storage.sync.set({ hideChannels }, () => {
    notifyContentScript();
  });
});

// チャプターバー非表示の切り替え
hideChaptersToggle.addEventListener('change', () => {
  const hideChapters = hideChaptersToggle.checked;
  chrome.storage.sync.set({ hideChapters }, () => {
    notifyContentScript();
  });
});

// 設定を保存
function saveSettings(key, value) {
  chrome.storage.sync.set({ [key]: value }, () => {
    notifyContentScript();
  });
}

// コンテンツスクリプトに通知
function notifyContentScript() {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0] && tabs[0].url && tabs[0].url.includes('youtube.com')) {
      chrome.tabs.sendMessage(tabs[0].id, { action: 'updateGrid' }).catch(() => {
        // タブがまだ読み込まれていない場合はエラーを無視
      });
    }
  });
}

// ステータス表示の更新
function updateStatus(enabled) {
  if (enabled) {
    status.textContent = '有効 - YouTubeで適用中';
    status.className = 'status active';
  } else {
    status.textContent = '無効';
    status.className = 'status';
  }
}
