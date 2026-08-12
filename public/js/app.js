// ==========================================
// LOGIN PROTECTION
// ==========================================

if (
    sessionStorage.getItem("isLoggedIn")
    !== "true"
) {

    window.location.href =
        "login.html";

}


// ==========================================
// HTML ELEMENTS
// ==========================================

const bugForm =
    document.getElementById("bugForm");

const bugTitle =
    document.getElementById("bugTitle");

const bugDescription =
    document.getElementById("bugDescription");

const bugAssignee =
    document.getElementById("bugAssignee");

const bugCategory =
    document.getElementById("bugCategory");

const bugPriority =
    document.getElementById("bugPriority");

const submitBtn =
    document.getElementById("submitBtn");

const bugList =
    document.getElementById("bugList");


const searchInput =
    document.getElementById("searchInput");

const statusFilter =
    document.getElementById("statusFilter");

const categoryFilter =
    document.getElementById("categoryFilter");

const priorityFilter =
    document.getElementById("priorityFilter");


const totalBugs =
    document.getElementById("totalBugs");

const openBugs =
    document.getElementById("openBugs");

const progressBugs =
    document.getElementById("progressBugs");

const resolvedBugs =
    document.getElementById("resolvedBugs");


const themeToggle =
    document.getElementById("themeToggle");

const logoutBtn =
    document.getElementById("logoutBtn");


const loggedInUsername =
    document.getElementById(
        "loggedInUsername"
    );

const topUsername =
    document.getElementById(
        "topUsername"
    );

const sidebar =
    document.getElementById("sidebar");

const sidebarToggle =
    document.getElementById(
        "sidebarToggle"
    );


// ==========================================
// BUG DATA
// ==========================================

let bugs = [];

let editingBugId = null;


// ==========================================
// FORMAT DATABASE DATE
// ==========================================

function formatDate(dateValue) {

    if (!dateValue) {
        return "-";
    }

    return new Date(
        dateValue
    ).toLocaleString();

}


// ==========================================
// LOAD BUGS FROM MYSQL
// ==========================================

async function loadBugs() {

    try {

        const response =
            await fetch("/api/bugs");


        if (!response.ok) {

            throw new Error(
                "Could not load bugs."
            );

        }


        bugs =
            await response.json();


        displayBugs();


    } catch (error) {

        console.error(error);


        bugList.innerHTML = `

            <p class="empty-message">
                Could not load bugs
                from database.
            </p>

        `;

    }

}


// ==========================================
// ADD / UPDATE BUG
// ==========================================

bugForm.addEventListener(
    "submit",

    async function (event) {

        event.preventDefault();


        const bugData = {

            title:
                bugTitle.value.trim(),

            description:
                bugDescription.value.trim(),

            assignee:
                bugAssignee.value.trim(),

            category:
                bugCategory.value,

            priority:
                bugPriority.value

        };


        try {


            // UPDATE BUG
            if (editingBugId !== null) {

                const response =
                    await fetch(
                        `/api/bugs/${editingBugId}`,
                        {
                            method: "PUT",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    bugData
                                )
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        "Update failed."
                    );

                }


                editingBugId = null;


                submitBtn.textContent =
                    "+ Add Bug";

            }


            // ADD BUG
            else {

                const response =
                    await fetch(
                        "/api/bugs",
                        {
                            method: "POST",

                            headers: {
                                "Content-Type":
                                    "application/json"
                            },

                            body:
                                JSON.stringify(
                                    bugData
                                )
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        "Add bug failed."
                    );

                }

            }


            bugForm.reset();


            await loadBugs();


        } catch (error) {

            console.error(error);

            alert(
                "Something went wrong."
            );

        }

    }
);


// ==========================================
// DISPLAY BUGS
// ==========================================

function displayBugs() {

    const searchText =
        searchInput.value
            .toLowerCase();


    const selectedStatus =
        statusFilter.value;


    const selectedCategory =
        categoryFilter.value;


    const selectedPriority =
        priorityFilter.value;



    const filteredBugs =
        bugs.filter(function (bug) {


            const title =
                bug.title || "";

            const description =
                bug.description || "";

            const code =
                bug.bugCode || "";

            const assignee =
                bug.assignee || "";

            const category =
                bug.category || "";


            const matchesSearch =

                title
                    .toLowerCase()
                    .includes(searchText)

                ||

                description
                    .toLowerCase()
                    .includes(searchText)

                ||

                code
                    .toLowerCase()
                    .includes(searchText)

                ||

                assignee
                    .toLowerCase()
                    .includes(searchText)

                ||

                category
                    .toLowerCase()
                    .includes(searchText);


            const matchesStatus =

                selectedStatus === "All"

                ||

                bug.status ===
                    selectedStatus;


            const matchesCategory =

                selectedCategory === "All"

                ||

                bug.category ===
                    selectedCategory;


            const matchesPriority =

                selectedPriority === "All"

                ||

                bug.priority ===
                    selectedPriority;


            return (
                matchesSearch &&
                matchesStatus &&
                matchesCategory &&
                matchesPriority
            );

        });


    bugList.innerHTML = "";


    if (filteredBugs.length === 0) {

        bugList.innerHTML = `

            <p class="empty-message">
                No bugs found.
            </p>

        `;

    }

    else {

        filteredBugs.forEach(
            function (bug) {


                const bugCard =
                    document.createElement(
                        "div"
                    );


                bugCard.className =
                    "bug-card";


                bugCard.innerHTML = `

                    <div class="bug-code">
                        ${bug.bugCode}
                    </div>


                    <div class="bug-top">

                        <h3 class="bug-title">
                            ${bug.title}
                        </h3>


                        <span
                            class="badge priority-${bug.priority.toLowerCase()}"
                        >
                            ${bug.priority}
                        </span>

                    </div>


                    <p class="bug-description">
                        ${bug.description}
                    </p>


                    <div class="bug-info">

                        <span class="badge status">
                            ${bug.status}
                        </span>


                        <span class="category-badge">
                            📁 ${bug.category}
                        </span>

                    </div>


                    <div class="assigned-developer">

                        👨‍💻

                        <strong>
                            Assigned To:
                        </strong>

                        ${bug.assignee}

                    </div>


                    <div class="bug-dates">

                        <p>
                            🕒
                            <strong>
                                Created:
                            </strong>

                            ${formatDate(
                                bug.createdAt
                            )}
                        </p>


                        <p>
                            🔄
                            <strong>
                                Updated:
                            </strong>

                            ${formatDate(
                                bug.updatedAt
                            )}
                        </p>

                    </div>


                    <div class="bug-actions">


                        <select
                            onchange="
                                changeStatus(
                                    ${bug.id},
                                    this.value
                                )
                            "
                        >

                            <option
                                value="Open"
                                ${
                                    bug.status ===
                                    "Open"
                                    ? "selected"
                                    : ""
                                }
                            >
                                Open
                            </option>


                            <option
                                value="In Progress"
                                ${
                                    bug.status ===
                                    "In Progress"
                                    ? "selected"
                                    : ""
                                }
                            >
                                In Progress
                            </option>


                            <option
                                value="Resolved"
                                ${
                                    bug.status ===
                                    "Resolved"
                                    ? "selected"
                                    : ""
                                }
                            >
                                Resolved
                            </option>

                        </select>


                        <button
                            class="edit-btn"
                            onclick="
                                editBug(${bug.id})
                            "
                        >
                            Edit
                        </button>


                        <button
                            class="delete-btn"
                            onclick="
                                deleteBug(${bug.id})
                            "
                        >
                            Delete
                        </button>

                    </div>

                `;


                bugList.appendChild(
                    bugCard
                );

            }
        );

    }


    updateDashboard();

}


// ==========================================
// EDIT BUG
// ==========================================

function editBug(id) {

    const bug =
        bugs.find(
            function (bug) {

                return bug.id === id;

            }
        );


    if (!bug) {
        return;
    }


    bugTitle.value =
        bug.title;

    bugDescription.value =
        bug.description;

    bugPriority.value =
        bug.priority;

    bugCategory.value =
        bug.category;


    bugAssignee.value =
        bug.assignee === "Unassigned"
            ? ""
            : bug.assignee;


    editingBugId = id;


    submitBtn.textContent =
        "Update Bug";


    const reportSection =
        document.getElementById(
            "reportSection"
        );


    if (reportSection) {

        reportSection.scrollIntoView({
            behavior: "smooth"
        });

    }

}


// ==========================================
// CHANGE STATUS
// ==========================================

async function changeStatus(
    id,
    newStatus
) {

    try {

        const response =
            await fetch(
                `/api/bugs/${id}/status`,
                {
                    method: "PATCH",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            status:
                                newStatus
                        })
                }
            );


        if (!response.ok) {

            throw new Error(
                "Status update failed."
            );

        }


        await loadBugs();


    } catch (error) {

        console.error(error);

        alert(
            "Could not change status."
        );

    }

}


// ==========================================
// DELETE BUG
// ==========================================

async function deleteBug(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this bug?"
        );


    if (!confirmDelete) {
        return;
    }


    try {

        const response =
            await fetch(
                `/api/bugs/${id}`,
                {
                    method: "DELETE"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Delete failed."
            );

        }


        await loadBugs();


    } catch (error) {

        console.error(error);

        alert(
            "Could not delete bug."
        );

    }

}


// ==========================================
// DASHBOARD
// ==========================================

function updateDashboard() {

    totalBugs.textContent =
        bugs.length;


    openBugs.textContent =
        bugs.filter(
            function (bug) {

                return bug.status ===
                    "Open";

            }
        ).length;


    progressBugs.textContent =
        bugs.filter(
            function (bug) {

                return bug.status ===
                    "In Progress";

            }
        ).length;


    resolvedBugs.textContent =
        bugs.filter(
            function (bug) {

                return bug.status ===
                    "Resolved";

            }
        ).length;

}


// ==========================================
// FILTERS
// ==========================================

searchInput.addEventListener(
    "input",
    displayBugs
);


statusFilter.addEventListener(
    "change",
    displayBugs
);


categoryFilter.addEventListener(
    "change",
    displayBugs
);


priorityFilter.addEventListener(
    "change",
    displayBugs
);


// ==========================================
// DARK MODE
// ==========================================

function updateThemeButton() {

    if (!themeToggle) {
        return;
    }


    if (
        document.body.classList.contains(
            "dark-mode"
        )
    ) {

        themeToggle.textContent =
            "☀️ Light Mode";

    } else {

        themeToggle.textContent =
            "🌙 Dark Mode";

    }

}


const savedTheme =
    localStorage.getItem("theme");


if (savedTheme === "dark") {

    document.body.classList.add(
        "dark-mode"
    );

}


updateThemeButton();


if (themeToggle) {

    themeToggle.addEventListener(
        "click",

        function () {

            document.body
                .classList
                .toggle(
                    "dark-mode"
                );


            const darkMode =
                document.body
                    .classList
                    .contains(
                        "dark-mode"
                    );


            localStorage.setItem(
                "theme",
                darkMode
                    ? "dark"
                    : "light"
            );


            updateThemeButton();

        }
    );

}


// ==========================================
// USERNAME
// ==========================================

const currentUser =
    sessionStorage.getItem(
        "loggedInUser"
    ) || "Admin";


if (loggedInUsername) {

    loggedInUsername.textContent =
        currentUser;

}


if (topUsername) {

    topUsername.textContent =
        currentUser;

}


// ==========================================
// LOGOUT
// ==========================================

if (logoutBtn) {

    logoutBtn.addEventListener(
        "click",

        function () {

            const confirmLogout =
                confirm(
                    "Are you sure you want to logout?"
                );


            if (confirmLogout) {

                sessionStorage.removeItem(
                    "isLoggedIn"
                );

                sessionStorage.removeItem(
                    "loggedInUser"
                );


                window.location.href =
                    "login.html";

            }

        }
    );

}


// ==========================================
// MOBILE SIDEBAR
// ==========================================

if (sidebarToggle && sidebar) {

    sidebarToggle.addEventListener(
        "click",

        function () {

            sidebar.classList.toggle(
                "show"
            );

        }
    );

}


// ==========================================
// SIDEBAR LINKS
// ==========================================

const navLinks =
    document.querySelectorAll(
        ".nav-link"
    );


navLinks.forEach(
    function (link) {

        link.addEventListener(
            "click",

            function () {

                navLinks.forEach(
                    function (item) {

                        item.classList.remove(
                            "active"
                        );

                    }
                );


                link.classList.add(
                    "active"
                );


                if (sidebar) {

                    sidebar.classList.remove(
                        "show"
                    );

                }

            }
        );

    }
);


// ==========================================
// INITIAL LOAD FROM MYSQL
// ==========================================

loadBugs();