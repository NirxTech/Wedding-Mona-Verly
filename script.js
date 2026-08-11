import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  serverTimestamp 
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

/* =========================================================
   FIREBASE CONFIGURATION
========================================================= */

const firebaseConfig = {
  apiKey: "AIzaSyAAHGsSX0JywRmX6A_EQQOA5ldbk-SRq24",
  authDomain: "undangan-mona-verly-8b00f.firebaseapp.com",
  projectId: "undangan-mona-verly-8b00f",
  storageBucket: "undangan-mona-verly-8b00f.firebasestorage.app",
  messagingSenderId: "525235758998",
  appId: "1:525235758998:web:3890c7f27bf150361edfb7"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

/* =========================================================
   USER CREATOR TOKEN & OWNERSHIP
========================================================= */

const USER_TOKEN_KEY = "mona_verly_user_token_v1";
const MY_WISHES_KEY = "mona_verly_my_wishes_ids_v1";

function getUserToken() {
  let token = localStorage.getItem(USER_TOKEN_KEY);
  if (!token) {
    token = "usr_" + Date.now() + "_" + Math.random().toString(36).substring(2, 9);
    localStorage.setItem(USER_TOKEN_KEY, token);
  }
  return token;
}

const myUserToken = getUserToken();

function isWishOwner(item) {
  if (item.creatorId && item.creatorId === myUserToken) return true;
  try {
    const myIds = JSON.parse(localStorage.getItem(MY_WISHES_KEY) || "[]");
    return Array.isArray(myIds) && myIds.includes(item.id);
  } catch (e) {
    return false;
  }
}

function recordMyWishId(wishId) {
  try {
    const myIds = JSON.parse(localStorage.getItem(MY_WISHES_KEY) || "[]");
    if (!myIds.includes(wishId)) {
      myIds.push(wishId);
      localStorage.setItem(MY_WISHES_KEY, JSON.stringify(myIds));
    }
  } catch (e) {}
}

function removeMyWishId(wishId) {
  try {
    const myIds = JSON.parse(localStorage.getItem(MY_WISHES_KEY) || "[]");
    const filtered = myIds.filter(id => id !== wishId);
    localStorage.setItem(MY_WISHES_KEY, JSON.stringify(filtered));
  } catch (e) {}
}


/* =========================================================
   CONFIGURATION
========================================================= */

const WEDDING_DATE = new Date("2026-08-28T08:00:00+07:00").getTime();

const ACCOUNT_NUMBER = "548001026568538";

const STORAGE_KEY = "mona_verly_wishes_v1";
const GUEST_KEY = "mona_verly_guest_v1";

/*
  Audio is intentionally handled defensively.
  If a real MP3 URL is later supplied to #bgMusic, the same
  controller will automatically handle autoplay restrictions,
  play/pause state and browser errors.
*/
const AUDIO_SOURCE = "Song.mp3";


/* =========================================================
   DOM
========================================================= */

const openingGate = document.getElementById("openingGate");
const mainContent = document.getElementById("mainContent");

const guestNameInput = document.getElementById("guestName");
const guestLabel = document.getElementById("guestLabel");
const openInvitation = document.getElementById("openInvitation");

const heroGuestName = document.getElementById("heroGuestName");

const musicToggle = document.getElementById("musicToggle");
const musicIcon = document.getElementById("musicIcon");
const bgMusic = document.getElementById("bgMusic");

const backTop = document.getElementById("backTop");

const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");

const copyAccount = document.getElementById("copyAccount");

const wishForm = document.getElementById("wishForm");
const wishName = document.getElementById("wishName");
const attendance = document.getElementById("attendance");
const wishMessage = document.getElementById("wishMessage");
const wishList = document.getElementById("wishList");

const daysEl = document.getElementById("days");
const hoursEl = document.getElementById("hours");
const minutesEl = document.getElementById("minutes");
const secondsEl = document.getElementById("seconds");


/* =========================================================
   UTILITY
========================================================= */

function showToast(message) {
  if (!toast || !toastMessage) return;

  toastMessage.textContent = message;
  toast.classList.add("is-visible");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2600);
}


function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}


/* =========================================================
   GUEST NAME
========================================================= */

function updateGuestName(value) {
  const name = value !== undefined ? value : (guestNameInput?.value.trim() || wishName?.value.trim() || "");

  if (heroGuestName) {
    heroGuestName.textContent = name || "Nama Tamu";
  }

  if (guestNameInput && guestNameInput.value !== name) {
    guestNameInput.value = name;
  }

  if (wishName && wishName.value !== name) {
    wishName.value = name;
  }

  if (guestLabel) {
    const hasValue = (guestNameInput?.value.trim().length || 0) > 0;
    guestLabel.style.transform = hasValue
      ? "translateY(-8px) scale(.9)"
      : "translateY(0) scale(1)";
    guestLabel.style.transformOrigin = "left top";
  }
}


function saveGuestName(value) {
  const name = value !== undefined ? value : (guestNameInput?.value.trim() || wishName?.value.trim() || "");

  if (!name) {
    localStorage.removeItem(GUEST_KEY);
    return;
  }

  localStorage.setItem(GUEST_KEY, name);
}


function loadGuestName() {
  const urlParams = new URLSearchParams(window.location.search);
  const urlName = urlParams.get("to") || urlParams.get("n") || urlParams.get("nama") || urlParams.get("guest");

  const savedName = urlName ? urlName.trim() : localStorage.getItem(GUEST_KEY);

  if (!savedName) return;

  updateGuestName(savedName);
  saveGuestName(savedName);
}


guestNameInput?.addEventListener("input", () => {
  const val = guestNameInput.value;
  if (wishName) {
    wishName.value = val;
  }
  updateGuestName(val.trim());
  saveGuestName(val.trim());
});

wishName?.addEventListener("input", () => {
  const val = wishName.value;
  if (guestNameInput) {
    guestNameInput.value = val;
  }
  updateGuestName(val.trim());
  saveGuestName(val.trim());
});


/* =========================================================
   OPEN INVITATION
========================================================= */

openInvitation?.addEventListener("click", async () => {

  const guest = guestNameInput?.value.trim();

  if (!guest) {
    guestNameInput?.focus();
    showToast("Silakan tuliskan nama tamu terlebih dahulu.");
    return;
  }

  saveGuestName();
  updateGuestName();

  /*
    Autoplay is attempted directly within the user gesture callback context
    to ensure browser audio policies allow immediate playback.
  */
  attemptAudioPlayback();

  openingGate.classList.add("is-opening");

  setTimeout(() => {
    openingGate.style.display = "none";
    mainContent.classList.remove("hidden");

    musicToggle?.classList.remove("hidden");
    musicToggle?.classList.add("flex");

    document.body.style.overflowY = "auto";

    observeAnimatedSections();

  }, 850);
});


/* =========================================================
   INITIAL PAGE STATE
========================================================= */

document.body.style.overflowY = "hidden";

loadGuestName();


/* =========================================================
   COUNTDOWN
========================================================= */

function pad(number) {
  return String(Math.max(0, number)).padStart(2, "0");
}


function updateCountdown() {

  const now = Date.now();
  const difference = WEDDING_DATE - now;

  if (difference <= 0) {

    daysEl.textContent = "00";
    hoursEl.textContent = "00";
    minutesEl.textContent = "00";
    secondsEl.textContent = "00";

    return;
  }

  const totalSeconds = Math.floor(difference / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  daysEl.textContent = pad(days);
  hoursEl.textContent = pad(hours);
  minutesEl.textContent = pad(minutes);
  secondsEl.textContent = pad(seconds);
}

updateCountdown();
setInterval(updateCountdown, 1000);


/* =========================================================
   STAGGERED INTERSECTION OBSERVER
   Every .fade-item inside an entering section receives
   a 150ms delay from the previous element.
========================================================= */

let staggerObserver;


function observeAnimatedSections() {

  const items = document.querySelectorAll(".fade-item");

  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {

    items.forEach(item => {
      item.classList.add("is-visible");
    });

    return;
  }

  staggerObserver = new IntersectionObserver(
    entries => {

      entries.forEach(entry => {

        if (!entry.isIntersecting) return;

        const section =
          entry.target.closest("section, footer") ||
          entry.target.parentElement;

        const children = section
          ? [...section.querySelectorAll(".fade-item")]
          : [entry.target];

        children.forEach((child, index) => {

          /*
            Explicit 150ms stagger.
            CSS transition remains responsible for the actual
            fade/transform interpolation.
          */

          child.style.transitionDelay = `${index * 150}ms`;

          requestAnimationFrame(() => {
            child.classList.add("is-visible");
          });
        });

        staggerObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -8% 0px"
    }
  );


  /*
    Observe only the first fade item of each logical section.
    This prevents multiple observers from restarting the
    stagger sequence.
  */

  const sections = document.querySelectorAll("section, footer");

  sections.forEach(section => {

    const firstItem = section.querySelector(".fade-item");

    if (!firstItem) return;

    staggerObserver.observe(firstItem);
  });
}


/* =========================================================
   COPY ACCOUNT NUMBER
========================================================= */

copyAccount?.addEventListener("click", async () => {

  try {

    if (navigator.clipboard && window.isSecureContext) {

      await navigator.clipboard.writeText(ACCOUNT_NUMBER);

    } else {

      const temporaryInput = document.createElement("textarea");

      temporaryInput.value = ACCOUNT_NUMBER;
      temporaryInput.style.position = "fixed";
      temporaryInput.style.opacity = "0";

      document.body.appendChild(temporaryInput);

      temporaryInput.focus();
      temporaryInput.select();

      document.execCommand("copy");

      temporaryInput.remove();
    }

    showToast("Nomor rekening berhasil disalin.");

  } catch (error) {

    showToast("Nomor rekening: 5480 0102 6568 538");

  }
});


/* =========================================================
   AUDIO CONTROLLER
========================================================= */

let audioReady = false;


function configureAudio() {

  if (!bgMusic) return;

  if (!AUDIO_SOURCE) {

    audioReady = false;
    musicToggle?.setAttribute("aria-disabled", "true");

    return;
  }

  bgMusic.src = AUDIO_SOURCE;
  bgMusic.load();

  audioReady = true;
}


async function attemptAudioPlayback() {

  if (!bgMusic || !audioReady) {
    return;
  }

  try {

    bgMusic.volume = 0.38;

    await bgMusic.play();

    setMusicPlayingState(true);

  } catch (error) {

    /*
      Autoplay blocked:
      the button remains usable and the user can manually
      start audio later.
    */

    setMusicPlayingState(false);

  }
}


function setMusicPlayingState(isPlaying) {

  if (!musicToggle) return;

  musicToggle.classList.toggle("is-playing", isPlaying);

  if (musicIcon) {
    musicIcon.textContent = isPlaying ? "Ⅱ" : "♫";
  }

  musicToggle.setAttribute(
    "aria-label",
    isPlaying ? "Matikan musik" : "Putar musik"
  );
}


musicToggle?.addEventListener("click", async () => {

  if (!audioReady) {

    showToast("Musik belum tersedia pada konfigurasi undangan.");
    return;

  }

  if (bgMusic.paused) {

    try {

      await bgMusic.play();

      setMusicPlayingState(true);

    } catch (error) {

      showToast("Browser memblokir pemutaran musik.");

    }

  } else {

    bgMusic.pause();

    setMusicPlayingState(false);
  }
});


bgMusic?.addEventListener("ended", () => {
  setMusicPlayingState(false);
});


bgMusic?.addEventListener("error", () => {

  audioReady = false;
  setMusicPlayingState(false);

});


/* Auto-pause when user switches tab or leaves Chrome app */
let wasPlayingBeforeHide = false;

document.addEventListener("visibilitychange", () => {
  if (!bgMusic || !audioReady) return;

  if (document.hidden) {
    if (!bgMusic.paused) {
      wasPlayingBeforeHide = true;
      bgMusic.pause();
      setMusicPlayingState(false);
    }
  } else {
    if (wasPlayingBeforeHide) {
      wasPlayingBeforeHide = false;
      attemptAudioPlayback();
    }
  }
});

window.addEventListener("blur", () => {
  if (!bgMusic || !audioReady) return;

  if (!bgMusic.paused) {
    wasPlayingBeforeHide = true;
    bgMusic.pause();
    setMusicPlayingState(false);
  }
});

window.addEventListener("focus", () => {
  if (!bgMusic || !audioReady) return;

  if (wasPlayingBeforeHide && !document.hidden) {
    wasPlayingBeforeHide = false;
    attemptAudioPlayback();
  }
});


configureAudio();


/* =========================================================
   RSVP + FIREBASE FIRESTORE
========================================================= */

let editingWishId = null;
const wishSubmitBtn = wishForm?.querySelector("button[type='submit']");
let defaultBtnText = wishSubmitBtn ? wishSubmitBtn.textContent : "Kirim Ucapan";

function setEditingState(wishData) {
  if (!wishSubmitBtn) return;

  if (wishData) {
    editingWishId = wishData.id;
    wishSubmitBtn.textContent = "Simpan Perubahan";
    
    let cancelBtn = document.getElementById("cancelEditBtn");
    if (!cancelBtn && wishForm) {
      cancelBtn = document.createElement("button");
      cancelBtn.id = "cancelEditBtn";
      cancelBtn.type = "button";
      cancelBtn.className = "mt-3 w-full border border-[#9d5260] bg-transparent py-2 text-[10px] font-semibold uppercase tracking-[.2em] text-[#9d5260] transition hover:bg-[#9d5260] hover:text-white";
      cancelBtn.textContent = "Batal Edit";
      cancelBtn.addEventListener("click", () => setEditingState(null));
      wishForm.appendChild(cancelBtn);
    }
    if (cancelBtn) cancelBtn.style.display = "block";
  } else {
    editingWishId = null;
    wishSubmitBtn.textContent = defaultBtnText;
    const cancelBtn = document.getElementById("cancelEditBtn");
    if (cancelBtn) cancelBtn.style.display = "none";

    // Reset attendance and message
    if (attendance) attendance.value = "";
    if (wishMessage) wishMessage.value = "";
  }
}


function renderWishes(wishes) {
  if (!wishList) return;

  if (!wishes || !wishes.length) {
    wishList.innerHTML = `
      <div class="col-span-full py-10 text-center">
        <p class="font-serif text-sm italic text-[#89666b]">
          Jadilah salah satu yang pertama memberikan doa untuk Mona & Verly.
        </p>
      </div>
    `;
    return;
  }

  wishList.innerHTML = wishes
    .map(item => {
      const safeName = escapeHTML(item.name || "");
      const safeStatus = escapeHTML(item.attendance || "");
      const safeMessage = escapeHTML(item.message || "");
      const isOwner = isWishOwner(item);

      const ownerActions = isOwner ? `
        <div class="wish-actions">
          <button 
            type="button" 
            class="btn-wish-edit" 
            data-id="${item.id}"
            data-name="${safeName}"
            data-status="${safeStatus}"
            data-message="${safeMessage}">
            ✏️ Edit
          </button>
          <button 
            type="button" 
            class="btn-wish-delete" 
            data-id="${item.id}">
            🗑️ Hapus
          </button>
        </div>
      ` : "";

      return `
        <article class="wish-card fade-item is-visible" data-id="${item.id}">
          <p class="wish-name">${safeName}</p>
          <p class="wish-status">${safeStatus}</p>
          <p class="wish-message">${safeMessage}</p>
          ${ownerActions}
        </article>
      `;
    })
    .join("");
}


// Event Delegation for Edit & Delete Buttons
wishList?.addEventListener("click", async event => {
  const editBtn = event.target.closest(".btn-wish-edit");
  const deleteBtn = event.target.closest(".btn-wish-delete");

  if (editBtn) {
    const id = editBtn.dataset.id;
    const name = editBtn.dataset.name;
    const status = editBtn.dataset.status;
    const message = editBtn.dataset.message;

    if (wishName) wishName.value = name;
    if (attendance) attendance.value = status;
    if (wishMessage) wishMessage.value = message;

    setEditingState({ id, name, status, message });

    document.getElementById("rsvp")?.scrollIntoView({ behavior: "smooth" });
    showToast("Silakan perbarui ucapan Anda pada form.");
    return;
  }

  if (deleteBtn) {
    const id = deleteBtn.dataset.id;
    if (confirm("Apakah Anda yakin ingin menghapus ucapan ini?")) {
      try {
        await deleteDoc(doc(db, "wishes", id));
        removeMyWishId(id);
        if (editingWishId === id) {
          setEditingState(null);
        }
        showToast("Ucapan berhasil dihapus.");
      } catch (error) {
        console.error("Firebase delete error:", error);
        showToast("Gagal menghapus ucapan.");
      }
    }
  }
});


wishForm?.addEventListener("submit", async event => {

  event.preventDefault();

  const name = wishName?.value.trim();
  const status = attendance?.value;
  const message = wishMessage?.value.trim();

  if (!name || !status || !message) {
    showToast("Mohon lengkapi nama, kehadiran, dan ucapan.");
    return;
  }

  saveGuestName(name);
  updateGuestName(name);

  wishSubmitBtn?.setAttribute("disabled", "true");

  try {
    if (editingWishId) {
      // UPDATE existing wish
      const wishRef = doc(db, "wishes", editingWishId);
      await updateDoc(wishRef, {
        name,
        attendance: status,
        message,
        updatedAt: serverTimestamp()
      });

      showToast("Ucapan Anda berhasil diperbarui.");
      setEditingState(null);
    } else {
      // ADD new wish
      const docRef = await addDoc(collection(db, "wishes"), {
        name,
        attendance: status,
        message,
        creatorId: myUserToken,
        createdAt: serverTimestamp()
      });

      recordMyWishId(docRef.id);
      showToast("Ucapan berhasil disimpan. Terima kasih.");

      if (attendance) attendance.value = "";
      if (wishMessage) wishMessage.value = "";
      if (wishName) wishName.value = name;
    }
  } catch (error) {
    console.error("Firebase submit error:", error);
    showToast("Gagal mengirim ke server. Periksa koneksi internet.");
  } finally {
    wishSubmitBtn?.removeAttribute("disabled");
  }
});


// Realtime Firebase Listener
function initFirestoreWishes() {
  try {
    const wishesRef = collection(db, "wishes");
    const q = query(wishesRef, orderBy("createdAt", "desc"));

    onSnapshot(q, (snapshot) => {
      const wishes = [];
      snapshot.forEach(docSnap => {
        wishes.push({
          id: docSnap.id,
          ...docSnap.data()
        });
      });
      renderWishes(wishes);
    }, (error) => {
      console.error("Firestore onSnapshot error:", error);
    });
  } catch (err) {
    console.error("Firebase initialization error:", err);
  }
}

initFirestoreWishes();


/* =========================================================
   BACK TO TOP
========================================================= */

window.addEventListener(
  "scroll",
  () => {

    if (!backTop) return;

    const shouldShow = window.scrollY > 650;

    backTop.classList.toggle(
      "hidden",
      !shouldShow
    );

    backTop.classList.toggle(
      "flex",
      shouldShow
    );

  },
  { passive: true }
);


backTop?.addEventListener("click", () => {

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

});


/* =========================================================
   IMAGE ERROR FALLBACK
   Does not replace the source with a fake placeholder.
   It simply keeps the composition clean if an external
   image host becomes temporarily unavailable.
========================================================= */

document.querySelectorAll("img").forEach(img => {

  img.addEventListener("error", () => {

    img.style.visibility = "hidden";

  });

});


/* =========================================================
   KEYBOARD / ACCESSIBILITY
========================================================= */

document.addEventListener("keydown", event => {

  if (
    event.key === "Escape" &&
    openingGate &&
    !openingGate.classList.contains("is-opening")
  ) {
    return;
  }

});


/* =========================================================
   PERFORMANCE
========================================================= */

window.addEventListener(
  "load",
  () => {

    /*
      Start the first viewport animations immediately after
      assets have loaded, while all remaining sections stay
      IntersectionObserver-driven.
    */

    const heroItems =
      document.querySelectorAll("#home .fade-item");

    heroItems.forEach((item, index) => {

      item.style.transitionDelay =
        `${index * 150}ms`;

      requestAnimationFrame(() => {

        setTimeout(() => {
          item.classList.add("is-visible");
        }, 250);

      });

    });

  }
);