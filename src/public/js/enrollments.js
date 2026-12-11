/**
 * BAEUM ENROLLMENTS
 * Status changes from the action buttons
 */

$(function () {
  $(".enroll-action").on("click", async function () {
    const button = $(this);
    const id = button.data("id");
    const status = button.data("status");

    if (status === "DELETE" && !confirm("Delete this enrollment?")) return;

    const rowButtons = button.closest("tr").find(".enroll-action");
    rowButtons.prop("disabled", true);

    try {
      await axios.post(`/admin/enrollment/${id}`, { enrollmentStatus: status });
      window.showToast(
        "Enrollment Updated",
        `Enrollment status is now ${status}.`,
        "success",
      );
      // Reload so the tab counts and the filtered list stay correct
      setTimeout(() => window.location.reload(), 900);
    } catch (err) {
      console.error("Enrollment update error:", err);
      rowButtons.prop("disabled", false);
      window.showToast(
        "Update Failed",
        "Could not update the enrollment. Refresh the page and try again.",
        "error",
      );
    }
  });
});
