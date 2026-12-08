// A normal <a> that changes page without reloading the whole site.
export default function Link({ to, ...props }) {
  function handleClick(event) {
    // Let the browser handle ctrl/cmd-click, middle-click, etc. (e.g. open in new tab)
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    if (to === window.location.pathname) return;

    window.history.pushState({}, "", to);
    window.dispatchEvent(new PopStateEvent("popstate")); // tells usePath() the URL changed
    window.scrollTo(0, 0);
  }

  return <a href={to} onClick={handleClick} {...props} />;
}
