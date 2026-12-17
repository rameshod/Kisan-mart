import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

// તમારું Firebase Web App Config (જાહેર વિગતો)
const firebaseConfig = {
  apiKey: "AIzaSyB1nKBko4XsikdBzW5UbI3h0VCh1HB9Y5M",
  authDomain: "kisan-mart-ac869.firebaseapp.com",
  databaseURL: "https://kisan-mart-ac869-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "kisan-mart-ac869",
  storageBucket: "kisan-mart-ac869.firebasestorage.app",
  messagingSenderId: "48069243064",
  appId: "1:48069243064:web:e6f50156618d4d5359444d",
  measurementId: "G-NHTPNS2QG7"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// ==========================================
// 1. Kisan Mart ડેટા અને બટન ફંક્શન્સ
// ==========================================
let products = [];
let favorites = JSON.parse(localStorage.getItem("kisanFavorites") || "[]");

function saveFavorites() {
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

// Firestore માંથી બધી જાહેરાતો લોડ કરો (બધાના ફોનમાં દેખાશે)
async function loadProducts() {
  try {
    const q = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    products = snapshot.docs.map((docSnap) => ({
      id: docSnap.id,
      ...docSnap.data()
    }));
  } catch (err) {
    console.error("Products load error:", err);
  }
  renderHome();
  renderProducts();
  renderFavorites();
  renderMyAds();
  buyerFind();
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

window.toggleAuthModal = (show) => {
  const modal = document.getElementById("auth-modal");
  if (modal) modal.style.display = show ? "flex" : "none";
};

function productCard(p) {
  const liked = favorites.includes(p.id);
  const safeId = escapeText(p.id);
  return `
  <div class="product">
   <h3>🌾 ${escapeText(p.name)}</h3>
   <p class="price">₹ ${Number(p.price).toLocaleString("en-IN")}</p>
   <p>જથ્થો: ${escapeText(p.qty)}</p>
   <p>📍 ${escapeText(p.location)}</p>
   <p>${escapeText(p.description || "")}</p>
   <button class="light" onclick="toggleFavorite('${safeId}')">
    ${liked ? "❤️ મનપસંદમાંથી દૂર કરો" : "♡ મનપસંદ"}
   </button>
   <button class="green" onclick="contactSeller('${safeId}')">
    સંપર્ક કરો
   </button>
  </div>`;
}

function renderHome() {
  const el = document.getElementById("homeProducts");
  if (!el) return;
  el.innerHTML = products.length
    ? products.slice(0, 3).map(productCard).join("")
    : "હજુ કોઈ ઉત્પાદન ઉપલબ્ધ નથી.";
}

window.renderProducts = () => {
  const el = document.getElementById("marketProducts");
  if (!el) return;
  const q = (document.getElementById("searchProduct")?.value || "").toLowerCase();
  const cat = document.getElementById("category-filter")?.value || "all";

  const list = products.filter((p) => {
    const matchesName = (p.name || "").toLowerCase().includes(q);
    const matchesCat = cat === "all" || p.category === cat;
    return matchesName && matchesCat;
  });

  el.innerHTML = list.length
    ? list.map(productCard).join("")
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

  if (!auth.currentUser) {
    el.innerHTML = "તમારી જાહેરાતો જોવા માટે કૃપા કરીને પહેલાં લોગિન કરો.";
    return;
  }

  const myList = products.filter((p) => p.ownerUid === auth.currentUser.uid);
  el.innerHTML = myList.length
    ? myList.map((p) => `
      <div class="product">
       <h3>${escapeText(p.name)}</h3>
       <p>₹ ${Number(p.price).toLocaleString("en-IN")}</p>
       <button class="light" onclick="deleteProduct('${escapeText(p.id)}')">જાહેરાત દૂર કરો</button>
      </div>`).join("")
    : "તમે હજુ કોઈ જાહેરાત મૂકી નથી.";
}

window.toggleFavorite = (id) => {
  if (favorites.includes(id)) {
    favorites = favorites.filter((x) => x !== id);
  } else {
    favorites.push(id);
  }
  saveFavorites();
  renderProducts();
  renderFavorites();
  renderHome();
};

window.deleteProduct = async (id) => {
  try {
    await deleteDoc(doc(db, "products", id));
    favorites = favorites.filter((x) => x !== id);
    saveFavorites();
    await loadProducts();
    showMessage("પૂર્ણ થયું", "જાહેરાત દૂર કરવામાં આવી.");
  } catch (err) {
    showMessage("ભૂલ", "જાહેરાત દૂર કરવામાં ભૂલ: " + err.message);
  }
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
  const list = products.filter((p) => (p.name || "").toLowerCase().includes(q));
  el.innerHTML = list.length
    ? list.map(productCard).join("")
    : "મળતી માહિતી ઉપલબ્ધ નથી.";
};

// ==========================================
// 2. Google Sign-In, Email/Password & Firestore Profile
// ==========================================
async function saveUserProfile(user, role) {
  await setDoc(doc(db, "users", user.uid), {
    email: user.email || "",
    name: user.displayName || "",
    role: role,
    updatedAt: new Date().toISOString()
  }, { merge: true });
}

window.loginWithGoogle = async () => {
  const role = document.getElementById("user-role").value;
  try {
    const res = await signInWithPopup(auth, googleProvider);
    await saveUserProfile(res.user, role);
    toggleAuthModal(false);
    showMessage("સફળતા", "Google થી સફળતાપૂર્વક લોગિન થઈ ગયું!");
  } catch (err) {
    showMessage("ભૂલ", "Google લોગિનમાં ભૂલ: " + err.message);
  }
};

window.registerWithEmail = async () => {
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;
  const role = document.getElementById("user-role").value;

  if (!email || password.length < 6) {
    return showMessage("ભૂલ", "સાચું Email અને ઓછામાં ઓછો 6 અક્ષરનો Password લખો.");
  }

  try {
    const res = await createUserWithEmailAndPassword(auth, email, password);
    await saveUserProfile(res.user, role);
    toggleAuthModal(false);
    showMessage("સફળતા", "તમારું નવું એકાઉન્ટ બની ગયું છે!");
  } catch (err) {
    showMessage("ભૂલ", "રજીસ્ટ્રેશનમાં ભૂલ: " + err.message);
  }
};

window.loginWithEmail = async () => {
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;

  if (!email || !password) {
    return showMessage("ભૂલ", "Email અને Password બંને લખો.");
  }

  try {
    await signInWithEmailAndPassword(auth, email, password);
    toggleAuthModal(false);
    showMessage("સફળતા", "સફળતાપૂર્વક લોગિન થઈ ગયું!");
  } catch (err) {
    showMessage("ભૂલ", "લોગિન ભૂલ: Email અથવા Password ખોટો છે.");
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

    const displayName = user.displayName || user.email || "યુઝર";
    if (loginBtn) loginBtn.style.display = "none";
    if (profileContainer) profileContainer.style.display = "flex";
    if (userDisplay) userDisplay.innerText = `${displayName} (${roleText})`;
  } else {
    if (loginBtn) loginBtn.style.display = "block";
    if (profileContainer) profileContainer.style.display = "none";
  }

  renderMyAds();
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
    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      if (!auth.currentUser) {
        toggleAuthModal(true);
        return showMessage("લોગિન જરૂરી", "જાહેરાત મૂકવા માટે પહેલાં લોગિન કરો.");
      }

      const p = {
        name: document.getElementById("pname").value.trim(),
        category: document.getElementById("pcategory").value,
        price: Number(document.getElementById("pprice").value),
        qty: document.getElementById("pqty").value.trim(),
        location: document.getElementById("plocation").value.trim(),
        phone: document.getElementById("pphone").value.trim(),
        description: document.getElementById("pdescription").value.trim(),
        ownerUid: auth.currentUser.uid,
        createdAt: Date.now()
      };

      try {
        await addDoc(collection(db, "products"), p);
        this.reset();
        await loadProducts();
        showMessage("સફળતા", "તમારી જાહેરાત બધાના ફોનમાં દેખાય તે રીતે સેવ થઈ ગઈ છે!");
        openPage("myads");
      } catch (err) {
        showMessage("ભૂલ", "જાહેરાત સેવ કરવામાં ભૂલ: " + err.message);
      }
    });
  }

  loadProducts();
});
