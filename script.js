const copyEmailButtons = document.querySelectorAll("[data-copy-email]");
let emailToast = document.querySelector("#email-copy-toast");
const mobileMenuButton = document.querySelector("[data-mobile-menu-toggle]");
const minorTooltip = document.querySelector("[data-minor-tooltip]");

if (minorTooltip) {
	const minorTooltipTrigger = minorTooltip.querySelector(".minor-tooltip-trigger");
	const minorTooltipPanel = minorTooltip.querySelector(".minor-tooltip-panel");

	function setMinorTooltipOpen(isOpen) {
		minorTooltipTrigger.setAttribute("aria-expanded", String(isOpen));
		minorTooltipPanel.hidden = !isOpen;

		if (isOpen) {
			minorTooltipPanel.style.setProperty("--minor-tooltip-shift", "0px");
			const panelRect = minorTooltipPanel.getBoundingClientRect();
			const leftShift = Math.max(8 - panelRect.left, Math.min(0, window.innerWidth - 8 - panelRect.right));
			minorTooltipPanel.style.setProperty("--minor-tooltip-shift", `${leftShift}px`);
		}
	}

	minorTooltip.addEventListener("pointerenter", (event) => {
		if (event.pointerType === "mouse") {
			setMinorTooltipOpen(true);
		}
	});

	minorTooltip.addEventListener("pointerleave", (event) => {
		if (event.pointerType === "mouse") {
			setMinorTooltipOpen(false);
		}
	});

	minorTooltipTrigger.addEventListener("focus", () => setMinorTooltipOpen(true));
	minorTooltipTrigger.addEventListener("blur", () => {
		if (!minorTooltip.matches(":hover")) {
			setMinorTooltipOpen(false);
		}
	});

	minorTooltipTrigger.addEventListener("click", (event) => {
		if (event.detail === 0 || window.matchMedia("(hover: none)").matches) {
			setMinorTooltipOpen(minorTooltipPanel.hidden);
		}
	});

	document.addEventListener("pointerdown", (event) => {
		if (!minorTooltip.contains(event.target)) {
			setMinorTooltipOpen(false);
		}
	});

	document.addEventListener("keydown", (event) => {
		if (event.key === "Escape" && !minorTooltipPanel.hidden) {
			setMinorTooltipOpen(false);
			minorTooltipTrigger.focus();
		}
	});
}

if (mobileMenuButton) {
	const siteNav = mobileMenuButton.closest(".site-nav");
	const navLinks = siteNav?.querySelector(".nav-links");

	if (siteNav && navLinks) {
		siteNav.classList.add("has-mobile-menu");
		const projectsToggle = navLinks.querySelector(".nav-dropdown-toggle");
		const projectsItem = projectsToggle?.closest(".nav-item--dropdown");
		const projectsMenu = projectsItem?.querySelector(".dropdown-menu");

		if (projectsToggle && projectsMenu) {
			projectsToggle.setAttribute("aria-controls", projectsMenu.id);
			projectsToggle.setAttribute("aria-expanded", "false");
		}

		function setMobileMenuOpen(isOpen) {
			siteNav.classList.toggle("is-menu-open", isOpen);
			mobileMenuButton.setAttribute("aria-expanded", String(isOpen));
			mobileMenuButton.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");

			if (!isOpen && projectsItem && projectsToggle) {
				projectsItem.classList.remove("is-open");
				projectsToggle.setAttribute("aria-expanded", "false");
			}
		}

		mobileMenuButton.addEventListener("click", () => {
			setMobileMenuOpen(mobileMenuButton.getAttribute("aria-expanded") !== "true");
		});

		projectsToggle?.addEventListener("click", (event) => {
			if (!window.matchMedia("(max-width: 760px)").matches) {
				return;
			}

			event.preventDefault();
			const isOpen = projectsItem.classList.toggle("is-open");
			projectsToggle.setAttribute("aria-expanded", String(isOpen));
		});

		navLinks.addEventListener("click", (event) => {
			const link = event.target.closest("a");
			if (link && (link !== projectsToggle || !window.matchMedia("(max-width: 760px)").matches)) {
				setMobileMenuOpen(false);
			}
		});

		document.addEventListener("keydown", (event) => {
			if (event.key === "Escape" && mobileMenuButton.getAttribute("aria-expanded") === "true") {
				setMobileMenuOpen(false);
				mobileMenuButton.focus();
			}
		});
	}
}

const prototypeTabs = document.querySelector(".prototype-tabs");

if (prototypeTabs) {
	const tabs = Array.from(prototypeTabs.querySelectorAll('[role="tab"]'));
	const panels = Array.from(prototypeTabs.querySelectorAll('[role="tabpanel"]'));

	function activatePrototypeTab(tab) {
		tabs.forEach((candidate) => {
			const isActive = candidate === tab;
			candidate.setAttribute("aria-selected", String(isActive));
			candidate.tabIndex = isActive ? 0 : -1;
		});

		panels.forEach((panel) => {
			panel.hidden = panel.id !== tab.getAttribute("aria-controls");
		});
	}

	tabs.forEach((tab, index) => {
		tab.addEventListener("click", () => activatePrototypeTab(tab));
		tab.addEventListener("keydown", (event) => {
			if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
				return;
			}

			event.preventDefault();
			let nextIndex = index;

			if (event.key === "ArrowLeft") {
				nextIndex = (index - 1 + tabs.length) % tabs.length;
			} else if (event.key === "ArrowRight") {
				nextIndex = (index + 1) % tabs.length;
			} else if (event.key === "Home") {
				nextIndex = 0;
			} else if (event.key === "End") {
				nextIndex = tabs.length - 1;
			}

			tabs[nextIndex].focus();
			activatePrototypeTab(tabs[nextIndex]);
		});
	});
}

document.querySelectorAll("[data-image-carousel]").forEach((carousel) => {
	const viewport = carousel.querySelector("[data-carousel-viewport]");
	const slides = Array.from(carousel.querySelectorAll(".image-carousel-slide"));
	const previousButton = carousel.querySelector("[data-carousel-previous]");
	const nextButton = carousel.querySelector("[data-carousel-next]");
	const count = carousel.querySelector("[data-carousel-count]");

	function updateCarousel() {
		const activeIndex = Math.round(viewport.scrollLeft / viewport.clientWidth);
		previousButton.disabled = activeIndex <= 0;
		nextButton.disabled = activeIndex >= slides.length - 1;
		count.textContent = `${activeIndex + 1} / ${slides.length}`;
	}

	previousButton.addEventListener("click", () => {
		viewport.scrollBy({ left: -viewport.clientWidth, behavior: "smooth" });
	});

	nextButton.addEventListener("click", () => {
		viewport.scrollBy({ left: viewport.clientWidth, behavior: "smooth" });
	});

	viewport.addEventListener("scroll", updateCarousel, { passive: true });
	window.addEventListener("resize", updateCarousel);
	updateCarousel();
});

if (copyEmailButtons.length) {
	if (!emailToast) {
		emailToast = document.createElement("div");
		emailToast.className = "email-toast";
		emailToast.id = "email-copy-toast";
		emailToast.setAttribute("role", "status");
		emailToast.setAttribute("aria-live", "polite");
		emailToast.setAttribute("aria-atomic", "true");
		emailToast.hidden = true;

		const toastIcon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
		toastIcon.setAttribute("class", "email-toast-icon");
		toastIcon.setAttribute("viewBox", "0 0 24 24");
		toastIcon.setAttribute("aria-hidden", "true");
		const toastCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
		toastCircle.setAttribute("cx", "12");
		toastCircle.setAttribute("cy", "12");
		toastCircle.setAttribute("r", "10");
		const toastCheck = document.createElementNS("http://www.w3.org/2000/svg", "path");
		toastCheck.setAttribute("d", "m7.5 12.5 3 3 6-7");
		toastIcon.append(toastCircle, toastCheck);

		const toastMessage = document.createElement("span");
		toastMessage.textContent = "Email copied to clipboard.";
		emailToast.append(toastIcon, toastMessage);
		document.body.append(emailToast);
	}

	let emailToastTimer;

	function fallbackCopyText(text) {
		const textArea = document.createElement("textarea");
		textArea.value = text;
		textArea.setAttribute("readonly", "");
		textArea.style.position = "fixed";
		textArea.style.opacity = "0";
		document.body.append(textArea);
		textArea.select();
		const copied = document.execCommand("copy");
		textArea.remove();
		return copied;
	}

	for (const copyEmailButton of copyEmailButtons) {
		copyEmailButton.addEventListener("click", async () => {
			const email = "cmkchloe@tktechs.com";
			let copied = false;

			try {
				if (navigator.clipboard?.writeText) {
					await navigator.clipboard.writeText(email);
					copied = true;
				}
			} catch {
				copied = fallbackCopyText(email);
			}

			if (!copied) {
				copied = fallbackCopyText(email);
			}
			if (!copied) {
				return;
			}

			let buttonLabel = copyEmailButton.querySelector("span");
			if (!buttonLabel) {
				buttonLabel = document.createElement("span");
				copyEmailButton.append(buttonLabel);
			}
			buttonLabel.textContent = email;
			copyEmailButton.setAttribute("aria-label", email);
			copyEmailButton.classList.add("is-copied");

			window.clearTimeout(emailToastTimer);
			emailToast.hidden = false;
			window.requestAnimationFrame(() => emailToast.classList.add("is-visible"));
			emailToastTimer = window.setTimeout(() => {
				emailToast.classList.remove("is-visible");
				emailToast.hidden = true;
			}, 4000);
		});
	}
}
