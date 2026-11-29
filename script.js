console.log("Welcome to ESHWA NEWS!");

function showMessage() {
    alert("Welcome to ESHWA NEWS");
}
function goToPage(page) {
    window.location.href = page;
}
const newsForm = document.getElementById("newsForm");
console.log("تم العثور على نموذج الأخبار");

if (newsForm) {
    newsForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const title = document.getElementById("title").value;
        const content = document.getElementById("content").value;
        const category = document.getElementById("category").value;
        const imageFile = document.getElementById("image").files[0];

        let imageData = "";

       if (imageFile) {
       imageData = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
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

        let allNews = JSON.parse(localStorage.getItem("eshwaNews")) || [];

        allNews.push(news);

        localStorage.setItem("eshwaNews", JSON.stringify(allNews));
        renderAdminNews();

        alert("تمت إضافة الخبر بنجاح!");

        newsForm.reset();
           });
          }
       const newsList = document.getElementById("newsList");

if (newsList) {
    const allNews = JSON.parse(localStorage.getItem("eshwaNews")) || [];

    if (allNews.length === 0) {
        newsList.innerHTML = "<p>لا توجد أخبار منشورة حاليًا.</p>";
    } else {
        allNews.forEach(function(news.index) {
            newsList.innerHTML += `
                <div class="news-item">

                    ${news.image ? `<img src="${news.image}" alt="صورة الخبر" style="width:100%; max-width:400px; border-radius:10px;">` : ""}

                    <h3>${news.title}</h3>
                    <p>${news.content}</p>
                    <small>القسم: ${news.category}</small>
                    <p>${news.date}</p>
                     <a href="article.html?index=${index}" class="read-more">
    اقرأ التفاصيل
</a>
                </div>
            `;
        });
    }
}
function renderAdminNews() {
// عرض تفاصيل الخبر
const articleDetails = document.getElementById("articleDetails");

if (articleDetails) {
    const params = new URLSearchParams(window.location.search);
    const index = Number(params.get("index"));

    const allNews = JSON.parse(localStorage.getItem("eshwaNews")) || [];
    const news = allNews[index];

    if (news && params.has("index")) {
        articleDetails.innerHTML = `
            <div class="news-item">
                ${news.image ? `<img src="${news.image}" alt="صورة الخبر">` : ""}
                <h2>${news.title}</h2>
                <p>${news.content}</p>
                <small>القسم: ${news.category}</small>
                <small>تاريخ النشر: ${news.date || ""}</small>
            </div>
        `;
    } else {
        articleDetails.innerHTML = "<p>عذرًا، الخبر غير موجود.</p>";
    }
}
    const adminNewsList = document.getElementById("adminNewsList");

    if (!adminNewsList) return;

    const allNews = JSON.parse(localStorage.getItem("eshwaNews")) || [];

    if (allNews.length === 0) {
        adminNewsList.innerHTML = "<p>لا توجد أخبار.</p>";
        return;
    }

    adminNewsList.innerHTML = "";

    allNews.forEach(function(news, index) {
        adminNewsList.innerHTML += `
            <div class="news-item">
                <h3>${news.title}</h3>
                <p>${news.content}</p>
                <small>القسم: ${news.category}</small>

                <button onclick="editNews(${index})">تعديل</button>
                <button onclick="deleteNews(${index})">حذف</button>
            </div>
        `;
    });
}


function editNews(index) {
    let allNews = JSON.parse(localStorage.getItem("eshwaNews")) || [];
    let news = allNews[index];

    let newTitle = prompt("عدّل عنوان الخبر:", news.title);
    if (newTitle === null) return;

    let newContent = prompt("عدّل محتوى الخبر:", news.content);
    if (newContent === null) return;

    let newCategory = prompt("عدّل قسم الخبر:", news.category);
    if (newCategory === null) return;

    news.title = newTitle;
    news.content = newContent;
    news.category = newCategory;

    localStorage.setItem("eshwaNews", JSON.stringify(allNews));
    renderAdminNews();

    alert("تم تعديل الخبر!");
}
function deleteNews(index) {
    conso.log("تم تشغيل دالة الحذف",index);
    let allNews = JSON.parse(localStorage.getItem("eshwaNews")) || [];

    if (index < 0 || index >= allNews.length) return;
    if (confirm("هل تريد حذف هذا الخبر؟")) {
        allNews.splice(index, 1);

        localStorage.setItem("eshwaNews", JSON.stringify(allNews));

        renderAdminNews();

        alert("تم حذف الخبر بنجاح!");
    }
}
// عرض أخبار القسم المختار
const categoryNewsList = document.getElementById("categoryNewsList");

if (categoryNewsList) {
    const params = new URLSearchParams(window.location.search);
    const selectedCategory = params.get("category");

    const selectedCategoryTitle = document.getElementById("selectedCategory");

    if (!selectedCategory) {
        selectedCategoryTitle.textContent = "أخبار القسم";
        categoryNewsList.innerHTML = "<p>اختاري أحد الأقسام بالأعلى لعرض أخباره.</p>";
    } else {
        const categoryNames = {
            "محلية": "أخبار محلية",
            "عالمية": "أخبار عالمية",
            "تقنية": "أخبار التقنية"
        };

        selectedCategoryTitle.textContent =
            categoryNames[selectedCategory] || "أخبار القسم";

        const allNews = JSON.parse(localStorage.getItem("eshwaNews")) || [];

        const filteredNews = allNews.filter(function(news) {
            return news.category === selectedCategory;
        });

        if (filteredNews.length === 0) {
            categoryNewsList.innerHTML =
                "<p>لا توجد أخبار في هذا القسم حاليًا.</p>";
        } else {
            categoryNewsList.innerHTML = "";

            filteredNews.forEach(function(news) {
                categoryNewsList.innerHTML += `
                    <div class="news-item">
                        ${news.image ? `<img src="${news.image}" alt="صورة الخبر" style="width:100%; max-width:400px; border-radius:10px;">` : ""}
                        <h3>${news.title}</h3>
                        <p>${news.content}</p>
                        <small>القسم: ${news.category}</small>
                        <p>${news.date || ""}</p>
                    </div>
                `;
            });
        }
    }
}

renderAdminNews();
