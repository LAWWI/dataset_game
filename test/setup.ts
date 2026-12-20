// jsdom has no scrolling; the app scrolls to the top on each screen.
window.scrollTo = (() => {}) as typeof window.scrollTo
