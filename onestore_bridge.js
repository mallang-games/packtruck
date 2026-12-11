// 원스토어 H5 Game SDK 연동 (원스토어 앱 안에서만 동작, 일반 브라우저에서는 아무것도 하지 않음)
import { createSDK } from "https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js";

const sdk = createSDK();
const W = window;
let ready = false, started = false;

function audioCtx() { try { return W.__packtruckAudio && W.__packtruckAudio.ctx; } catch (e) { return null; } }
function audioTag() { try { return W.__packtruckAudio && W.__packtruckAudio.tag; } catch (e) { return null; } }

sdk.on("pause", function () {
  const c = audioCtx(); if (c && c.state === "running") c.suspend();
  const t = audioTag(); if (t && !t.paused) { try { t.pause(); } catch (e) {} }
});
sdk.on("resume", function () {
  const c = audioCtx(); if (c && c.state === "suspended") c.resume();
  const t = audioTag(); if (t) { try { t.play(); } catch (e) {} }
});
sdk.on("exit", function () { /* 진행 상황은 게임이 매 판 localStorage에 저장함 */ });
sdk.onBackPressed(function () { return false; });

function tryStart() {
  if (!ready || started || !W.__godotLoaded) return;
  started = true;
  sdk.setLoadingProgress(100);
  sdk.startGameAsync().catch(function (e) { console.warn("onestore startGameAsync", e && e.reason); });
}

W.__osProgress = function (cur, total) {
  if (ready && total > 0) sdk.setLoadingProgress(Math.min(99, Math.floor(cur / total * 100)));
};
W.__osStart = function () { W.__godotLoaded = true; tryStart(); };

sdk.initializeAsync().then(function (info) {
  if (info && info.err) return; // 일반 브라우저
  ready = true;
  W.__onestore = { sdk: sdk, info: info };
  tryStart();
}).catch(function (e) { console.warn("onestore initializeAsync", e && e.reason); });
