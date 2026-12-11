/**
 * BAEUM COURSES / CATALOG MANAGEMENT INTERACTIVITY
 * Instant previews, robust form validation, async status updates, live filtering
 */

$(function () {
  console.log("Baeum Courses Controller Initialized");

  // Create Course Form Drawer Toggle
  const createDrawer = $("#dish-create-card");
  const openBtn = $("#process-btn");
  const cancelBtn = $("#cancel-btn");
  const cancelBtnBottom = $("#cancel-btn-bottom");

  openBtn.on("click", function () {
    createDrawer.slideDown(350, function () {
      $("html, body").animate(
        { scrollTop: createDrawer.offset().top - 80 },
        400,
      );
      $("#form-course-name").focus();
    });
    openBtn.fadeOut(200);
  });

  function closeDrawer() {
    createDrawer.slideUp(250);
    openBtn.fadeIn(200);
  }

  cancelBtn.on("click", closeDrawer);
  cancelBtnBottom.on("click", closeDrawer);

  // Auto-open drawer if requested in query param
  const urlParams = new URLSearchParams(window.location.search);
  if (urlParams.get("openCreate") === "true") {
    openBtn.trigger("click");
  }

  // Popup after a course creation attempt
  const created = urlParams.get("created");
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

    // Drop the flag so a refresh does not show the popup again
    const url = new URL(window.location);
    url.searchParams.delete("created");
    window.history.replaceState({}, "", url);
  }

  // Real-time Course Status Asynchronous Update
  $(".new-course-status").on("change", async function () {
    const select = $(this);
    const id = select.data("id") || this.id;
    const newStatus = select.val();
    const prevStatus = select.data("prev-status") || newStatus;

    // Update visual status styling classes
    select.removeClass("status-PROCESS status-PAUSE status-DELETE");
    select.addClass(`status-${newStatus}`);

    try {
      const response = await axios.post(`/admin/course/${id}`, {
        courseStatus: newStatus,
      });

      if (response.data && response.data.data) {
        select.data("prev-status", newStatus);
        select.blur();
        window.showToast(
          "Course Status Updated",
          `Course status is now ${newStatus}.`,
          "success",
        );
      } else {
        throw new Error("Update response invalid");
      }
    } catch (err) {
      console.error("Status update error:", err);
      select.val(prevStatus);
      select.removeClass("status-PROCESS status-PAUSE status-DELETE");
      select.addClass(`status-${prevStatus}`);
      window.showToast(
        "Update Failed",
        "Could not update course status. Please try again.",
        "error",
      );
    }
  });

  // Image Upload Slots Live Preview Handlers
  function attachSlotPreview(slotIndex) {
    const slot = $(`#slot-${slotIndex}`);
    const input = $(`#file-input-${slotIndex}`);
    const preview = $(`#preview-${slotIndex}`);

    input.on("change", function () {
      const file = this.files[0];
      if (!file) return;

      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!validTypes.includes(file.type)) {
        window.showToast(
          "Invalid Format",
          "Please upload only JPG, PNG, or WEBP images.",
          "error",
        );
        this.value = "";
        return;
      }

      const reader = new FileReader();
      reader.onload = function (e) {
        preview.attr("src", e.target.result).show();
        slot.addClass("has-image");
        slot.find(".overlay-text").text("Change Photo");
      };
      reader.readAsDataURL(file);
    });
  }

  for (let i = 1; i <= 5; i++) {
    attachSlotPreview(i);
  }

  // Robust Client-Side Validation on New Course Form Submit
  $("#create-course-form").on("submit", function (e) {
    const name = $("#form-course-name").val().trim();
    const category = $("#form-course-category").val();
    const price = $("#form-course-price").val().trim();
    const duration = $("#form-course-duration").val();
    const desc = $("#form-course-description").val().trim();
    const coverFile = $("#file-input-1")[0].files[0];

    if (!name) {
      e.preventDefault();
      window.showToast(
        "Title Required",
        "Please provide a name for the course.",
        "error",
      );
      $("#form-course-name").focus();
      return false;
    }

    if (!category) {
      e.preventDefault();
      window.showToast(
        "Category Required",
        "Please select a course category.",
        "error",
      );
      $("#form-course-category").focus();
      return false;
    }

    if (!price || isNaN(Number(price)) || Number(price) < 0) {
      e.preventDefault();
      window.showToast(
        "Price Required",
        "Please provide a valid price.",
        "error",
      );
      $("#form-course-price").focus();
      return false;
    }

    if (!duration) {
      e.preventDefault();
      window.showToast(
        "Duration Required",
        "Please select a course duration.",
        "error",
      );
      $("#form-course-duration").focus();
      return false;
    }

    if (!desc) {
      e.preventDefault();
      window.showToast(
        "Description Required",
        "Please provide a description for the course.",
        "warning",
      );
      $("#form-course-description").focus();
      return false;
    }

    if (!coverFile) {
      e.preventDefault();
      window.showToast(
        "Photo Required",
        "Please upload at least one course photo in Cover Slot 1.",
        "warning",
      );
      $("#slot-1").addClass("pulse-error");
      setTimeout(() => $("#slot-1").removeClass("pulse-error"), 1500);
      return false;
    }

    return true;
  });

  // Client-Side Real-Time Filter & Search
  let activeCategory = "ALL";
  let searchQuery = "";

  function applyFilters() {
    let visibleCount = 0;

    $(".course-table-row").each(function () {
      const row = $(this);
      const rowCategory = (row.data("category") || "").toString().toUpperCase();
      const rowName = (row.data("name") || "").toString().toLowerCase();

      const matchesCategory =
        activeCategory === "ALL" || rowCategory === activeCategory;

      const matchesSearch =
        !searchQuery || rowName.includes(searchQuery.toLowerCase());

      if (matchesCategory && matchesSearch) {
        row.show();
        visibleCount++;
      } else {
        row.hide();
      }
    });

    if (visibleCount === 0) {
      $("#courses-empty-row").show();
    } else {
      $("#courses-empty-row").hide();
    }
  }

  // Category Tabs Click
  $(".filter-tab").on("click", function () {
    $(".filter-tab").removeClass("active");
    $(this).addClass("active");
    activeCategory = $(this).data("category").toString().toUpperCase();
    applyFilters();
  });

  // Search Input
  $("#menu-search").on("input", function () {
    searchQuery = $(this).val().trim();
    applyFilters();
  });
});
