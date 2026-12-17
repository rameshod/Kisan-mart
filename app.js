import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// તમારું Firebase Web App Config અહીં મૂકો (માત્ર જાહેર વિગતો)
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Firebase શરૂ કરો
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// ==========================================
// 1. જૂના Kisan Mart ઉત્પાદન અને બટન ફંક્શન્સ
// ==========================================
let products = JSON.parse(localStorage.getItem("kisanProducts") || "[]");
let favorites = JSON.parse(localStorage.getItem("kisanFavorites") || "[]");

function saveData() {
  localStorage.setItem("kisanProducts", JSON.stringify(products));
  localStorage.setItem("kisanFavorites", JSON.stringify(favorites));
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}

window.openPage = (page) => {
  document.querySelectorAll("main section").forEach((s) => {
    s.classList.add("hidden");
  });
  const target = document.getElementById(page);
  if (target) target.classList.remove("hidden");

  document.querySelectorAll("nav button").forEach((b) => {
    b.classList.remove("active");
  });

  const navMap = {
    home: "navHome",
    favorites: "navFav",
    sell: "navSell",
    myads: "navAds",
    help: "navHelp"
  };
  if (navMap[page] && document.getElementById(navMap[page])) {
    document.getElementById(navMap[page]).classList.add("active");
  }

  if (page === "favorites") renderFavorites();
  if (page === "myads") renderMyAds();
  if (page === "market") renderProducts();
  if (page === "home") renderHome();
  if (page === "buyers") buyerFind();

  window.scrollTo(0, 0);
};

window.showMessage = (title, text) => {
  document.getElementById("messageTitle").textContent = title;
  document.getElementById("messageText").textContent = text;
  document.getElementById("message").style.display = "flex";
};

window.closeMessage = () => {
  document.getElementById("message").style.display = "none";
};

function productCard(p) {
  const liked = favorites.includes(p.id);
  return `
  <div class="product">
   <h3>🌾 ${escapeText(p.name)}</h3>
   <p class="price">₹ ${Number(p.price).toLocaleString("en-IN")}</p>
   <p>જથ્થો: ${escapeText(p.qty)}</p>
   <p>📍 ${escapeText(p.location)}</p>
   <p>${escapeText(p.description || "")}</p>
   <button class="light" onclick="toggleFavorite(${p.id})">
    ${liked ? "❤️ મનપસંદમાંથી દૂર કરો" : "♡ મનપસંદ"}
   </button>
   <button class="green" onclick="contactSeller(${p.id})">
    સંપર્ક કરો
   </button>
  </div>`;
}

function renderHome() {
  const el = document.getElementById("homeProducts");
  if (!el) return;
  el.innerHTML = products.length
    ? products.slice(-3).reverse().map(productCard).join("")
    : "હજુ કોઈ ઉત્પાદન ઉપલબ્ધ નથી.";
}

window.renderProducts = () => {
  const el = document.getElementById("marketProducts");
  if (!el) return;
  const q = (document.getElementById("searchProduct")?.value || "").toLowerCase();
  const cat = document.getElementById("category-filter")?.value || "all";

  const list = products.filter((p) => {
    const matchesName = p.name.toLowerCase().includes(q);
    const matchesCat = cat === "all" || p.category === cat;
    return matchesName && matchesCat;
  });

  el.innerHTML = list.length
    ? list.slice().reverse().map(productCard).join("")
    : "કોઈ ઉત્પાદન મળ્યું નથી.";
};

function renderFavorites() {
  const el = document.getElementById("favoriteProducts");
  if (!el) return;
  const list = products.filter((p) => favorites.includes(p.id));
  el.innerHTML = list.length
    ? list.map(productCard).join("")
    : "હજુ મનપસંદમાં કોઈ ઉત્પાદન નથી.";
}

function renderMyAds() {
  const el = document.getElementById("myProducts");
  if (!el) return;
  el.innerHTML = products.length
    ? products.slice().reverse().map((p) => `
      <div class="product">
       <h3>${escapeText(p.name)}</h3>
       <p>₹ ${Number(p.price).toLocaleString("en-IN")}</p>
       <button class="light" onclick="deleteProduct(${p.id})">જાહેરાત દૂર કરો</button>
      </div>`).join("")
    : "તમે હજુ કોઈ જાહેરાત મૂકી નથી.";
}

window.toggleFavorite = (id) => {
  if (favorites.includes(id)) {
    favorites = favorites.filter((x) => x !== id);
  } else {
    favorites.push(id);
  }
  saveData();
  renderProducts();
  renderFavorites();
  renderHome();
};

window.deleteProduct = (id) => {
  products = products.filter((x) => x.id !== id);
  favorites = favorites.filter((x) => x !== id);
  saveData();
  renderMyAds();
  renderHome();
  showMessage("પૂર્ણ થયું", "જાહેરાત દૂર કરવામાં આવી.");
};

window.contactSeller = (id) => {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  showMessage("વેચનારનો સંપર્ક", "સંપર્ક નંબર: " + p.phone + " | સ્થાન: " + p.location);
};

window.buyerFind = () => {
  const el = document.getElementById("buyerResults");
  if (!el) return;
  const q = (document.getElementById("buyerSearch")?.value || "").toLowerCase();
  const list = products.filter((p) => p.name.toLowerCase().includes(q));
  el.innerHTML = list.length
    ? list.map(productCard).join("")
    : "મળતી માહિતી ઉપલબ્ધ નથી.";
};

// ==========================================
// 2. Firebase Mobile OTP, Firestore Profile & Logout
// ==========================================
let recaptchaVerifier = null;

window.toggleAuthModal = (show) => {
  const modal = document.getElementById("auth-modal");
  if (modal) modal.style.display = show ? "flex" : "none";
};

function setupRecaptcha() {
  if (!recaptchaVerifier) {
    recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
      size: "invisible"
    });
  }
  return recaptchaVerifier;
}

window.sendRealOTP = async () => {
  const rawPhone = document.getElementById("phone-num").value.trim();
  if (!/^[0-9]{10}$/.test(rawPhone)) {
    return showMessage("ભૂલ", "કૃપા કરીને સાચો 10-અંકનો મોબાઇલ નંબર લખો!");
  }

  const formattedPhone = `+91${rawPhone}`;
  try {
    const appVerifier = setupRecaptcha();
    const confirmationResult = await signInWithPhoneNumber(auth, formattedPhone, appVerifier);
    window.confirmationResult = confirmationResult;
    document.getElementById("otp-section").style.display = "block";
    showMessage("OTP મોકલ્યો", "તમારા મોબાઇલ નંબર પર SMS OTP મોકલવામાં આવ્યો છે!");
  } catch (err) {
    showMessage("ભૂલ", "SMS મોકલવામાં ભૂલ: " + err.message);
  }
};

window.verifyOTPAndRegister = async () => {
  const code = document.getElementById("otp-code").value.trim();
  const role = document.getElementById("user-role").value;

  if (!window.confirmationResult) {
    return showMessage("ભૂલ", "પહેલાં OTP મેળવો બટન દબાવો.");
  }
  if (!/^[0-9]{6}$/.test(code)) {
    return showMessage("ભૂલ", "કૃપા કરીને 6-અંકનો OTP દાખલ કરો.");
  }

  try {
    const res = await window.confirmationResult.confirm(code);
    const user = res.user;

    // Firestore માં યુઝર પ્રોફાઇલ સેવ કરો
    await setDoc(doc(db, "users", user.uid), {
      phone: user.phoneNumber,
      role: role,
      updatedAt: new Date().toISOString()
    }, { merge: true });

    toggleAuthModal(false);
    document.getElementById("otp-section").style.display = "none";
    document.getElementById("otp-code").value = "";
    showMessage("સફળતા", "લોગિન અને પ્રોફાઇલ સેવ થઈ ગઈ છે!");
  } catch (err) {
    showMessage("ભૂલ", "ખોટો OTP! ફરીથી પ્રયાસ કરો.");
  }
};

onAuthStateChanged(auth, async (user) => {
  const loginBtn = document.getElementById("login-btn");
  const profileContainer = document.getElementById("profile-container");
  const userDisplay = document.getElementById("user-display");

  if (user) {
    let roleText = "યુઝર";
    try {
      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        roleText = userDoc.data().role === "farmer" ? "ખેડૂત" : "ખરીદનાર";
      }
    } catch (e) {
      console.error("Firestore read error:", e);
    }

    if (loginBtn) loginBtn.style.display = "none";
    if (profileContainer) profileContainer.style.display = "flex";
    if (userDisplay) userDisplay.innerText = `${user.phoneNumber} (${roleText})`;
  } else {
    if (loginBtn) loginBtn.style.display = "block";
    if (profileContainer) profileContainer.style.display = "none";
  }
});

window.logout = async () => {
  try {
    await signOut(auth);
    showMessage("લોગઆઉટ", "તમે સુરક્ષિત રીતે લોગઆઉટ થયા છો.");
  } catch (err) {
    showMessage("ભૂલ", "લોગઆઉટ કરવામાં ભૂલ: " + err.message);
  }
};

// ==========================================
// 3. પેજ લોડ થતા શરૂ કરો
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("productForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const p = {
        id: Date.now(),
        name: document.getElementById("pname").value.trim(),
        category: document.getElementById("pcategory").value,
        price: Number(document.getElementById("pprice").value),
        qty: document.getElementById("pqty").value.trim(),
        location: document.getElementById("plocation").value.trim(),
        phone: document.getElementById("pphone").value.trim(),
        description: document.getElementById("pdescription").value.trim(),
        ownerUid: auth.currentUser ? auth.currentUser.uid : null
      };

      products.push(p);
      saveData();
      this.reset();
      showMessage("સફળતા", "તમારી જાહેરાત આ બ્રાઉઝરમાં ઉમેરાઈ ગઈ છે.");
      openPage("myads");
    });
  }

  renderHome();
});


