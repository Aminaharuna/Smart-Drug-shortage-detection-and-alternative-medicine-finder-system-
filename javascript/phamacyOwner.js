// Sidebar active menu

const menuItems = document.querySelectorAll(".sidebar li");

menuItems.forEach(item => {

    item.addEventListener("click", () => {

        menuItems.forEach(i => i.classList.remove("active"));

        item.classList.add("active");

    });

});

// Dashboard loaded

window.onload = () => {

    console.log("Owner Dashboard Loaded Successfully");

};