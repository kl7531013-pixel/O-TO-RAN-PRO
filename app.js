
"use strict";

/* =================================
   O TO RAN PRO
   Main Application Controller
================================= */

const $ = (id) => document.getElementById(id);

const video = $("videoPreview");

let selectedVideo = null;
let videoURL = null;
let subtitleContent = "";
let chunks = [];

/* ---------- STATUS ---------- */

function setStatus(id, message) {
  const element = $(id);
  if (element) element.textContent = message;
}

/* ---------- VIDEO UPLOAD ---------- */

$("videoFile")?.addEventListener("change", (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  if (!file.type.startsWith("video/")) {
    alert("សូមជ្រើសរើសឯកសារវីដេអូ!");
    return;
  }

  if (videoURL) URL.revokeObjectURL(videoURL);

  selectedVideo = file;
  videoURL = URL.createObjectURL(file);

  video.src = videoURL;
  video.load();

  setStatus(
    "subtitleStatus",
    "បានជ្រើសរើសវីដេអូ៖ " + file.name
  );
});

video?.addEventListener("loadedmetadata", () => {
  const duration = video.duration;

  $("startTime").value = 0;
  $("endTime").value = Math.floor(duration);

  setStatus(
    "processStatus",
    "វីដេអូរួចរាល់។ រយៈពេល៖ " +
    formatTime(duration)
  );
});

/* ---------- TIME FORMAT ---------- */

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "00:00";

  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);

  return (
    String(minutes).padStart(2, "0") +
    ":" +
    String(secs).padStart(2, "0")
  );
}

/* ---------- VIDEO CONTROLS ---------- */

$("playBtn")?.addEventListener("click", () => {
  if (!video.src) {
    alert("សូមដាក់វីដេអូជាមុន!");
    return;
  }

  if (video.paused) {
    video.play();
  } else {
    video.pause();
  }
});

$("backBtn")?.addEventListener("click", () => {
  if (video.src) {
    video.currentTime = Math.max(
      0,
      video.currentTime - 1
    );
  }
});

$("forwardBtn")?.addEventListener("click", () => {
  if (video.src) {
    video.currentTime = Math.min(
      video.duration,
      video.currentTime + 1
    );
  }
});

video?.addEventListener("play", () => {
  $("playBtn").textContent = "⏸ ផ្អាក";
});

video?.addEventListener("pause", () => {
  $("playBtn").textContent = "▶ ចាក់វីដេអូ";
});

/* ---------- VIDEO CHUNKS ---------- */

$("splitBtn")?.addEventListener("click", () => {
  if (!selectedVideo || !Number.isFinite(video.duration)) {
    alert("សូមជ្រើសរើសវីដេអូជាមុន!");
    return;
  }

  const duration = Number($("chunkDuration").value);

  const start = Math.max(
    0,
    Number($("startTime").value) || 0
  );

  const end = Math.min(
    video.duration,
    Number($("endTime").value) || video.duration
  );

  if (end <= start) {
    alert("ពេលបញ្ចប់ត្រូវធំជាងពេលចាប់ផ្ដើម!");
    return;
  }

  chunks = [];

  for (let time = start; time < end; time += duration) {
    chunks.push({
      number: chunks.length + 1,
      start: time,
      end: Math.min(time + duration, end)
    });
  }

  const list = $("chunkList");
  list.innerHTML = "";

  chunks.forEach((chunk) => {
    const item = document.createElement("span");

    item.textContent =
      "ផ្នែក " + chunk.number +
      " | " + formatTime(chunk.start) +
      " - " + formatTime(chunk.end);

    item.addEventListener("click", () => {
      video.currentTime = chunk.start;
      video.pause();
    });

    list.appendChild(item);
  });

  setStatus(
    "processStatus",
    "បានរៀបចំ " + chunks.length +
    " ផ្នែក។ ការកាត់ MP4 ពិតត្រូវការ FFmpeg Server។"
  );
});

/* ---------- KHMER SUBTITLE ---------- */

$("subtitleBtn")?.addEventListener("click", () => {
  const text = $("khmerText").value.trim();

  if (!text) {
    alert("សូមបញ្ចូលអត្ថបទខ្មែរ!");
    return;
  }

  const overlay = $("khmerOverlay");

  overlay.textContent = text;

  setStatus(
    "subtitleStatus",
    "បានបង្ហាញអក្សរខ្មែរលើ Preview។"
  );
});

/* ---------- SRT UPLOAD ---------- */

$("srtFile")?.addEventListener("change", async (event) => {
  const file = event.target.files?.[0];

  if (!file) return;

  try {
    subtitleContent = await file.text();

    setStatus(
      "subtitleStatus",
      "បានអានឯកសារ Subtitle៖ " +
      file.name +
      " (" + subtitleContent.length +
      " តួអក្សរ)"
    );
  } catch (error) {
    setStatus(
      "subtitleStatus",
      "មិនអាចអានឯកសារ Subtitle បានទេ។"
    );
  }
});

/* ---------- VIDEO TITLE ---------- */

$("titleBtn")?.addEventListener("click", () => {
  const title = $("titleInput").value.trim();

  if (!title) {
    alert("សូមបញ្ចូលចំណងជើងរឿង!");
    return;
  }

  const overlay = $("videoTitle");

  overlay.textContent = title;

  const position = $("titlePosition").value;

  overlay.style.textAlign = position;
  overlay.style.left = position === "left" ? "4%" : "4%";
  overlay.style.right = "4%";

  setStatus(
    "processStatus",
    "បានដាក់ចំណងជើងលើ Preview។"
  );
});

/* ---------- BLUR SETTINGS ---------- */

function updateBlur() {
  const overlay = $("blurOverlay");

  const mode = $("blurMode").value;
  const level = Number($("blurLevel").value);
  const y = Number($("blurY").value);
  const width = Number($("blurWidth").value);
  const height = Number($("blurHeight").value);

  overlay.style.top = y + "%";
  overlay.style.width = width + "%";
  overlay.style.height = height + "%";
  overlay.style.left = ((100 - width) / 2) + "%";

  if (mode === "solid") {
    overlay.style.backdropFilter = "none";
    overlay.style.background = "#080808";
  } else {
    overlay.style.backdropFilter =
      "blur(" + (level / 5) + "px)";

    overlay.style.background =
      "rgba(255,255,255,0.30)";
  }
}

[
  "blurMode",
  "blurLevel",
  "blurY",
  "blurWidth",
  "blurHeight"
].forEach((id) => {
  $(id)?.addEventListener("input", updateBlur);
});

$("blurBtn")?.addEventListener("click", () => {
  if (!selectedVideo) {
    alert("សូមដាក់វីដេអូជាមុន!");
    return;
  }

  updateBlur();

  $("blurOverlay").style.display = "block";

  setStatus(
    "processStatus",
    "បានកំណត់តំបន់ព្រិល Preview។ " +
    "ការចាប់អក្សរចិន និងអង់គ្លេសដោយ OCR " +
    "ត្រូវការភ្ជាប់ AI Server។"
  );
});

/* ---------- API KEY INPUTS ---------- */

$("addKeyBtn")?.addEventListener("click", () => {
  const input = document.createElement("input");

  input.type = "password";
  input.className = "apiKey";
  input.placeholder = "Gemini API Key បន្ថែម";

  $("keyList").appendChild(input);
});

$("saveKeysBtn")?.addEventListener("click", () => {
  alert(
    "សុវត្ថិភាព៖ កុំរក្សាទុក API Key នៅក្នុង Browser។ " +
    "សូមកំណត់ Keys ជា Environment Variables នៅ Server។"
  );
});

/* ---------- AI TRANSLATION ---------- */

$("processBtn")?.addEventListener("click", () => {
  if (!selectedVideo) {
    alert("សូមដាក់វីដេអូជាមុន!");
    return;
  }

  setStatus(
    "processStatus",
    "Backend មិនទាន់ភ្ជាប់ទេ។ " +
    "ត្រូវភ្ជាប់ OCR, Speech Recognition, " +
    "Khmer Translation, Khmer TTS និង FFmpeg។"
  );

  setStatus(
    "voiceStatus",
    "រង់ចាំការភ្ជាប់ប្រព័ន្ធ Khmer Voice Cover។"
  );
});

/* ---------- VOICE COVER ---------- */

$("voiceBtn")?.addEventListener("click", () => {
  if (!selectedVideo) {
    alert("សូមជ្រើសរើសវីដេអូជាមុន!");
    return;
  }

  const voice = $("voiceType").value;

  setStatus(
    "voiceStatus",
    "បានជ្រើសរើសសំឡេងខ្មែរ " +
    (voice === "male" ? "ប្រុស" : "ស្រី") +
    "។ ត្រូវភ្ជាប់ Khmer TTS Server ដើម្បីបង្កើតសំឡេងពិត។"
  );
});

/* ---------- EXPORT ---------- */

$("downloadBtn")?.addEventListener("click", () => {
  alert(
    "មិនទាន់មាន MP4 នាំចេញទេ។ " +
    "សូមភ្ជាប់ Render Server ជាមុន។"
  );
});

/* ---------- INITIALIZE ---------- */

updateBlur();

console.log("O TO RAN PRO initialized successfully.");
