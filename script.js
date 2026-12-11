console.log("Welcome to ESHWA NEWS!");

// ===== إعدادات Firebase =====
const firebaseConfig = {
    apiKey: "AIzaSyDmGSzaVVnjT8lo8uO3qmL5xA_3IetKpkg",
    authDomain: "eshwa-news.firebaseapp.com",
    projectId: "eshwa-news",
    storageBucket: "eshwa-news.firebasestorage.app",
    messagingSenderId: "615282994119",
    appId: "1:615282994119:web:9d641eb2ffc437338487e2"
};

const CATEGORIES = ["محلية", "عالمية", "تقنية"];

// تحميل Firebase مرة وحدة وتشغيله
const fbPromise = (async function () {
    const base = "https://www.gstatic.com/firebasejs/10.14.1/";
    const [appMod, fs, authMod] = await Promise.all([
        import(base + "firebase-app.js"),
        import(base + "firebase-firestore.js"),
        import(base + "firebase-auth.js")
    ]);
    const app = appMod.initializeApp(firebaseConfig);
    return { db: fs.getFirestore(app), auth: authMod.getAuth(app), fs: fs, authMod: authMod };
})();

// تنظيف النص قبل عرضه (حماية من XSS)
function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

// إشعار أنيق بدل alert
function toast(message, type = "success") {
    let host = document.getElementById("toastHost");

    if (!host) {
        host = document.createElement("div");
        host.id = "toastHost";
        document.body.appendChild(host);
    }

    const el = document.createElement("div");
    el.className = "toast " + type;
    el.setAttribute("role", "status");
    el.textContent = message;
    host.appendChild(el);

    setTimeout(function () {
        el.classList.add("out");
        setTimeout(function () { el.remove(); }, 300);
    }, 3200);
}

// هيكل تحميل متحرك (Skeleton)
function showSkeleton(el, count = 3) {
    el.innerHTML = Array.from({ length: count }, function () {
        return `
            <div class="news-item skeleton-card">
                <div class="sk sk-img"></div>
                <div class="sk sk-line w70"></div>
                <div class="sk sk-line"></div>
                <div class="sk sk-line w50"></div>
            </div>`;
    }).join("");
}

// رسالة حالة (فاضي / خطأ) بشكل مرتب
function showState(el, icon, text) {
    const retry = icon === "⚠️"
        ? '<button type="button" onclick="location.reload()">إعادة المحاولة</button>'
        : "";

    el.innerHTML = `
        <div class="state-box">
            <span>${icon}</span>
            <p>${text}</p>
            ${retry}
        </div>`;
}

function showMessage() {
    alert("Welcome to ESHWA NEWS");
}

function goToPage(page) {
    window.location.href = page;
}

// قراءة كل الأخبار (الأحدث أولاً)
async function getAllNews() {
    const { db, fs } = await fbPromise;
    const q = fs.query(fs.collection(db, "news"), fs.orderBy("createdAt", "desc"));
    const snap = await fs.getDocs(q);
    return snap.docs.map(function (d) {
        return { id: d.id, ...d.data() };
    });
}

// تصغير الصورة قبل الحفظ
function compressImage(file, maxSize = 900, quality = 0.75) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();
        reader.onerror = function () { reject(reader.error); };
        reader.onload = function () {
            const img = new Image();
            img.onerror = function () { reject(new Error("تعذّر قراءة الصورة")); };
            img.onload = function () {
                const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", quality));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

// تنسيق بطاقة الخبر
function createNewsCard(news, showDetails = true) {
    return `
        <div class="news-item" style="view-transition-name: news-${escapeHTML(news.id)}">
            ${news.image ? `
                <img src="${escapeHTML(news.image)}" alt="صورة الخبر"
                style="width:100%; max-width:400px; border-radius:10px;">
            ` : ""}

            <h3>${escapeHTML(news.title)}</h3>
            <p>${escapeHTML(news.content)}</p>
            <small>القسم: ${escapeHTML(news.category)}</small>
            <p>${escapeHTML(news.date || "")}</p>

            ${showDetails ? `
                <a href="article.html?id=${encodeURIComponent(news.id)}" class="read-more">
                    اقرأ التفاصيل
                </a>
            ` : ""}
        </div>
    `;
}

// ===== تسجيل دخول المدير =====
async function setupAdminAuth() {
    const loginBox = document.getElementById("loginBox");
    const adminPanel = document.getElementById("adminPanel");
    const authLoading = document.getElementById("authLoading");

    if (!loginBox || !adminPanel) return;

    if (authLoading) authLoading.innerHTML = '<span class="spinner"></span> جاري التحقق من تسجيل الدخول...';

    const { auth, authMod } = await fbPromise;

    authMod.onAuthStateChanged(auth, function (user) {
        if (authLoading) authLoading.hidden = true;
        loginBox.hidden = !!user;
        adminPanel.hidden = !user;
        if (user) renderAdminNews();
    });

    const loginForm = document.getElementById("loginForm");
    const loginError = document.getElementById("loginError");

    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();
            loginError.hidden = true;

            const email = document.getElementById("loginEmail").value.trim();
            const password = document.getElementById("loginPassword").value;

            try {
                await authMod.signInWithEmailAndPassword(auth, email, password);
                loginForm.reset();
            } catch (error) {
                console.error(error);
                loginError.textContent = "الإيميل أو كلمة السر غير صحيحة.";
                loginError.hidden = false;
            }
        });
    }

    const logoutBtn = document.getElementById("logoutBtn");

    if (logoutBtn) {
        logoutBtn.addEventListener("click", function () {
            authMod.signOut(auth);
        });
    }
}

// ===== إضافة خبر جديد من لوحة التحكم =====
const newsForm = document.getElementById("newsForm");

if (newsForm) {
    newsForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const submitBtn = newsForm.querySelector('button[type="submit"]');
        const title = document.getElementById("title").value.trim();
        const content = document.getElementById("content").value.trim();
        const category = document.getElementById("category").value;
        const imageFile = document.getElementById("image").files[0];

        if (!title || !content || !category) {
            toast("فضلاً، املئي جميع البيانات.", "error");
            return;
        }

        submitBtn.disabled = true;

        try {
            let imageData = "";

            if (imageFile) {
                imageData = await compressImage(imageFile);

                if (imageData.length > 900000) {
                    toast("الصورة كبيرة، اختاري صورة أصغر.", "error");
                    return;
                }
            }

            const { db, fs } = await fbPromise;

            await fs.addDoc(fs.collection(db, "news"), {
                title: title,
                content: content,
                category: category,
                image: imageData,
                date: new Date().toLocaleDateString("ar-SA"),
                createdAt: fs.serverTimestamp()
            });

            newsForm.reset();
            await renderAdminNews();
            toast("تمت إضافة الخبر بنجاح 🎉");
        } catch (error) {
            console.error(error);
            toast("تعذّر نشر الخبر. تأكدي من تسجيل الدخول.", "error");
        } finally {
            submitBtn.disabled = false;
        }
    });
}

// ===== عرض الأخبار في الرئيسية وصفحة الأخبار =====
async function renderNewsList() {
    const newsList = document.getElementById("newsList");

    if (!newsList) return;

    showSkeleton(newsList);

    try {
        const allNews = await getAllNews();

        if (allNews.length === 0) {
            showState(newsList, "📰", "لا توجد أخبار منشورة حاليًا.");
            return;
        }

        newsList.innerHTML = allNews.map(function (news) {
            return createNewsCard(news);
        }).join("");
    } catch (error) {
        console.error(error);
        showState(newsList, "⚠️", "تعذّر تحميل الأخبار، حاولي مرة ثانية.");
    }
}

// ===== عرض الأخبار في لوحة التحكم =====
async function renderAdminNews() {
    const adminNewsList = document.getElementById("adminNewsList");

    if (!adminNewsList) return;

    if (!adminNewsList.dataset.loaded) showSkeleton(adminNewsList);
    adminNewsList.dataset.loaded = "1";

    try {
        const allNews = await getAllNews();

        if (allNews.length === 0) {
            showState(adminNewsList, "📰", "لا توجد أخبار.");
            return;
        }

        adminNewsList.innerHTML = allNews.map(function (news) {
            return `
                <div class="news-item">
                    ${news.image ? `
                        <img src="${escapeHTML(news.image)}" alt="صورة الخبر"
                        style="width:100%; max-width:300px; border-radius:10px;">
                    ` : ""}

                    <h3>${escapeHTML(news.title)}</h3>
                    <p>${escapeHTML(news.content)}</p>
                    <small>القسم: ${escapeHTML(news.category)}</small>
                    <p>${escapeHTML(news.date || "")}</p>

                    <button onclick="editNews('${escapeHTML(news.id)}')">تعديل</button>
                    <button onclick="deleteNews('${escapeHTML(news.id)}')">حذف</button>
                </div>
            `;
        }).join("");
    } catch (error) {
        console.error(error);
        showState(adminNewsList, "⚠️", "تعذّر تحميل الأخبار.");
    }
}

// ===== تعديل خبر =====
async function editNews(id) {
    try {
        const { db, fs } = await fbPromise;
        const ref = fs.doc(db, "news", id);
        const snap = await fs.getDoc(ref);

        if (!snap.exists()) return;

        const news = snap.data();

        const newTitle = prompt("عدّلي عنوان الخبر:", news.title);
        if (newTitle === null) return;

        const newContent = prompt("عدّلي محتوى الخبر:", news.content);
        if (newContent === null) return;

        const newCategory = prompt("عدّلي قسم الخبر (محلية / عالمية / تقنية):", news.category);
        if (newCategory === null) return;

        if (!CATEGORIES.includes(newCategory.trim())) {
            toast("القسم لازم يكون: محلية أو عالمية أو تقنية.", "error");
            return;
        }

        await fs.updateDoc(ref, {
            title: newTitle.trim(),
            content: newContent.trim(),
            category: newCategory.trim()
        });

        await renderAdminNews();
        toast("تم تعديل الخبر ✓");
    } catch (error) {
        console.error(error);
        toast("تعذّر تعديل الخبر.", "error");
    }
}

// ===== حذف خبر =====
async function deleteNews(id) {
    if (!confirm("هل تريدين حذف هذا الخبر؟")) return;

    try {
        const { db, fs } = await fbPromise;
        await fs.deleteDoc(fs.doc(db, "news", id));
        await renderAdminNews();
        toast("تم حذف الخبر ✓");
    } catch (error) {
        console.error(error);
        toast("تعذّر حذف الخبر.", "error");
    }
}

// ===== عرض أخبار القسم المختار =====
async function renderCategoryNews() {
    const categoryNewsList = document.getElementById("categoryNewsList");

    if (!categoryNewsList) return;

    showSkeleton(categoryNewsList);

    const params = new URLSearchParams(window.location.search);
    const selectedCategory = params.get("category");

    const selectedCategoryTitle = document.getElementById("selectedCategory");

    const categoryNames = {
        "محلية": "أخبار محلية",
        "عالمية": "أخبار عالمية",
        "تقنية": "أخبار التقنية"
    };

    if (selectedCategoryTitle) {
        selectedCategoryTitle.textContent =
            categoryNames[selectedCategory] || "أخبار القسم";
    }

    if (!selectedCategory) {
        showState(categoryNewsList, "🧭", "اختاري أحد الأقسام بالأعلى لعرض أخباره.");
        return;
    }

    try {
        const allNews = await getAllNews();

        const filteredNews = allNews.filter(function (news) {
            return news.category === selectedCategory;
        });

        if (filteredNews.length === 0) {
            showState(categoryNewsList, "📰", "لا توجد أخبار في هذا القسم حاليًا.");
            return;
        }

        categoryNewsList.innerHTML = filteredNews.map(function (news) {
            return createNewsCard(news);
        }).join("");
    } catch (error) {
        console.error(error);
        showState(categoryNewsList, "⚠️", "تعذّر تحميل الأخبار، حاولي مرة ثانية.");
    }
}

// ===== عرض تفاصيل الخبر =====
async function renderArticleDetails() {
    const articleDetails = document.getElementById("articleDetails");

    if (!articleDetails) return;

    showSkeleton(articleDetails, 1);

    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");

    if (!id) {
        showState(articleDetails, "🔎", "عذرًا، الخبر غير موجود.");
        return;
    }

    try {
        const { db, fs } = await fbPromise;
        const snap = await fs.getDoc(fs.doc(db, "news", id));

        if (!snap.exists()) {
            showState(articleDetails, "🔎", "عذرًا، الخبر غير موجود.");
            return;
        }

        const news = snap.data();

        articleDetails.innerHTML = `
            <div class="news-item" style="view-transition-name: news-${escapeHTML(id)}">
                ${news.image ? `
                    <img src="${escapeHTML(news.image)}" alt="صورة الخبر"
                    style="width:100%; max-width:600px; border-radius:10px;">
                ` : ""}

                <h2>${escapeHTML(news.title)}</h2>
                <p>${escapeHTML(news.content)}</p>
                <small>القسم: ${escapeHTML(news.category)}</small>
                <p>تاريخ النشر: ${escapeHTML(news.date || "")}</p>
            </div>
        `;
    } catch (error) {
        console.error(error);
        showState(articleDetails, "⚠️", "تعذّر تحميل الخبر.");
    }
}

// تشغيل وظائف الصفحات
setupAdminAuth();
renderNewsList();
renderCategoryNews();
renderArticleDetails();
