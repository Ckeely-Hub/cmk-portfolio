(() => {
	const positionKey = `scroll-position:${location.pathname}`;
	let position = null;

	try {
		const saved = JSON.parse(sessionStorage.getItem(positionKey));
		if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) position = saved;
	} catch {}

	if (position) {
		const style = document.createElement("style");
		style.textContent = "html.scroll-restoring body{visibility:hidden}";
		document.head.append(style);
		document.documentElement.classList.add("scroll-restoring");
	}

	if ("scrollRestoration" in history) history.scrollRestoration = "manual";

	let restoring = Boolean(position);

	function savePosition() {
		try {
			sessionStorage.setItem(positionKey, JSON.stringify({ x: window.scrollX, y: window.scrollY }));
		} catch {}
	}

	function restorePosition() {
		if (!restoring || !position) return;
		const previousBehavior = document.documentElement.style.scrollBehavior;
		document.documentElement.style.scrollBehavior = "auto";
		window.scrollTo(position.x, position.y);
		document.documentElement.style.scrollBehavior = previousBehavior;
	}

	function stopRestoring() {
		if (!restoring) return;
		restoring = false;
		document.documentElement.classList.remove("scroll-restoring");
		savePosition();
	}

	["wheel", "touchstart", "touchmove"].forEach((eventName) => {
		window.addEventListener(eventName, stopRestoring, { passive: true });
	});

	window.addEventListener("keydown", (event) => {
		if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) stopRestoring();
	});

	window.addEventListener("pointerdown", stopRestoring, { passive: true });

	window.addEventListener("beforeunload", savePosition);
	window.addEventListener("pagehide", savePosition);
	window.addEventListener("scroll", () => {
		if (!restoring) savePosition();
	}, { passive: true });

	function finishRestoration() {
		if (!restoring) return;
		restorePosition();
		requestAnimationFrame(() => {
			if (!restoring) return;
			restorePosition();
			document.documentElement.classList.remove("scroll-restoring");
		});
	}

	restorePosition();

	window.addEventListener("DOMContentLoaded", finishRestoration, { once: true });
	window.addEventListener("load", finishRestoration, { once: true });

	if (document.fonts?.ready) document.fonts.ready.then(restorePosition);

	[100, 300, 600, 1200, 2000].forEach((delay) => {
		window.setTimeout(restorePosition, delay);
	});

	window.setTimeout(stopRestoring, 2500);
})();
