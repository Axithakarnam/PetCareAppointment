// ================= BASE URL =================
const BASE_URL = "http://localhost:3000";

function validatePassword(password) {

    let pattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

    if (!pattern.test(password)) {
        alert("Password must be:\n- 8+ characters\n- 1 uppercase\n- 1 lowercase\n- 1 number\n- 1 special character");
        return false;
    }

    return true;
}

// ================= REGISTER =================
function clearErrors() {
    document.querySelectorAll(".error").forEach(e => e.innerText = "");
    document.querySelectorAll("input").forEach(i => i.classList.remove("error-border"));
}

function showError(id, message, inputId) {
    document.getElementById(id).innerText = message;
    document.getElementById(inputId).classList.add("error-border");
}

async function registerUser() {

    clearErrors();

    const name = document.getElementById("regName").value.trim();
    const email = document.getElementById("regEmail").value.trim();
    const password = document.getElementById("regPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    let valid = true;

    // Name
    if (!name) {
        showError("nameError", "Name is required", "regName");
        valid = false;
    }

    // Email
    let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
        showError("emailError", "Email is required", "regEmail");
        valid = false;
    } else if (!pattern.test(email)) {
        showError("emailError", "Invalid email format", "regEmail");
        valid = false;
    }

    // Password
    if (password.length < 6) {
        showError("passwordError", "Password must be at least 6 characters", "regPassword");
        valid = false;
    }

    // Confirm Password
    if (password !== confirmPassword) {
        showError("confirmError", "Passwords do not match", "confirmPassword");
        valid = false;
    }

    if (!valid) return;

    // ✅ API CALL (same as before)
    try {
        const res = await fetch("http://localhost:3000/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });

        const data = await res.json();
        alert(data.message || "Registered!");
    } catch (err) {
        alert("Error: " + err.message);
    }
}

// ================= LOGIN =================
async function loginUser() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
        const res = await fetch("http://localhost:3000/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });

        const data = await res.json();

        if (res.ok) {
            localStorage.setItem("userEmail", email);

            alert("Login Successful ✅");
            window.location.href = "HomePage.html";
        } else {
            alert(data.message || "Invalid Email or Password ❌");
        }

    } catch (err) {
        alert("Server not running!");
    }
}

// ================= ADD PET =================
async function addPet() {
    const name = document.getElementById("petName").value;
    const type = document.getElementById("petType").value;
    const age = document.getElementById("petAge").value;
    const ownerEmail = localStorage.getItem("userEmail");

    try {
        const res = await fetch(`${BASE_URL}/addPet`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, type, age, ownerEmail })
        });

        const data = await res.json();
        alert(data.message || "Pet added!");
    } catch (err) {
        alert("Error: " + err.message);
    }
}

// ================= BOOK APPOINTMENT =================
async function bookAppointment(data) {
    try {
        const res = await fetch(`${BASE_URL}/bookAppointment`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data)
        });

        const result = await res.json();

        if (res.ok) {
            alert("Booking Successful ✅");
            window.location.href = "confirmation.html";
        } else {
            alert(result.error || "Booking failed ❌");
        }

    } catch (err) {
        alert("Server not running!");
    }
}

// ================= LOAD APPOINTMENTS =================
async function loadAppointments() {
    const email = localStorage.getItem("userEmail");

    try {
        const res = await fetch(`${BASE_URL}/appointments/${email}`);
        const data = await res.json();

        const container = document.getElementById("appointmentsList");
        container.innerHTML = "";

        data.forEach(app => {
            const div = document.createElement("div");

            div.innerHTML = `
                <p><b>Pet:</b> ${app[2]}</p>
                <p><b>Date:</b> ${app[3]}</p>
                <p><b>Time:</b> ${app[4]}</p>
                <p><b>Service:</b> ${app[5]}</p>
                <p><b>Status:</b> ${app[6]}</p>
                <button onclick="deleteAppointment(${app[0]})">Delete</button>
                <hr>
            `;

            container.appendChild(div);
        });

    } catch (err) {
        console.log(err);
    }
}

// ================= DELETE APPOINTMENT =================
async function deleteAppointment(id) {
    try {
        const res = await fetch(`${BASE_URL}/deleteAppointment/${id}`, {
            method: "DELETE"
        });

        const data = await res.json();
        alert(data.message);

        loadAppointments();
    } catch (err) {
        alert("Error: " + err.message);
    }
}

// ================= ADD REVIEW =================
async function addReview() {
    const rating = document.getElementById("rating").value;
    const comment = document.getElementById("comment").value;
    const ownerEmail = localStorage.getItem("userEmail");

    try {
        const res = await fetch(`${BASE_URL}/addReview`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ownerEmail, rating, comment })
        });

        const data = await res.json();
        alert(data.message || "Review added!");
    } catch (err) {
        alert("Error: " + err.message);
    }
}

// ================= LOGOUT =================
function logout() {
    localStorage.removeItem("userEmail");
    window.location.href = "login.html";
}

// ================= RESET PASSWORD =================
async function resetPassword() {
    const email = document.getElementById("resetEmail").value;
    const newPassword = document.getElementById("newPassword").value;
    const confirmNewPassword = document.getElementById("confirmNewPassword").value;

    
    if (!email || !newPassword || !confirmNewPassword) {
        alert("Please fill all fields");
        return;
    }

    
    if (!validatePassword(newPassword)) return;

    
    if (newPassword !== confirmNewPassword) {
        alert("Passwords do not match ❌");
        return;
    }

    try {
        const res = await fetch(`${BASE_URL}/resetPassword`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, newPassword })
        });

        const data = await res.json();
        alert(data.message || "Password updated!");

        window.location.href = "login.html";

    } catch (err) {
        alert("Error: " + err.message);
    }
}

function togglePassword(fieldId, icon) {

    let input = document.getElementById(fieldId);

    if (input.type === "password") {
        input.type = "text";
        icon.innerText = "🙈"; 
    } else {
        input.type = "password";
        icon.innerText = "👁"; 
    }
}

function validateEmail(email) {

    let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!pattern.test(email)) {
        alert("Please enter a valid email (example: name@gmail.com)");
        return false;
    }

    return true;
}