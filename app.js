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

