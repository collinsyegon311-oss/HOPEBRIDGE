/* ===================================================================
   HopeBridge — Site configuration
   Replace this with your real admin/support Telegram username
   (without the @) before deploying.
=================================================================== */
const HB_CONFIG = {
  adminTelegramUsername: "HopeBridgeSupport",
};

/**
 * Builds a t.me deep link that opens a chat with the configured admin
 * username and pre-fills the message box with the given text.
 * NOTE: the user must still tap "Send" in Telegram — this cannot send
 * messages on their behalf, and it never includes payment details.
 */
function hbBuildTelegramLink(message) {
  const username = HB_CONFIG.adminTelegramUsername.replace(/^@/, "");
  return `https://t.me/${username}?text=${encodeURIComponent(message)}`;
}
