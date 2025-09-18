document.addEventListener("DOMContentLoaded", () => {
  const API_BASE_URL =
    "https://backend-javascript-sahabat-gula-166777420148.asia-southeast1.run.app";
  const ACCESS_TOKEN =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImIyMDU0MmM5LTQzODYtNDYzNi1iOTA2LTg2M2YzNmNiYzdkZCIsImVtYWlsIjoiZml0cmlAc2FoYWJhdGd1bGEuY29tIiwicm9sZSI6ImFkbWluIiwidXNlcm5hbWUiOiJmaXRyaSIsImlhdCI6MTc1ODE2NDA1MCwiZXhwIjoxNzU4NzY4ODUwfQ.eqAJimZiUfUdjO3_ACnPDasMX7dqOUTPug9SqxPQ2qc";

  const listView = document.getElementById("listView");
  const formView = document.getElementById("formView");
  const detailView = document.getElementById("detailView");
  const eventListContainer = document.getElementById("eventListContainer");
  const eventDetailContainer = document.getElementById("eventDetailContainer");
  const eventForm = document.getElementById("eventForm");
  const addEventBtn = document.getElementById("addEventBtn");
  const backToListBtnForm = document.getElementById("backToListBtnForm");
  const backToListBtnDetail = document.getElementById("backToListBtnDetail");
  const submitBtn = document.getElementById("submitBtn");
  const categorySelect = document.getElementById("category_id");
  const coverInput = document.getElementById("cover_file");
  const imagePreviewWrapper = document.getElementById("imagePreviewWrapper");
  const imagePreview = document.getElementById("imagePreview");
  const removeImageBtn = document.getElementById("removeImageBtn");

  const quill = new Quill("#editor", {
    theme: "snow",
    modules: {
      toolbar: [
        [{ header: [1, 2, 3, false] }],
        ["bold", "italic", "underline", "strike"],
        [{ list: "ordered" }, { list: "bullet" }],
        ["link", "image", "blockquote"],
        ["clean"],
      ],
    },
  });

  const showView = (viewToShow) => {
    [listView, formView, detailView].forEach(
      (view) => (view.style.display = "none")
    );
    viewToShow.style.display = "block";
  };

  const basePath = window.location.pathname.split("?")[0];
  const navigateTo = (path) => {
    history.pushState({}, "", path);
    handleRouteChange();
  };

  const handleRouteChange = () => {
    const params = new URLSearchParams(window.location.search);
    const eventId = params.get("id");
    const action = params.get("action");

    if (eventId) {
      showView(detailView);
      fetchEventById(eventId);
    } else if (action === "tambah") {
      showView(formView);
      resetForm();
      fetchEventCategories();
    } else {
      showView(listView);
      fetchEvents();
    }
  };

  const fetchEvents = async () => {
    eventListContainer.innerHTML =
      '<div class="spinner-wrapper"><div class="spinner"></div></div>';
    try {
      const response = await fetch(`${API_BASE_URL}/events`);
      if (!response.ok) throw new Error("Gagal memuat event.");
      const result = await response.json();
      renderEventList(result.data);
    } catch (error) {
      console.error("Fetch Events Error:", error);
      eventListContainer.innerHTML = `<p>Gagal memuat event. Error: ${error.message}</p>`;
    }
  };

  const fetchEventById = async (id) => {
    eventDetailContainer.innerHTML =
      '<div class="spinner-wrapper"><div class="spinner"></div></div>';
    try {
      const response = await fetch(`${API_BASE_URL}/events/${id}`);
      if (!response.ok)
        throw new Error(`Event dengan ID ${id} tidak ditemukan.`);
      const result = await response.json();

      const eventData = result.data ? result.data.event : null;

      if (eventData && eventData.id) {
        renderEventDetail(eventData);
      } else {
        throw new Error("Artikel tidak ditemukan dalam respons API.");
      }
    } catch (error) {
      console.error("Fetch Event By ID Error:", error);
      eventDetailContainer.innerHTML = `<p style="text-align:center; color: var(--danger-color);">Gagal memuat detail event. <br><strong>Pesan Error:</strong> ${error.message}</p>`;
    }
  };

  const fetchEventCategories = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/event-categories`);
      const result = await response.json();
      categorySelect.innerHTML = '<option value="">Pilih Kategori...</option>';
      result.data.forEach((cat) =>
        categorySelect.add(new Option(cat.name, cat.id))
      );
    } catch (error) {
      console.error("Gagal memuat kategori event:", error);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setLoadingState(true);

    const formData = new FormData();
    const fields = [
      "title",
      "event_date",
      "event_start",
      "event_end",
      "location",
      "location_detail",
      "category_id",
      "category_name",
    ];
    fields.forEach((id) => {
      const element = document.getElementById(id);
      if (element && element.value) {
        formData.append(id, element.value);
      }
    });

    const content = JSON.stringify(quill.getContents());
    if (content.length > 11) formData.append("content", content); // Cek jika editor tidak kosong

    if (coverInput.files.length > 0) {
      formData.append("cover_file", coverInput.files[0]);
    }

    try {
      const response = await fetch(`${API_BASE_URL}/events`, {
        method: "POST",
        headers: { Authorization: `Bearer ${ACCESS_TOKEN}` },
        body: formData,
      });
      const result = await response.json();
      if (!response.ok)
        throw new Error(result.message || "Gagal menyimpan event.");
      Swal.fire({
        icon: "success",
        title: "Berhasil!",
        text: "Event berhasil disimpan.",
      });
      navigateTo(window.location.pathname.split("?")[0]);
    } catch (error) {
      Swal.fire({ icon: "error", title: "Gagal", text: error.message });
    } finally {
      setLoadingState(false);
    }
  };

  const renderEventList = (events) => {
    eventListContainer.innerHTML = "";
    if (!events || events.length === 0) {
      eventListContainer.innerHTML =
        '<p style="text-align: center; padding: 1rem;">Belum ada event.</p>';
      return;
    }
    events.forEach((event) => {
      const card = document.createElement("a");
      card.className = "event-card";
      card.href = `?id=${event.id}`;
      card.onclick = (e) => {
        e.preventDefault();
        navigateTo(`?id=${event.id}`);
      };

      card.innerHTML = `
            <img src="${
              event.cover_url || "https://placehold.co/150x100?text=No+Cover"
            }" alt="${event.title}" class="event-card-cover">
            <div class="event-card-content">
                <h3>${event.title}</h3>
                <p class="event-card-snippet"><strong>Tanggal:</strong> ${new Date(
                  event.event_date
                ).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}</p>
                <p class="event-card-snippet"><strong>Lokasi:</strong> ${
                  event.location || "N/A"
                }</p>
            </div>
        `;
      eventListContainer.appendChild(card);
    });
  };

  const renderEventDetail = (event) => {
    eventDetailContainer.innerHTML = `
        <img src="${
          event.cover_url || "https://placehold.co/600x400?text=No+Cover"
        }" alt="${event.title}" class="detail-cover">
        <h1 class="detail-title">${event.title}</h1>
        <p class="detail-meta">
            <strong>Tanggal:</strong> ${new Date(
              event.event_date
            ).toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })}<br>
            <strong>Waktu:</strong> ${event.event_start.substring(
              0,
              5
            )} - ${event.event_end.substring(0, 5)} WITA<br>
            <strong>Lokasi:</strong> ${event.location || "N/A"} - ${
      event.location_detail || ""
    }
        </p>
        <div id="detailContent" class="detail-content"></div>
    `;
    const detailContentQuill = new Quill("#detailContent", {
      theme: "snow",
      modules: { toolbar: false },
      readOnly: true,
    });
    try {
      detailContentQuill.setContents(JSON.parse(event.content));
    } catch (e) {
      document.getElementById(
        "detailContent"
      ).innerHTML = `<div class="ql-editor">${event.content}</div>`;
    }
  };

  const resetForm = () => {
    eventForm.reset();
    quill.setContents([]);
    resetImageSelection();
  };
  const handleImagePreview = (file) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        imagePreview.src = e.target.result;
      };
      reader.readAsDataURL(file);
      imagePreviewWrapper.style.display = "block";
    }
  };
  const resetImageSelection = () => {
    coverInput.value = "";
    imagePreviewWrapper.style.display = "none";
  };
  const setLoadingState = (isLoading) => {
    submitBtn.disabled = isLoading;
    submitBtn.classList.toggle("loading", isLoading);
    submitBtn.querySelector(".btn-text").textContent = isLoading
      ? "Menyimpan..."
      : "Simpan Event";
  };

  addEventBtn.addEventListener("click", () =>
    navigateTo(`${basePath}?action=tambah`)
  );
  backToListBtnForm.addEventListener("click", () => navigateTo(basePath));
  backToListBtnDetail.addEventListener("click", () => navigateTo(basePath));
  eventForm.addEventListener("submit", handleFormSubmit);
  coverInput.addEventListener("change", () =>
    handleImagePreview(coverInput.files[0])
  );
  removeImageBtn.addEventListener("click", resetImageSelection);
  ["dragover", "dragleave", "drop"].forEach((eventName) =>
    fileDropArea.addEventListener(eventName, (e) => e.preventDefault())
  );

  fileDropArea.addEventListener("dragover", () =>
    fileDropArea.classList.add("dragover")
  );

  fileDropArea.addEventListener("dragleave", () =>
    fileDropArea.classList.remove("dragover")
  );

  fileDropArea.addEventListener("drop", (e) => {
    fileDropArea.classList.remove("dragover");

    if (e.dataTransfer.files.length) {
      coverInput.files = e.dataTransfer.files;

      handleImagePreview(coverInput.files[0]);
    }
  });

  fileDropArea.addEventListener("click", () => coverInput.click());
  window.addEventListener("popstate", handleRouteChange);
  handleRouteChange();
});
