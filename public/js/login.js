const loginForm =
    document.getElementById("loginForm");

const username =
    document.getElementById("username");

const password =
    document.getElementById("password");

const loginMessage =
    document.getElementById("loginMessage");

const showPassword =
    document.getElementById("showPassword");



// ==========================================
// IF ALREADY LOGGED IN
// ==========================================

if (
    sessionStorage.getItem("isLoggedIn")
    === "true"
) {

    window.location.href =
        "index.html";

}



// ==========================================
// SHOW / HIDE PASSWORD
// ==========================================

showPassword.addEventListener(
    "change",
    function () {

        if (showPassword.checked) {

            password.type =
                "text";

        } else {

            password.type =
                "password";

        }

    }
);



// ==========================================
// LOGIN
// ==========================================

loginForm.addEventListener(
    "submit",
    function (event) {

        event.preventDefault();


        const enteredUsername =
            username.value.trim();

        const enteredPassword =
            password.value;


        // Demo username and password
        const correctUsername =
            "admin";

        const correctPassword =
            "1234";


        if (
            enteredUsername === correctUsername
            &&
            enteredPassword === correctPassword
        ) {

            sessionStorage.setItem(
                "isLoggedIn",
                "true"
            );


            sessionStorage.setItem(
                "loggedInUser",
                enteredUsername
            );


            loginMessage.style.color =
                "#16a34a";


            loginMessage.textContent =
                "Login successful!";


            setTimeout(
                function () {

                    window.location.href =
                        "index.html";

                },
                500
            );

        } else {

            loginMessage.style.color =
                "#dc2626";


            loginMessage.textContent =
                "Invalid username or password.";

        }

    }
);