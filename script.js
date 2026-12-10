console.log("Welcome to ESHWA NEWS!");

// تنظيف النص قبل عرضه (حماية من XSS)
function escapeHTML(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function showMessage() {
    alert("Welcome to ESHWA NEWS");
}

function goToPage(page) {
    window.location.href = page;
}

// قراءة الأخبار المحفوظة
function getAllNews() {
    return JSON.parse(localStorage.getItem("eshwaNews")) || [];
}

// حفظ الأخبار
function saveAllNews(news) {
    localStorage.setItem("eshwaNews", JSON.stringify(news));
}

// تنسيق بطاقة الخبر
function createNewsCard(news, index, showDetails = true) {
    return `
        <div class="news-item">
            ${news.image ? `
                <img src="${escapeHTML(news.image)}" alt="صورة الخبر"
                style="width:100%; max-width:400px; border-radius:10px;">
            ` : ""}

            <h3>${escapeHTML(news.title)}</h3>
            <p>${escapeHTML(news.content)}</p>
            <small>القسم: ${escapeHTML(news.category)}</small>
            <p>${escapeHTML(news.date || "")}</p>

            ${showDetails ? `
                <a href="article.html?index=${index}" class="read-more">
                    اقرأ التفاصيل
                </a>
            ` : ""}
        </div>
    `;
}

// إضافة خبر جديد من لوحة التحكم
const newsForm = document.getElementById("newsForm");

if (newsForm) {
    newsForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const title = document.getElementById("title").value.trim();
        const content = document.getElementById("content").value.trim();
        const category = document.getElementById("category").value;
        const imageFile = document.getElementById("image").files[0];

        if (!title || !content || !category) {
            alert("فضلاً، املئي جميع البيانات.");
            return;
        }

        let imageData = "";

        if (imageFile) {
            imageData = await new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(reader.error);

                reader.readAsDataURL(imageFile);
            });
        }

        const news = {
            title: title,
            content: content,
            category: category,
            image: imageData,
            date: new Date().toLocaleDateString("ar-SA")
        };

        const allNews = getAllNews();
        allNews.push(news);

        saveAllNews(allNews);

        renderAdminNews();

        alert("تمت إضافة الخبر بنجاح!");
        newsForm.reset();
    });
}

// عرض الأخبار في الصفحة الرئيسية وصفحة الأخبار
function renderNewsList() {
    const newsList = document.getElementById("newsList");

    if (!newsList) return;

    const allNews = getAllNews();

    if (allNews.length === 0) {
        newsList.innerHTML = "<p>لا توجد أخبار منشورة حاليًا.</p>";
        return;
    }

    newsList.innerHTML = "";

    allNews.forEach(function(news, index) {
        newsList.innerHTML += createNewsCard(news, index);
    });
}

// عرض الأخبار في لوحة التحكم
function renderAdminNews() {
    const adminNewsList = document.getElementById("adminNewsList");

    if (!adminNewsList) return;

    const allNews = getAllNews();

    if (allNews.length === 0) {
        adminNewsList.innerHTML = "<p>لا توجد أخبار.</p>";
        return;
    }

    adminNewsList.innerHTML = "";

    allNews.forEach(function(news, index) {
        adminNewsList.innerHTML += `
            <div class="news-item">
                ${news.image ? `
                    <img src="${escapeHTML(news.image)}" alt="صورة الخبر"
                    style="width:100%; max-width:300px; border-radius:10px;">
                ` : ""}

                <h3>${escapeHTML(news.title)}</h3>
                <p>${escapeHTML(news.content)}</p>
                <small>القسم: ${escapeHTML(news.category)}</small>
                <p>${escapeHTML(news.date || "")}</p>

                <button onclick="editNews(${index})">تعديل</button>
                <button onclick="deleteNews(${index})">حذف</button>
            </div>
        `;
    });
}

// تعديل خبر
function editNews(index) {
    const allNews = getAllNews();
    const news = allNews[index];

    if (!news) return;

    const newTitle = prompt("عدّلي عنوان الخبر:", news.title);
    if (newTitle === null) return;

    const newContent = prompt("عدّلي محتوى الخبر:", news.content);
    if (newContent === null) return;

    const newCategory = prompt("عدّلي قسم الخبر:", news.category);
    if (newCategory === null) return;

    news.title = newTitle.trim();
    news.content = newContent.trim();
    news.category = newCategory;

    saveAllNews(allNews);
    renderAdminNews();

    alert("تم تعديل الخبر!");
}

// حذف خبر
function deleteNews(index) {
    const allNews = getAllNews();

    if (index < 0 || index >= allNews.length) return;

    if (confirm("هل تريدين حذف هذا الخبر؟")) {
        allNews.splice(index, 1);

        saveAllNews(allNews);
        renderAdminNews();

        alert("تم حذف الخبر بنجاح!");
    }
}

// عرض أخبار القسم المختار
function renderCategoryNews() {
    const categoryNewsList = document.getElementById("categoryNewsList");

    if (!categoryNewsList) return;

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
        categoryNewsList.innerHTML =
            "<p>اختاري أحد الأقسام بالأعلى لعرض أخباره.</p>";
        return;
    }

    const allNews = getAllNews();

    const filteredNews = allNews
        .map(function(news, index) {
            return { news: news, index: index };
        })
        .filter(function(item) {
            return item.news.category === selectedCategory;
        });

    if (filteredNews.length === 0) {
        categoryNewsList.innerHTML =
            "<p>لا توجد أخبار في هذا القسم حاليًا.</p>";
        return;
    }

    categoryNewsList.innerHTML = "";

    filteredNews.forEach(function(item) {
        categoryNewsList.innerHTML +=
            createNewsCard(item.news, item.index);
    });
}

// عرض تفاصيل الخبر
function renderArticleDetails() {
    const articleDetails = document.getElementById("articleDetails");

    if (!articleDetails) return;

    const params = new URLSearchParams(window.location.search);
    const index = Number(params.get("index"));

    const allNews = getAllNews();
    const news = allNews[index];

    if (params.has("index") && news) {
        articleDetails.innerHTML = `
            <div class="news-item">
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
    } else {
        articleDetails.innerHTML =
            "<p>عذرًا، الخبر غير موجود.</p>";
    }
}

// تشغيل وظائف الصفحات
renderNewsList();
renderAdminNews();
renderCategoryNews();
renderArticleDetails();

