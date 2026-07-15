/* ==================================
   USER DASHBOARD
================================== */

const welcomeUserName = document.getElementById("welcomeUserName");
const searchInput = document.querySelector(".search-area input");
const searchButton = document.querySelector(".search-area button");

if (welcomeUserName) {
    const storedName = localStorage.getItem("currentUserName");
    welcomeUserName.textContent = storedName ? storedName : "Guest";
}

if (searchButton) {
    searchButton.addEventListener("click", function() {
        let medicine = searchInput.value;

        if (medicine === "") {
            alert("Please enter medicine name");
        } else {
            alert("Searching for: " + medicine);
            // Later this will connect with Django API
        }
    });
}