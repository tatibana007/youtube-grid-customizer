// スタイル要素
let styleElement = null;

// 現在のページタイプを判定
function getPageType() {
  const url = window.location.href;

  // ショートページは対象外
  if (url.includes('/shorts')) {
    return 'shorts';
  }

  // 検索結果ページ
  if (url.includes('/results') || url.includes('search_query')) {
    return 'search';
  }

  // ホームページ
  if (url === 'https://www.youtube.com/' ||
      url === 'https://www.youtube.com' ||
      url.match(/youtube\.com\/\?.*/) ||
      url.includes('youtube.com/feed/subscriptions') ||
      url.includes('youtube.com/feed/trending')) {
    return 'home';
  }

  // チャンネルページもホーム扱い
  if (url.includes('/@') || url.includes('/channel/') || url.includes('/c/')) {
    return 'home';
  }

  return 'other';
}

// 初期化
function init() {
  chrome.storage.sync.get(['enabled', 'homeColumns', 'searchColumns', 'hideAds', 'hideChannels', 'hideChapters'], (result) => {
    const enabled = result.enabled !== false;
    const homeColumns = result.homeColumns || 4;
    const searchColumns = result.searchColumns || 4;
    const hideAds = result.hideAds !== false;
    const hideChannels = result.hideChannels !== false;
    const hideChapters = result.hideChapters !== false;

    if (enabled) {
      applyGridStyle(homeColumns, searchColumns, hideAds, hideChannels, hideChapters);
    } else {
      removeGridStyle();
    }
  });
}

// グリッドスタイルを適用
function applyGridStyle(homeColumns, searchColumns, hideAds, hideChannels, hideChapters) {
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = 'yt-grid-customizer';
    document.head.appendChild(styleElement);
  }

  const pageType = getPageType();

  // ショートページでは適用しない
  if (pageType === 'shorts') {
    removeGridStyle();
    return;
  }

  // チャプターバー非表示CSS
  const chaptersStyle = hideChapters ? `
    /* ===== チャプターバーを非表示 ===== */
    ytd-expandable-metadata-renderer {
      display: none !important;
    }
  ` : '';

  // チャンネルセクション非表示CSS
  const channelsStyle = hideChannels ? `
    /* ===== チャンネルセクションを非表示 ===== */

    /* 検索結果のチャンネル */
    ytd-search ytd-channel-renderer {
      display: none !important;
    }

    /* チャンネルのおすすめ動画シェルフ */
    ytd-search ytd-shelf-renderer {
      display: none !important;
    }
  ` : '';

  // 広告非表示CSS
  const adsStyle = hideAds ? `
    /* ===== 広告・スポンサーを非表示 ===== */

    /* 広告バナー */
    ytd-ad-slot-renderer,
    ytd-banner-promo-renderer,
    ytd-statement-banner-renderer,
    ytd-in-feed-ad-layout-renderer,
    ytd-display-ad-renderer,
    ytd-promoted-sparkles-web-renderer,
    ytd-promoted-video-renderer,
    ytd-compact-promoted-video-renderer,
    ytd-video-masthead-ad-v3-renderer,
    ytd-primetime-promo-renderer {
      display: none !important;
    }

    /* ホームのスポンサータイル */
    ytd-rich-item-renderer:has(ytd-ad-slot-renderer),
    ytd-rich-item-renderer:has([is-ad]),
    ytd-rich-item-renderer[is-ad],
    ytd-rich-section-renderer:has(ytd-ad-slot-renderer),
    ytd-rich-section-renderer:has(ytd-statement-banner-renderer) {
      display: none !important;
    }

    /* 検索結果の広告 */
    ytd-search ytd-promoted-sparkles-web-renderer,
    ytd-search ytd-promoted-sparkles-text-search-renderer,
    ytd-search ytd-ad-slot-renderer {
      display: none !important;
    }

    /* プロモーションシェルフ */
    ytd-brand-video-shelf-renderer,
    ytd-brand-video-singleton-renderer {
      display: none !important;
    }
  ` : '';

  styleElement.textContent = `
    ${adsStyle}
    ${channelsStyle}
    ${chaptersStyle}

    /* ===== ショート関連を完全に非表示 ===== */

    /* ホームのショートセクション全体を非表示 */
    ytd-rich-shelf-renderer[is-shorts],
    ytd-rich-section-renderer[is-shorts],
    ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts]),
    ytd-rich-section-renderer:has([is-shorts]),
    ytd-reel-shelf-renderer,
    ytd-shorts-shelf-renderer {
      display: none !important;
    }

    /* ショートを含むアイテムを非表示 */
    ytd-rich-item-renderer:has(ytm-shorts-lockup-view-model),
    ytd-rich-item-renderer:has(a[href*="/shorts/"]),
    ytd-rich-item-renderer[is-shorts],
    ytd-rich-item-renderer[is-short] {
      display: none !important;
    }

    /* ===== ホーム画面用スタイル ===== */

    /* ホームページのメイングリッド */
    ytd-rich-grid-renderer {
      --ytd-rich-grid-items-per-row: ${homeColumns} !important;
      --ytd-rich-grid-item-max-width: 100% !important;
      --ytd-rich-grid-item-min-width: 0 !important;
    }

    ytd-rich-grid-renderer #contents.ytd-rich-grid-renderer {
      display: grid !important;
      grid-template-columns: repeat(${homeColumns}, minmax(0, 1fr)) !important;
      gap: 24px 16px !important;
      padding: 0 24px !important;
    }

    /* 通常の動画アイテム */
    ytd-rich-item-renderer {
      width: 100% !important;
      max-width: none !important;
      min-width: 0 !important;
      margin: 0 !important;
      padding-bottom: 8px !important;
    }

    ytd-rich-item-renderer #content {
      width: 100% !important;
    }

    /* サムネイルのサイズを固定 */
    ytd-rich-item-renderer ytd-thumbnail,
    ytd-rich-item-renderer #thumbnail {
      width: 100% !important;
      aspect-ratio: 16 / 9 !important;
    }

    ytd-rich-item-renderer ytd-thumbnail #thumbnail {
      width: 100% !important;
      height: 100% !important;
    }

    ytd-rich-item-renderer ytd-thumbnail img {
      width: 100% !important;
      height: 100% !important;
      object-fit: cover !important;
    }

    /* メタデータ部分 */
    ytd-rich-item-renderer #meta,
    ytd-rich-item-renderer #details {
      width: 100% !important;
    }

    ytd-rich-grid-row {
      display: contents !important;
    }

    /* チャンネルページのグリッド */
    ytd-grid-renderer #items.ytd-grid-renderer {
      display: grid !important;
      grid-template-columns: repeat(${homeColumns}, minmax(0, 1fr)) !important;
      gap: 24px 16px !important;
      padding: 0 24px !important;
    }

    ytd-grid-video-renderer {
      width: 100% !important;
      max-width: none !important;
      min-width: 0 !important;
      padding-bottom: 8px !important;
    }

    ytd-grid-video-renderer ytd-thumbnail {
      width: 100% !important;
      aspect-ratio: 16 / 9 !important;
    }

    /* サブスクリプション・トレンドページ */
    ytd-shelf-renderer ytd-grid-renderer #items {
      display: grid !important;
      grid-template-columns: repeat(${homeColumns}, minmax(0, 1fr)) !important;
      gap: 24px 16px !important;
    }

    /* ===== 検索結果用スタイル ===== */

    ytd-search ytd-item-section-renderer #contents {
      display: grid !important;
      grid-template-columns: repeat(${searchColumns}, minmax(0, 1fr)) !important;
      gap: 24px 16px !important;
      padding: 0 24px !important;
    }

    ytd-search ytd-video-renderer,
    ytd-search ytd-channel-renderer,
    ytd-search ytd-playlist-renderer {
      width: 100% !important;
      max-width: none !important;
      min-width: 0 !important;
      flex-direction: column !important;
    }

    ytd-search ytd-video-renderer #dismissible {
      flex-direction: column !important;
      width: 100% !important;
    }

    ytd-search ytd-video-renderer ytd-thumbnail {
      width: 100% !important;
      max-width: none !important;
      min-width: 0 !important;
      aspect-ratio: 16 / 9 !important;
    }

    ytd-search ytd-video-renderer #thumbnail {
      width: 100% !important;
      max-width: none !important;
    }

    ytd-search ytd-video-renderer #meta {
      width: 100% !important;
      padding: 12px 0 0 0 !important;
    }

    /* 検索結果のショートも非表示 */
    ytd-search ytd-reel-shelf-renderer,
    ytd-search ytd-video-renderer:has(a[href*="/shorts/"]),
    ytd-search grid-shelf-view-model,
    ytd-search ytd-item-section-renderer:has(grid-shelf-view-model) {
      display: none !important;
    }

    /* ===== 共通スタイル ===== */

    /* コンパクト表示の調整 */
    ytd-rich-grid-slim-media {
      width: 100% !important;
      min-width: 0 !important;
    }
  `;
}

// グリッドスタイルを削除
function removeGridStyle() {
  if (styleElement) {
    styleElement.remove();
    styleElement = null;
  }
}

// メッセージを受信
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'updateGrid') {
    init();
  }
  return true;
});

// ストレージの変更を監視
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync') {
    init();
  }
});

// URL変更を監視（YouTubeはSPA）
let lastUrl = location.href;
const urlObserver = new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    // ページ遷移時に再適用
    setTimeout(init, 100);
  }
});

// 初期化実行
init();

// DOM変更を監視
urlObserver.observe(document.body, {
  childList: true,
  subtree: true
});

// ページ遷移イベントも監視
window.addEventListener('yt-navigate-finish', () => {
  setTimeout(init, 100);
});
