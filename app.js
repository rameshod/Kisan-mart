document.addEventListener("DOMContentLoaded", () => {
  console.log("Kisan Mart App Started!");

  const products = [
    {
      name: "ઘઉં",
      price: 2500,
      unit: "ક્વિન્ટલ"
    },
    {
      name: "જીરું",
      price: 22000,
      unit: "ક્વિન્ટલ"
    },
    {
      name: "મગફળી",
      price: 6500,
      unit: "ક્વિન્ટલ"
    }
  ];

  console.log("Kisan Mart Products:", products);
// Button Click Functions

const showMessage = (title, message) => {
  const modal = document.getElementById("modalBackdrop");
  const modalTitle = document.getElementById("modalTitle");
  const modalContent = document.getElementById("modalContent");

  if (modal && modalTitle && modalContent) {
    modalTitle.textContent = title;
    modalContent.textContent = message;
    modal.classList.remove("hidden");
  } else {
    alert(title + "\n" + message);
  }
};

document.getElementById("noticeButton")?.addEventListener("click", () => {
  showMessage("નોટિસ", "Kisan Mart માં આપનું સ્વાગત છે.");
});

document.getElementById("noticeLearn")?.addEventListener("click", () => {
  showMessage("મહત્વપૂર્ણ માહિતી", "Kisan Mart ખેડૂતો અને ખરીદદારો માટેનું પ્લેટફોર્મ છે.");
});

document.getElementById("loginButton")?.addEventListener("click", () => {
  showMessage("Login", "Login સુવિધા ટૂંક સમયમાં શરૂ થશે.");
});

document.getElementById("userButton")?.addEventListener("click", () => {
  showMessage("મારું એકાઉન્ટ", "તમારી પ્રોફાઇલ સુવિધા ટૂંક સમયમાં શરૂ થશે.");
});

document.getElementById("sellHero")?.addEventListener("click", () => {
  showMessage("વેચાણ કરો", "તમારી પ્રોડક્ટ વેચવા માટેની સુવિધા ટૂંક સમયમાં શરૂ થશે.");
});

document.getElementById("sellButton")?.addEventListener("click", () => {
  showMessage("વેચાણ શરૂ કરો", "વેચાણની સુવિધા ટૂંક સમયમાં શરૂ થશે.");
});

document.getElementById("browseHero")?.addEventListener("click", () => {
  document.getElementById("market")?.scrollIntoView({
    behavior: "smooth"
  });
});

document.getElementById("termsButton")?.addEventListener("click", () => {
  showMessage("નિયમો અને શરતો", "Kisan Mart નો ઉપયોગ જવાબદારીપૂર્વક કરો.");
});

document.getElementById("modalClose")?.addEventListener("click", () => {
  document.getElementById("modalBackdrop")?.classList.add("hidden");
});

console.log("Kisan Mart Button Functions Loaded!");

});
document.getElementById('category-filter').addEventListener('change', (e) => {
  const selectedCategory = e.target.value;
  if (selectedCategory === "all") {
    renderProducts(allProducts); // બધી પ્રોડક્ટ્સ બતાવો
  } else {
    const filtered = allProducts.filter(p => p.category === selectedCategory);
    renderProducts(filtered); // માત્ર સિલેક્ટ કરેલી કેટેગરી બતાવો
  }
});
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber, signOut, onAuthStateChanged } from "firebase/auth";
import { getFirestore, doc, setDoc, getDoc } from "firebase/firestore";

const auth = getAuth();
const db = getFirestore();

// અદ્રશ્ય (Invisible) Recaptcha સેટઅપ (રિયલ SMS મોકલવા માટે અનિવાર્ય)
window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', { size: 'invisible' });

window.toggleAuthModal = (show) => {
  document.getElementById('auth-modal').style.display = show ? 'block' : 'none';
};

// રિયલ ઓટીપી મોકલવાનું ફંક્શન
window.sendRealOTP = () => {
  const rawPhone = document.getElementById('phone-num').value.trim();
  if (rawPhone.length !== 10) return alert("કૃપા કરીને સાચો ૧૦-અંકનો નંબર લખો!");
  
  const formattedPhone = `+91${rawPhone}`; // ભારતીય કન્ટ્રી કોડ (+91)
  signInWithPhoneNumber(auth, formattedPhone, window.recaptchaVerifier)
    .then((result) => {
      window.confirmationResult = result;
      document.getElementById('otp-section').style.display = 'block';
      alert("તમારા મોબાઇલ પર OTP મોકલવામાં આવ્યો છે!");
    }).catch(err => alert("SMS મોકલવામાં ભૂલ: " + err.message));
};

// OTP ચકાસણી અને પ્રોફાઇલ સેટઅપ
window.verifyOTPAndRegister = () => {
  const code = document.getElementById('otp-code').value.trim();
  const role = document.getElementById('user-role').value;
  
  window.confirmationResult.confirm(code).then(async (res) => {
    const user = res.user;
    // Firestore માં યુઝર પ્રોફાઇલ સેવ કરો
    await setDoc(doc(db, "users", user.uid), {
      phone: user.phoneNumber,
      role: role,
      createdAt: new Date()
    }, { merge: true });
    
    toggleAuthModal(false);
    alert("રજીસ્ટ્રેશન સફળ રહ્યું!");
  }).catch(() => alert("ખોટો OTP! ફરીથી પ્રયાસ કરો."));
};

// યુઝર સ્ટેટ મોનિટરિંગ
onAuthStateChanged(auth, async (user) => {
  if (user) {
    const userDoc = await getDoc(doc(db, "users", user.uid));
    let roleText = "યુઝર";
    if (userDoc.exists()) {
      roleText = userDoc.data().role === 'farmer' ? 'ખેડૂત' : 'ખરીદનાર';
    }
    document.getElementById('login-btn').style.display = 'none';
    document.getElementById('profile-container').style.display = 'block';
    document.getElementById('user-display').innerText = `${user.phoneNumber} (${roleText})`;
  } else {
    document.getElementById('login-btn').style.display = 'block';
    document.getElementById('profile-container').style.display = 'none';
  }
});

// લોગઆઉટ
window.logout = () => signOut(auth).then(() => alert("સફળતાપૂર્વક લોગઆઉટ થયા!"));

