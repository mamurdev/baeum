/**
 * BAEUM LOGIN
 */

$(function () {
  $("#login-form").on("submit", function (e) {
    let message = "";
    if (!$(".member-nick").val().trim()) message = "Please enter your username.";
    else if (!$(".member-password").val())
      message = "Please enter your password.";

    $("#form-error").text(message);
    if (message) e.preventDefault();
  });
});
