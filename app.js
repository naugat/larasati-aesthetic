/* Larasati Aesthetic Clinic — interaksi halaman */
(() => {
  "use strict";

  const WA_NUMBER = "6285174272496";

  /* ------------------------------------------------------------
     Header: bayangan saat scroll
     ------------------------------------------------------------ */
  const header = document.getElementById("site-header");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ------------------------------------------------------------
     Menu mobile
     ------------------------------------------------------------ */
  const navToggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("primary-nav");

  const closeNav = () => {
    if (!nav || !navToggle) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Buka menu navigasi");
  };

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeNav();
    });

    document.addEventListener("click", (event) => {
      if (!nav.classList.contains("is-open")) return;
      if (!nav.contains(event.target) && !navToggle.contains(event.target)) closeNav();
    });
  }

  /* ------------------------------------------------------------
     Animasi muncul saat scroll
     ------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && revealItems.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------
     FAQ: buka satu item, tutup yang lain
     ------------------------------------------------------------ */
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* ------------------------------------------------------------
     Highlight menu aktif sesuai bagian yang terlihat
     ------------------------------------------------------------ */
  const navLinks = Array.from(document.querySelectorAll('#primary-nav a[href^="#"]'));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------
     Form kunjungan → WhatsApp
     ------------------------------------------------------------ */
  const form = document.getElementById("booking-form");
  if (form) {
    const note = document.getElementById("form-note");
    const defaultNote = note ? note.textContent : "";
    const nama = form.querySelector("#nama");
    const whatsapp = form.querySelector("#whatsapp");
    const treatment = form.querySelector("#treatment");
    const tanggal = form.querySelector("#tanggal");
    const waktu = form.querySelector("#waktu");
    const catatan = form.querySelector("#catatan");

    // Tanggal minimal = hari ini
    if (tanggal) {
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, "0");
      const dd = String(today.getDate()).padStart(2, "0");
      tanggal.min = `${yyyy}-${mm}-${dd}`;
    }

    const setNote = (message, state) => {
      if (!note) return;
      note.textContent = message;
      note.classList.remove("is-error", "is-success");
      if (state) note.classList.add(state);
    };

    const resetNote = () => {
      if (!note) return;
      note.textContent = defaultNote;
      note.classList.remove("is-error", "is-success");
    };

    const formatTanggal = (value) => {
      if (!value) return "";
      const date = new Date(value + "T00:00:00");
      if (Number.isNaN(date.getTime())) return value;
      return date.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      });
    };

    [nama, whatsapp, treatment].forEach((field) => {
      if (!field) return;
      field.addEventListener("input", () => {
        field.classList.remove("is-invalid");
        resetNote();
      });
      field.addEventListener("change", () => {
        field.classList.remove("is-invalid");
        resetNote();
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameValue = (nama.value || "").trim();
      const waValue = (whatsapp.value || "").trim();

      let firstInvalid = null;
      if (nameValue.length < 2) {
        nama.classList.add("is-invalid");
        firstInvalid = firstInvalid || nama;
      }
      const digits = waValue.replace(/\D/g, "");
      if (digits.length < 9) {
        whatsapp.classList.add("is-invalid");
        firstInvalid = firstInvalid || whatsapp;
      }
      if (!treatment.value) {
        treatment.classList.add("is-invalid");
        firstInvalid = firstInvalid || treatment;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        setNote("Mohon lengkapi nama, nomor WhatsApp yang valid, dan pilihan treatment Anda.", "is-error");
        return;
      }

      const lines = [
        "Halo Larasati Aesthetic Clinic, saya ingin membuat jadwal kunjungan.",
        "",
        `Nama: ${nameValue}`,
        `No. WhatsApp: ${waValue}`,
        `Treatment: ${treatment.value}`,
      ];

      if (tanggal && tanggal.value) lines.push(`Tanggal preferensi: ${formatTanggal(tanggal.value)}`);
      if (waktu && waktu.value && waktu.value !== "Fleksibel") lines.push(`Waktu preferensi: ${waktu.value}`);
      if (catatan && catatan.value.trim()) lines.push(`Catatan: ${catatan.value.trim()}`);
      lines.push("", "Terima kasih.");

      const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
      setNote("Pesan WhatsApp sedang dibuka… Jika tidak terbuka otomatis, izinkan pop-up lalu coba lagi.", "is-success");
      window.open(url, "_blank", "noopener");
    });
  }

  /* ------------------------------------------------------------
     Footer: tahun berjalan otomatis
     ------------------------------------------------------------ */
  const yearNodes = document.querySelectorAll("[data-year]");
  yearNodes.forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });
})();
