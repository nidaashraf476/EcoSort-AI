const fileInput = document.getElementById("file-input");
const btnUploadMode = document.getElementById("btn-upload-mode");
const btnCameraMode = document.getElementById("btn-camera-mode");
const uploadBox = document.getElementById("upload-box");
const cameraBox = document.getElementById("camera-box");
const videoPreview = document.getElementById("video-preview");
const btnCapture = document.getElementById("btn-capture");
const canvasCapture = document.getElementById("canvas-capture");

const previewContainer = document.getElementById("preview-container");
const imagePreview = document.getElementById("image-preview");
const btnAnalyze = document.getElementById("btn-analyze");
const loadingBox = document.getElementById("loading-box");
const errorBox = document.getElementById("error-box");

const resultEmpty = document.getElementById("result-empty");
const resultCard = document.getElementById("result-card");
const resCategory = document.getElementById("res-category");
const resItemName = document.getElementById("res-item-name");
const resBin = document.getElementById("res-bin");
const resImpact = document.getElementById("res-impact");
const resSteps = document.getElementById("res-steps");
const resUpcycle = document.getElementById("res-upcycle");

const statScans = document.getElementById("stat-scans");
const statCo2 = document.getElementById("stat-co2");
const recentList = document.getElementById("recent-list");

let selectedBlob = null;
let cameraStream = null;

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove("hidden");
}

function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("hidden");
}

function setSelectedImage(blob, dataUrl) {
  selectedBlob = blob;
  imagePreview.src = dataUrl;
  previewContainer.classList.remove("hidden");
  clearError();
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
  }
}

btnUploadMode.addEventListener("click", () => {
  stopCamera();
  cameraBox.classList.add("hidden");
  uploadBox.classList.remove("hidden");
  btnUploadMode.className = "py-2.5 px-3 rounded-xl text-sm font-medium bg-emerald-600 text-white shadow-sm cursor-pointer";
  btnCameraMode.className = "py-2.5 px-3 rounded-xl text-sm font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer";
});

btnCameraMode.addEventListener("click", async () => {
  clearError();
  uploadBox.classList.add("hidden");
  cameraBox.classList.remove("hidden");
  btnCameraMode.className = "py-2.5 px-3 rounded-xl text-sm font-medium bg-emerald-600 text-white shadow-sm cursor-pointer";
  btnUploadMode.className = "py-2.5 px-3 rounded-xl text-sm font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 cursor-pointer";

  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false,
    });
    videoPreview.srcObject = cameraStream;
  } catch (err) {
    showError("Unable to access the camera. Please use the Upload Image option instead.");
  }
});

btnCapture.addEventListener("click", () => {
  if (!videoPreview.videoWidth) return;
  canvasCapture.width = videoPreview.videoWidth;
  canvasCapture.height = videoPreview.videoHeight;
  const ctx = canvasCapture.getContext("2d");
  ctx.drawImage(videoPreview, 0, 0);
  const dataUrl = canvasCapture.toDataURL("image/jpeg", 0.9);
  canvasCapture.toBlob((blob) => {
    if (blob) setSelectedImage(blob, dataUrl);
  }, "image/jpeg", 0.9);
});

fileInput.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    setSelectedImage(file, reader.result);
  };
  reader.readAsDataURL(file);
});

btnAnalyze.addEventListener("click", async () => {
  if (!selectedBlob) {
    showError("Please select or capture an image first.");
    return;
  }

  clearError();
  loadingBox.classList.remove("hidden");
  btnAnalyze.disabled = true;

  const formData = new FormData();
  formData.append("file", selectedBlob, "waste-item.jpg");

  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.detail || "Could not complete the analysis.");
    }

    renderResult(data);
    await loadStats();
  } catch (err) {
    showError(err.message);
  } finally {
    loadingBox.classList.add("hidden");
    btnAnalyze.disabled = false;
  }
});

function renderResult(data) {
  resultEmpty.classList.add("hidden");
  resultCard.classList.remove("hidden");

  resCategory.textContent = data.category;
  resItemName.textContent = data.item_name;
  resBin.textContent = data.bin_color;
  resImpact.textContent = `${data.impact_summary} (Estimated CO₂ saved: ${data.co2_saved_kg} kg)`;

  resSteps.innerHTML = data.disposal_steps.map((s) => `<li>${s}</li>`).join("");
  resUpcycle.innerHTML = data.upcycle_ideas.map((u) => `<li>${u}</li>`).join("");
}

async function loadStats() {
  try {
    const res = await fetch("/api/stats");
    const data = await res.json();

    statScans.textContent = data.total_scans;
    statCo2.textContent = `${Number(data.total_co2_kg).toFixed(2)} kg`;

    if (!data.recent_scans || data.recent_scans.length === 0) {
      recentList.innerHTML = `<p class="text-slate-400 py-2">No scans yet. Upload an item image to get started.</p>`;
      return;
    }

    recentList.innerHTML = data.recent_scans
      .map(
        (item) => `
        <div class="py-2.5 flex items-center justify-between gap-3">
          <div>
            <p class="font-medium text-slate-800">${item.item_name}</p>
            <p class="text-xs text-slate-500">${item.category} • ${item.bin_color}</p>
          </div>
          <div class="text-right">
            <span class="text-xs font-semibold text-emerald-700">+${item.co2_saved_kg} kg CO₂</span>
            <p class="text-[11px] text-slate-400">${item.created_at}</p>
          </div>
        </div>
      `
      )
      .join("");
  } catch (err) {
    recentList.innerHTML = `<p class="text-red-500 py-2">Failed to load stats.</p>`;
  }
}

loadStats();