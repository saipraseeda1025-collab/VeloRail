
const forgotPasswordForm =
    document.getElementById("forgotPasswordForm");

const emailInput = document.getElementById("email");
const message = document.getElementById("message");

forgotPasswordForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email = emailInput.value.trim();

    if (!email) {
        message.textContent = "Please enter your email address.";
        message.style.color = "red";
        return;
    }

    message.textContent =
        "Password reset functionality is awaiting backend integration.";

    message.style.color = "#1769aa";

});
