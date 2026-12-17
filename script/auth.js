const appBase = new URL("../", document.currentScript.src);

document.addEventListener("DOMContentLoaded", function () {
    const authMessage = document.getElementById("auth-message");
    const appUrl = path => new URL(path.replace(/^\/+/, ""), appBase).toString();

    document.querySelectorAll("[data-password-toggle]").forEach(toggle => {
        const passwordField = document.getElementById(toggle.getAttribute("aria-controls"));
        const icon = toggle.querySelector("img");
        if (!passwordField || !icon) return;

        toggle.addEventListener("click", () => {
            const showPassword = passwordField.type === "password";
            passwordField.type = showPassword ? "text" : "password";
            const label = showPassword ? "Hide password" : "Show password";
            toggle.setAttribute("aria-label", label);
            toggle.setAttribute("title", label);
            toggle.setAttribute("aria-pressed", String(showPassword));
            icon.src = showPassword ? toggle.dataset.hideSrc : toggle.dataset.showSrc;
        });
    });

    const showAuthMessage = function (text, type) {
        if (!authMessage) return;
        authMessage.textContent = text;
        authMessage.className = "auth-message show " + type;
    };

    const requestAuthApi = async function (endpoint, body) {
        let response;
        try {
            response = await fetch(appUrl(endpoint), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body)
            });
        } catch {
            throw new Error("ThreadCraft is unreachable. Start Apache and open the project through its localhost URL.");
        }

        const apiUrl = new URL(appUrl(endpoint));
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.toLowerCase().includes("application/json")) {
            throw new Error(`The authentication API at ${apiUrl.origin} returned HTTP ${response.status}. Start Apache and open the project through its localhost URL.`);
        }

        let result;
        try {
            result = await response.json();
        } catch {
            throw new Error(`The authentication API at ${apiUrl.origin} returned an invalid response. Start Apache and open the project through its localhost URL.`);
        }
        return { response: response, result: result };
    };

    const signupForm = document.getElementById("signupForm");
    if (signupForm) {
        const emailField = document.getElementById("email");
        const passwordField = document.getElementById("password");
        const confirmField = document.getElementById("confirm-password");
        const emailError = document.getElementById("email-error");
        const passwordError = document.getElementById("password-error");
        const confirmError = document.getElementById("confirm-error");

        const setFieldError = function (input, errorElem, text) {
            if (!input || !errorElem) return;
            errorElem.textContent = text;
            if (text) input.classList.add("invalid");
            else input.classList.remove("invalid");
        };

        const checkPassword = function () {
            if (passwordField.value.length > 0 && passwordField.value.length < 8) {
                setFieldError(passwordField, passwordError, "Password must be at least 8 characters.");
                return;
            }
            setFieldError(passwordField, passwordError, "");
        };

        const checkConfirm = function () {
            if (confirmField.value.length > 0 && confirmField.value !== passwordField.value) {
                setFieldError(confirmField, confirmError, "Passwords do not match.");
                return;
            }
            setFieldError(confirmField, confirmError, "");
        };

        passwordField.addEventListener("input", function () {
            checkPassword();
            checkConfirm();
        });
        confirmField.addEventListener("input", checkConfirm);
        emailField.addEventListener("input", function () {
            setFieldError(emailField, emailError, "");
        });

        signupForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const fullname = document.getElementById("fullname").value.trim();
            const email = emailField.value.trim().toLowerCase();
            const password = passwordField.value;
            const confirmPassword = confirmField.value;

            setFieldError(emailField, emailError, "");
            setFieldError(passwordField, passwordError, "");
            setFieldError(confirmField, confirmError, "");

            if (password.length < 8) {
                setFieldError(passwordField, passwordError, "Password must be at least 8 characters.");
                showAuthMessage("Please fix the errors below.", "error");
                passwordField.focus();
                return;
            }
            if (password !== confirmPassword) {
                setFieldError(confirmField, confirmError, "Passwords do not match.");
                showAuthMessage("Please fix the errors below.", "error");
                confirmField.focus();
                return;
            }

            try {
                const { response, result } = await requestAuthApi("/api/signup", {
                    fullname: fullname,
                    email: email,
                    password: password
                });
                if (!response.ok) {
                    if (response.status === 409) {
                        setFieldError(emailField, emailError, result && result.error);
                        emailField.focus();
                    }
                    showAuthMessage(result && result.error || "Unable to create your account.", "error");
                    return;
                }

                const successModal = document.getElementById("success-modal");
                if (successModal) successModal.classList.add("show");
                setTimeout(function () {
                    window.location.href = "login.html";
                }, 2000);
            } catch (error) {
                showAuthMessage(error.message || "Unable to create your account.", "error");
            }
        });
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value;
            try {
                const { response, result } = await requestAuthApi("/api/login", {
                    email: email,
                    password: password
                });
                if (!response.ok) {
                    showAuthMessage(result && result.error || "Invalid email or password.", "error");
                    return;
                }

                showAuthMessage("Login successful! Redirecting...", "success");
                setTimeout(function () {
                    window.location.href = "../customer.php";
                }, 1000);
            } catch (error) {
                showAuthMessage(error.message || "Unable to log in.", "error");
            }
        });
    }

});
