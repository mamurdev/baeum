/**
 * BAEUM COURSES / CATALOG MANAGEMENT INTERACTIVITY
 * Filtering, create/edit panel, image previews and inline status changes
 */

$(function () {
  const panel = document.getElementById("course-panel");
  const form = document.getElementById("course-form");
  const error = $("#course-form-error");
  let editingId = null;

  // Open the panel empty (create) or filled from a table row (edit)
  function openPanel(row) {
    form.reset();
    error.text("");
    $(".image-slot-preview").hide().attr("src", "");
    editingId = row ? row.attr("data-id") : null;

    $("#course-panel-title").text(row ? "Edit course" : "New course");
    $("#course-submit-btn").text(row ? "Save changes" : "Create course");
    // Images can only be uploaded when a course is created
    $("#course-images").toggle(!row);

    if (row) {
      $("#form-course-name").val(row.attr("data-name"));
      $("#form-course-category").val(row.attr("data-category"));
      $("#form-course-duration").val(row.attr("data-duration"));
      $("#form-course-price").val(row.attr("data-price"));
      $("#form-course-description").val(row.attr("data-description"));
    } else {
      $("#form-course-category").val("PROGRAMMING");
    }

    panel.showModal();
    $("#form-course-name").trigger("focus");
  }

  $("#new-course-btn").on("click", () => openPanel(null));
  $(".course-table-row .course-edit-btn").on("click", function () {
    openPanel($(this).closest("tr"));
  });
  $(".panel-close").on("click", () => panel.close());

  // Image previews
  $(".image-slot-input").on("change", function () {
    const preview = $(this).siblings(".image-slot-preview");
    const file = this.files[0];
    if (!file) return preview.hide();

    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      this.value = "";
      preview.hide();
      error.text("Please upload only JPG, PNG, or WEBP images.");
      return;
    }

    error.text("");
    preview.attr("src", URL.createObjectURL(file)).show();
  });

  function validate(data) {
    if (!data.courseName) return "Please give the course a name.";
    if (data.coursePrice === "" || Number(data.coursePrice) < 0)
      return "Please enter a valid price.";
    if (!data.courseDescription) return "Please describe the course.";
    if (!editingId && !$(".image-slot-input")[0].files.length)
      return "Please upload a cover image.";
    return "";
  }

  $(form).on("submit", async function (e) {
    const data = {
      courseName: $("#form-course-name").val().trim(),
      courseCategory: $("#form-course-category").val(),
      courseDuration: $("#form-course-duration").val(),
      coursePrice: $("#form-course-price").val().trim(),
      courseDescription: $("#form-course-description").val().trim(),
    };

    const message = validate(data);
    if (message) {
      e.preventDefault();
      error.text(message);
      return;
    }

    // New courses are submitted as a normal form so the images are uploaded
    if (!editingId) return;

    e.preventDefault();
    try {
      await saveCourse(editingId, data);
      window.location.assign("/admin/course/all?updated=true");
    } catch (err) {
      console.error("Course update error:", err);
      error.text(
        "Could not save. Check that the course name is not already used.",
      );
    }
  });

  async function saveCourse(id, data) {
    const response = await axios.post(`/admin/course/${id}`, data);
    if (!response.data || !response.data.data)
      throw new Error("Update response invalid");
  }

  // Inline status change
  $(".course-status").on("change", async function () {
    const select = $(this);
    const row = select.closest("tr");
    const prevStatus = row.attr("data-status");
    const newStatus = select.val();

    function paint(status) {
      select
        .val(status)
        .removeClass("status-PROCESS status-PAUSE status-DELETE")
        .addClass(`status-${status}`);
      row.attr("data-status", status);
    }

    paint(newStatus);
    try {
      await saveCourse(select.data("id"), { courseStatus: newStatus });
      window.showToast(
        "Course Status Updated",
        `Course status is now ${newStatus}.`,
        "success",
      );
      applyFilters();
    } catch (err) {
      console.error("Status update error:", err);
      paint(prevStatus);
      window.showToast(
        "Update Failed",
        "Could not update course status. Please try again.",
        "error",
      );
    }
  });

  // Client-side filtering
  function applyFilters() {
    const status = $("#filter-status").val();
    const category = $("#filter-category").val();
    const query = $("#filter-search").val().trim().toLowerCase();
    let visible = 0;

    $(".course-table-row").each(function () {
      const row = $(this);
      const match =
        (status === "ALL" || row.attr("data-status") === status) &&
        (category === "ALL" || row.attr("data-category") === category) &&
        row.attr("data-name").toLowerCase().includes(query);
      row.toggle(match);
      if (match) visible++;
    });

    $("#courses-empty-row").toggle(visible === 0);
  }

  $("#filter-status, #filter-category").on("change", applyFilters);
  $("#filter-search").on("input", applyFilters);

  // Messages and actions requested through the URL
  const url = new URL(window.location);
  const created = url.searchParams.get("created");

  if (url.searchParams.get("openCreate") === "true") openPanel(null);

  if (url.searchParams.get("updated") === "true") {
    window.showToast("Course Saved", "Your changes were saved.", "success");
  }

  // Popup after a course creation attempt
  if (created === "true" || created === "false") {
    const success = created === "true";
    const popup = document.getElementById("course-popup");

    popup.classList.toggle("is-error", !success);
    $("#course-popup-icon").attr(
      "class",
      success ? "fa-solid fa-circle-check" : "fa-solid fa-triangle-exclamation",
    );
    $("#course-popup-title").text(
      success ? "Course Created" : "Course Not Created",
    );
    $("#course-popup-message").text(
      success
        ? "Your new course was added to the catalog. Set its status to PROCESS to publish it."
        : "Something went wrong. Check that the course name is not already used, then try again.",
    );
    popup.showModal();
  }

  // Drop the flags so a refresh does not repeat the message
  ["created", "updated", "openCreate"].forEach((key) =>
    url.searchParams.delete(key),
  );
  window.history.replaceState({}, "", url);
});
