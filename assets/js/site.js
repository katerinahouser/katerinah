// Mobile menu toggle and click-to-zoom lightbox.
(function () {
	// ----- Mobile menu -----
	var toggle = document.querySelector('.menu-toggle');
	if (toggle) {
		toggle.addEventListener('click', function () {
			var open = document.body.classList.toggle('menu-open');
			toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
			toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
		});
	}

	// ----- Lightbox -----
	var images = Array.prototype.slice.call(document.querySelectorAll('img.zoomable'));
	if (!images.length) return;

	var box = document.createElement('div');
	box.className = 'lightbox';
	box.hidden = true;
	box.setAttribute('role', 'dialog');
	box.setAttribute('aria-modal', 'true');
	box.innerHTML =
		'<img alt="">' +
		'<button class="lb-close" type="button" aria-label="Close">&times;</button>' +
		'<button class="lb-prev" type="button" aria-label="Previous image">&larr;</button>' +
		'<button class="lb-next" type="button" aria-label="Next image">&rarr;</button>';
	document.body.appendChild(box);

	var big = box.querySelector('img');
	var current = 0;
	var lastFocus = null;

	function show(i) {
		current = (i + images.length) % images.length;
		var img = images[current];
		big.src = img.getAttribute('data-full') || img.currentSrc || img.src;
		big.alt = img.alt;
	}
	function open(i) {
		lastFocus = document.activeElement;
		show(i);
		box.hidden = false;
		box.querySelector('.lb-close').focus();
		var multi = images.length > 1;
		box.querySelector('.lb-prev').hidden = !multi;
		box.querySelector('.lb-next').hidden = !multi;
	}
	function close() {
		box.hidden = true;
		big.removeAttribute('src');
		if (lastFocus) lastFocus.focus();
	}

	images.forEach(function (img, i) {
		img.tabIndex = 0;
		img.addEventListener('click', function () { open(i); });
		img.addEventListener('keydown', function (e) {
			if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); }
		});
	});

	box.addEventListener('click', function (e) {
		if (e.target.closest('.lb-prev')) { show(current - 1); return; }
		if (e.target.closest('.lb-next')) { show(current + 1); return; }
		close();
	});
	document.addEventListener('keydown', function (e) {
		if (box.hidden) return;
		if (e.key === 'Escape') close();
		else if (e.key === 'ArrowLeft') show(current - 1);
		else if (e.key === 'ArrowRight') show(current + 1);
	});
})();
