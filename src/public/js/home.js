/**
 * BAEUM COMMAND CENTER / HOME INTERACTIVITY
 */

$(function () {
  console.log("Baeum Command Center Controller Initialized");

  // Subtle interactive hover ripples on action cards
  $(".baeum-card").on("mouseenter", function () {
    $(this).find(".baeum-card-icon").css("transform", "scale(1.08) rotate(-4deg)");
  }).on("mouseleave", function () {
    $(this).find(".baeum-card-icon").css("transform", "");
  });
});
