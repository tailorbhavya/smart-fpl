// Placeholder avatar showing the player's initials. Swap for a real photo later.
export default function Avatar({ player, large = false }) {
  // First and last name, so "Virgil van Dijk" gives "VD".
  const words = player.fullName.split(" ");
  const initials = (words[0][0] + words[words.length - 1][0]).toUpperCase();

  return (
    <span className={large ? "avatar avatar-lg" : "avatar"} aria-hidden="true">
      {initials}
    </span>
  );
}
