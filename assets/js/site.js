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

	// ----- Galleries -----
	// "rows" galleries: like Cargo, pick the row split whose row heights come
	// closest to the target height (row height, as a % of the window height).
	// "columns" galleries: each image goes into the shortest column.
	// On phones both show one image per line, in order.
	var phone = window.matchMedia('(max-width: 768px)');

	function ratio(fig) {
		var ar = parseFloat(fig.getAttribute('data-ar'));
		if (ar) return ar;
		var m = fig.querySelector('img, video');
		var w = m && (m.naturalWidth || m.videoWidth), h = m && (m.naturalHeight || m.videoHeight);
		return w && h ? w / h : 0;
	}

	function watchUnknown(gallery, figs) {
		figs.forEach(function (fig) {
			if (ratio(fig)) return;
			var m = fig.querySelector('img, video');
			if (!m || m._watched) return;
			m._watched = true;
			if (m.tagName === 'IMG') m.loading = 'eager';
			m.addEventListener(m.tagName === 'IMG' ? 'load' : 'loadedmetadata', function () {
				fig.setAttribute('data-ar', ratio(fig));
				layout(gallery);
			});
		});
	}

	function flatten(gallery, figs) {
		gallery.innerHTML = '';
		figs.forEach(function (f) { f.style.flex = ''; gallery.appendChild(f); });
		gallery.classList.remove('is-laid-out');
	}

	function layoutRows(gallery, figs) {
		var width = gallery.clientWidth;
		if (!width) return;
		var target = parseFloat(gallery.getAttribute('data-row-height')) * window.innerHeight;
		var gap = parseFloat(getComputedStyle(gallery).rowGap) || 0;
		var ars = figs.map(function (f) { return ratio(f) || 1.5; });
		var n = figs.length, best = [0], prev = [0];
		for (var j = 1; j <= n; j++) {
			best[j] = Infinity;
			var sum = 0;
			for (var i = j - 1; i >= 0; i--) {
				if (i < j - 1 && figs[i].hasAttribute('data-row-end')) break;
				sum += ars[i];
				var h = (width - gap * (j - i - 1)) / sum;
				var cost = best[i] + Math.pow(target / h - 1, 2);
				if (cost < best[j]) { best[j] = cost; prev[j] = i; }
			}
		}
		var cuts = [];
		for (var k = n; k > 0; k = prev[k]) cuts.unshift([prev[k], k]);
		gallery.innerHTML = '';
		cuts.forEach(function (c) {
			var row = document.createElement('div');
			row.className = 'justify-row';
			for (var x = c[0]; x < c[1]; x++) {
				figs[x].style.flex = (ars[x] * 1000).toFixed(1) + ' 1 0';
				row.appendChild(figs[x]);
			}
			gallery.appendChild(row);
		});
		gallery.classList.add('is-laid-out');
	}

	function layoutColumns(gallery, figs) {
		var n = parseInt(getComputedStyle(gallery).getPropertyValue('--cols'), 10) || 2;
		var cols = [], heights = [];
		gallery.innerHTML = '';
		for (var c = 0; c < n; c++) {
			cols.push(document.createElement('div'));
			cols[c].className = 'col';
			gallery.appendChild(cols[c]);
			heights.push(0);
		}
		figs.forEach(function (f) {
			var c = heights.indexOf(Math.min.apply(null, heights));
			cols[c].appendChild(f);
			heights[c] += 1 / (ratio(f) || 1);
		});
		gallery.classList.add('is-laid-out');
	}

	function layout(gallery) {
		var figs = gallery._figs;
		if (phone.matches) { flatten(gallery, figs); return; }
		if (gallery.classList.contains('justify')) layoutRows(gallery, figs);
		else layoutColumns(gallery, figs);
	}

	var galleries = Array.prototype.slice.call(document.querySelectorAll('.gallery.justify, .gallery.columns'));
	galleries.forEach(function (g) {
		g._figs = Array.prototype.slice.call(g.querySelectorAll('figure'));
		watchUnknown(g, g._figs);
		layout(g);
	});
	if (galleries.length) {
		var timer;
		window.addEventListener('resize', function () {
			clearTimeout(timer);
			timer = setTimeout(function () { galleries.forEach(layout); }, 150);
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
		'<button class="lb-close" type="button" aria-label="Close"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>' +
		'<button class="lb-prev" type="button" aria-label="Previous image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>' +
		'<button class="lb-next" type="button" aria-label="Next image"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button>';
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
