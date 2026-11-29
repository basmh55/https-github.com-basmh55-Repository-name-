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
        allNews.forEach(function(news) {
            newsList.innerHTML += `
                <div class="news-item">

                    ${news.image ? `<img src="${news.image}" alt="صورة الخبر" style="width:100%; max-width:400px; border-radius:10px;">` : ""}

                    <h3>${news.title}</h3>
                    <p>${news.content}</p>
                    <small>القسم: ${news.category}</small>
                    <p>${news.date}</p>

                </div>
            `;
        });
    }
}