(function () {
  const data = window.HIGHSIGHT_PORTFOLIO || { photos: [], videos: [] };
  const INITIAL_VIDEOS = 6;

  const workGrid = document.getElementById("workGrid");
  const showMoreBtn = document.getElementById("showMoreVideos");
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");

  const lightbox = document.getElementById("lightbox");
  const lightboxImage = document.getElementById("lightboxImage");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxMeta = document.getElementById("lightboxMeta");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let currentFilter = "all";
  let videosExpanded = false;
  let lightboxIndex = 0;

  const viewablePhotos = data.photos.filter((photo) => photo.src && !photo.placeholder);

  function drivePreview(id) {
    return "https://drive.google.com/file/d/" + id + "/preview";
  }

  function photoCard(photo) {
    const card = document.createElement("article");
    card.className = "work-card";
    card.dataset.kind = "photography";
    card.dataset.id = photo.id;

    const media = document.createElement("div");
    media.className = "work-media";

    if (photo.placeholder || !photo.src) {
      media.innerHTML =
        '<div class="photo-placeholder">' +
        '<div><div class="placeholder-mark">' +
        photo.category.toUpperCase() +
        "</div><p>Reserved studio slot for this collection.</p></div></div>";
    } else {
      const img = document.createElement("img");
      img.src = photo.src;
      img.alt = photo.alt || photo.title;
      img.loading = "lazy";
      media.appendChild(img);
      media.tabIndex = 0;
      media.setAttribute("role", "button");
      media.setAttribute("aria-label", "Open " + photo.title);
      media.addEventListener("click", () => openLightbox(photo.id));
      media.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openLightbox(photo.id);
        }
      });
    }

    const meta = document.createElement("div");
    meta.className = "work-meta";
    meta.innerHTML =
      "<h3>" +
      photo.title +
      "</h3><p>" +
      photo.subtitle +
      '</p><span class="work-tag">' +
      photo.category +
      "</span>";

    card.appendChild(media);
    card.appendChild(meta);
    return card;
  }

  function videoCard(video) {
    const card = document.createElement("article");
    card.className = "work-card";
    card.dataset.kind = "videography";
    card.dataset.id = video.id;
    card.dataset.driveId = video.driveId;

    const media = document.createElement("div");
    media.className = "work-media";

    const poster = document.createElement("button");
    poster.className = "work-poster";
    poster.type = "button";
    poster.setAttribute("aria-label", "Play " + video.title);

    const thumb = document.createElement("img");
    thumb.src = "https://lh3.googleusercontent.com/d/" + video.driveId + "=w1000";
    thumb.alt = "";
    thumb.loading = "lazy";
    thumb.referrerPolicy = "no-referrer";
    thumb.addEventListener("error", () => thumb.remove());

    const shade = document.createElement("span");
    shade.className = "poster-shade";
    shade.setAttribute("aria-hidden", "true");

    const ui = document.createElement("span");
    ui.className = "poster-ui";
    ui.innerHTML = '<span class="play-btn" aria-hidden="true">▶</span><p>Play studio reel</p>';

    poster.appendChild(thumb);
    poster.appendChild(shade);
    poster.appendChild(ui);
    poster.addEventListener("click", () => playVideo(card, video));

    media.appendChild(poster);

    const meta = document.createElement("div");
    meta.className = "work-meta";
    meta.innerHTML =
      "<h3>" +
      video.title +
      "</h3><p>" +
      video.subtitle +
      '</p><span class="work-tag">Videography</span>';

    card.appendChild(media);
    card.appendChild(meta);
    return card;
  }

  function playVideo(card, video) {
    const media = card.querySelector(".work-media");
    if (!media || media.querySelector("iframe")) return;
    const iframe = document.createElement("iframe");
    iframe.src = drivePreview(video.driveId);
    iframe.title = video.title;
    iframe.allow = "autoplay";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    media.innerHTML = "";
    media.appendChild(iframe);
  }

  function mixedItems() {
    const items = [];
    const photos = data.photos.slice();
    const videos = data.videos.slice();
    const max = Math.max(photos.length, videos.length);
    for (let i = 0; i < max; i += 1) {
      if (photos[i]) items.push({ type: "photo", item: photos[i] });
      if (videos[i]) items.push({ type: "video", item: videos[i] });
    }
    return items;
  }

  function renderWork() {
    if (!workGrid.children.length) {
      mixedItems().forEach((entry) => {
        const card = entry.type === "photo" ? photoCard(entry.item) : videoCard(entry.item);
        workGrid.appendChild(card);
      });
    }

    let visibleVideos = 0;
    let visibleIndex = 0;

    Array.from(workGrid.children).forEach((card) => {
      const kind = card.dataset.kind;
      const matches =
        currentFilter === "all" ||
        (currentFilter === "photography" && kind === "photography") ||
        (currentFilter === "videography" && kind === "videography");

      let hide = !matches;
      if (matches && kind === "videography") {
        visibleVideos += 1;
        if (!videosExpanded && visibleVideos > INITIAL_VIDEOS) hide = true;
      }

      card.classList.toggle("is-hidden", hide);
      card.classList.remove("is-staggered");
      if (!hide) {
        if (visibleIndex % 2 === 1) card.classList.add("is-staggered");
        visibleIndex += 1;
      }
    });

    const totalVideos = currentFilter === "photography" ? 0 : data.videos.length;
    const shouldShowMore =
      currentFilter !== "photography" && !videosExpanded && totalVideos > INITIAL_VIDEOS;
    showMoreBtn.hidden = !shouldShowMore;
  }

  function openLightbox(photoId) {
    const index = viewablePhotos.findIndex((photo) => photo.id === photoId);
    if (index < 0) return;
    lightboxIndex = index;
    updateLightbox();
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.style.overflow = "";
    lightboxImage.removeAttribute("src");
  }

  function updateLightbox() {
    const photo = viewablePhotos[lightboxIndex];
    if (!photo) return;
    lightboxImage.src = photo.src;
    lightboxImage.alt = photo.alt || photo.title;
    lightboxTitle.textContent = photo.title;
    lightboxMeta.textContent = photo.category + " · " + photo.subtitle;
  }

  function stepLightbox(delta) {
    if (!viewablePhotos.length) return;
    lightboxIndex = (lightboxIndex + delta + viewablePhotos.length) % viewablePhotos.length;
    updateLightbox();
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      filterBtns.forEach((other) => {
        const active = other === btn;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-selected", active ? "true" : "false");
      });
      renderWork();
    });
  });

  showMoreBtn.addEventListener("click", () => {
    videosExpanded = true;
    renderWork();
  });

  navToggle.addEventListener("click", () => {
    const open = mobileMenu.classList.toggle("is-open");
    mobileMenu.hidden = !open;
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("is-open");
      mobileMenu.hidden = true;
      navToggle.setAttribute("aria-expanded", "false");
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  lightboxNext.addEventListener("click", () => stepLightbox(1));
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") closeLightbox();
    if (event.key === "ArrowLeft") stepLightbox(-1);
    if (event.key === "ArrowRight") stepLightbox(1);
  });

  const siteHeader = document.getElementById("siteHeader");
  const syncHeader = () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 16);
  };
  window.addEventListener("scroll", syncHeader, { passive: true });
  syncHeader();

  renderWork();
})();
