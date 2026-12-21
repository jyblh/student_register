/* NTUT 116 年春季企業說明會：四個 HTML 均讀取本檔案。
 * 只放公開資訊；禁止在這裡填 SCANNER_KEY、ADMIN_KEY 或學生個資。
 */
window.NTUT_CONFIG = Object.freeze({
  GAS_URL: "https://script.google.com/macros/s/AKfycbwtk7eqeeZBQUwF5uQYW--mZP4hNmmw-28_UXjq92UtOk-OOPUfMbrNS7AQCGmx9Kdy/exec", // 貼上測試 GAS 網頁應用程式 /exec 網址，正式上線再改為正式網址
  BANNER_URL: "https://drive.google.com/file/d/13139EMvcXjIVudFHEYOU2KxSIz0E9SqL/view?usp=sharing", // 選填：正式春季主視覺 HTTPS 圖片網址；留空使用文字版 Banner
  EVENT_DATE: "", // 選填：例如正式活動起訖日期；留空由目前開放的場次顯示日期
  VENUE: "第六教學大樓－國際會議廳",
  LINE_URL: "https://line.me/R/ti/p/@ntutjob"
});

// 學生頁及管理頁共用請求函式。掃描器因離線與逾時處理另有自己的請求邏輯。
window.NTUT_API = Object.freeze({
  async request(action, payload = {}, options = {}) {
    const url = String(window.NTUT_CONFIG.GAS_URL || "").trim();
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec\/?$/.test(url))
      throw Object.assign(new Error("尚未設定 GAS 網址，請通知系統管理員。"), { local: true });
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), options.timeout || 60000);
    try {
      const get = options.get === true;
      const response = await fetch(get ? url + "?action=" + encodeURIComponent(action) + "&t=" + Date.now() : url,
        get ? { signal: abort.signal, cache: "no-store" } :
        { method: "POST", body: JSON.stringify({ ...payload, action }), signal: abort.signal, cache: "no-store" });
      if (!response.ok) throw new Error("連線失敗（HTTP " + response.status + "）。");
      let data;
      try { data = await response.json(); } catch (_) { throw new Error("服務回應異常，請確認 GAS 部署權限。"); }
      if (!data || data.ok !== true) throw Object.assign(new Error(data?.message || "服務暫時無法處理。"), { server: true });
      return data;
    } catch (error) {
      if (error.name === "AbortError") throw new Error("服務回應逾時，請稍後再確認。");
      throw error;
    } finally { clearTimeout(timer); }
  }
});
