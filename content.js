chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_TIME") {
    const v = document.querySelector("video");
    sendResponse({ time: v ? Math.floor(v.currentTime) : 0, title: document.title.replace(" - YouTube",""), url: location.href });
  }
  if (msg.type === "SEEK") {
    const v = document.querySelector("video");
    if (v) { v.currentTime = msg.time; v.play(); }
    sendResponse({ ok: true });
  }
  return true;
});
