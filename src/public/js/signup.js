$(function () {
  console.log("Baeum Signup Controller Initialized");

  const imageInput = $("#input-file");
  const previewImg = $("#signup-avatar-preview");
  const fileNameDisplay = $("#avatar-file-name");

  // Live Avatar Preview
  imageInput.on("change", function () {
    const file = this.files[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      $("#form-error").text("Please select a JPG, PNG, or WEBP image file.");
      this.value = "";
      return;
    }

    if (fileNameDisplay.length) {
      fileNameDisplay.text(file.name);
    }

    const reader = new FileReader();
    reader.onload = function (e) {
      previewImg.attr("src", e.target.result);
      window.showToast(
        "Logo Loaded",
        "Academy logo preview updated.",
        "info",
      );
    };
    reader.readAsDataURL(file);
  });

  // Client-Side Validation on Submit
  $("#signup-form").on("submit", function (e) {
    const nick = $(".member-nick").val().trim();
    const phone = $(".member-phone").val().trim();
    const password = $(".member-password").val();
    const confirmPassword = $(".confirm-password").val();

    let message = "";
    if (!nick) message = "Please enter your academy name.";
    else if (!phone) message = "Please enter a contact telephone.";
    else if (!password) message = "Please create a password.";
    else if (password !== confirmPassword)
      message = "The passwords do not match.";
    else if (!imageInput[0].files.length)
      message = "Please select an academy logo.";

    $("#form-error").text(message);
    if (message) e.preventDefault();
  });
});
