console.log("Welcome to ESHWA NEWS!");

function showMessage() {
    alert("Welcome to ESHWA NEWS");
}
function goToPage(page) {
    window.location.href = page;
}
const newsForm = document.getElementById("newsForm");

if (newsForm) {
    newsForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const title = document.getElementById("title").value;
        const content = document.getElementById("content").value;
        const category = document.getElementById("category").value;

        const news = {
            title: title,
            content: content,
            category: category,
            date: new Date().toLocaleDateString("ar-SA")
        };

        let allNews = JSON.parse(localStorage.getItem("eshwaNews")) || [];

        allNews.push(news);

        localStorage.setItem("eshwaNews", JSON.stringify(allNews));

        alert("تمت إضافة الخبر بنجاح!");

        newsForm.reset();
    });
}