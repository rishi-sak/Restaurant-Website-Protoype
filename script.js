      // ── STATE ──
      let currentUser = null;
      let users = JSON.parse(localStorage.getItem("st_users") || "[]");
      let bookings = JSON.parse(localStorage.getItem("st_bookings") || "[]");

      const authModal = new bootstrap.Modal(
        document.getElementById("authModal"),
      );

      // ── NAVBAR SCROLL ──
      const navbar = document.querySelector(".navbar");
      if (document.body.classList.contains("home-page")) {
        const updateNavbar = () => {
          navbar.classList.toggle("scrolled", window.scrollY > 60);
        };
        window.addEventListener("scroll", updateNavbar);
        updateNavbar();
      }

      window.addEventListener("scroll", () => {
        document
          .getElementById("backTop")
          .classList.toggle("show", scrollY > 400);
      });

      // ── AUTH ──
      function openAuth() {
        authModal.show();
      }

      function doLogin(e) {
        e.preventDefault();
        const email = document
          .getElementById("login-email")
          .value.trim()
          .toLowerCase();
        const pass = document.getElementById("login-pass").value;
        const user = users.find(
          (u) => u.email === email && u.password === pass,
        );
        const err = document.getElementById("loginError");
        if (!user) {
          err.textContent = "Invalid email or password. Please try again.";
          err.classList.remove("d-none");
          return;
        }
        err.classList.add("d-none");
        loginUser(user);
      }

      function doSignup(e) {
        e.preventDefault();
        const fname = document.getElementById("su-fname").value.trim();
        const lname = document.getElementById("su-lname").value.trim();
        const email = document
          .getElementById("su-email")
          .value.trim()
          .toLowerCase();
        const phone = document.getElementById("su-phone").value.trim();
        const pass = document.getElementById("su-pass").value;
        const err = document.getElementById("signupError");

        if (users.find((u) => u.email === email)) {
          err.textContent = "An account with this email already exists.";
          err.classList.remove("d-none");
          return;
        }
        if (pass.length < 6) {
          err.textContent = "Password must be at least 6 characters.";
          err.classList.remove("d-none");
          return;
        }
        err.classList.add("d-none");
        const user = {
          id: Date.now(),
          fname,
          lname,
          email,
          phone,
          password: pass,
        };
        users.push(user);
        localStorage.setItem("st_users", JSON.stringify(users));
        loginUser(user);
      }

      function loginUser(user) {
        currentUser = user;
        authModal.hide();
        document.getElementById("authNavItem").classList.add("d-none");
        document.getElementById("userNavItem").classList.remove("d-none");
        document.getElementById("navUserName").textContent = user.fname;
        document.getElementById("loginHint").classList.add("d-none");
        document.getElementById("dashName").textContent = user.fname;
        // Pre-fill reservation form
        document.getElementById("res-fname").value = user.fname;
        document.getElementById("res-lname").value = user.lname;
        document.getElementById("res-email").value = user.email;
        if (user.phone) document.getElementById("res-phone").value = user.phone;
      }

      function logout() {
        currentUser = null;
        document.getElementById("authNavItem").classList.remove("d-none");
        document.getElementById("userNavItem").classList.add("d-none");
        document.getElementById("loginHint").classList.remove("d-none");
        document.getElementById("dashboard").style.display = "none";
        ["res-fname", "res-lname", "res-email", "res-phone"].forEach(
          (id) => (document.getElementById(id).value = ""),
        );
      }

      function switchToSignup() {
        const tab = document.querySelector(
          '#authTab [data-bs-target="#signupTab"]',
        );
        bootstrap.Tab.getOrCreateInstance(tab).show();
      }
      function switchToLogin() {
        const tab = document.querySelector(
          '#authTab [data-bs-target="#loginTab"]',
        );
        bootstrap.Tab.getOrCreateInstance(tab).show();
      }

      // ── RESERVATION ──
      function submitReservation(e) {
        e.preventDefault();
        const fname = document.getElementById("res-fname").value.trim();
        const lname = document.getElementById("res-lname").value.trim();
        const email = document.getElementById("res-email").value.trim();
        const phone = document.getElementById("res-phone").value.trim();
        const date = document.getElementById("res-date").value;
        const time = document.getElementById("res-time").value;
        const guests = document.getElementById("res-guests").value;
        const notes = document.getElementById("res-notes").value.trim();

        const booking = {
          id: Date.now(),
          userId: currentUser ? currentUser.id : null,
          name: fname + " " + lname,
          email,
          phone,
          date,
          time,
          guests,
          notes,
          status: "confirmed",
          created: new Date().toISOString(),
        };
        bookings.push(booking);
        localStorage.setItem("st_bookings", JSON.stringify(bookings));

        document.getElementById("reservationForm").classList.add("d-none");
        document.getElementById("resSuccess").classList.remove("d-none");

        if (currentUser) {
          renderBookings();
          document.getElementById("dashboard").style.display = "block";
        }

        setTimeout(() => {
          document.getElementById("reservationForm").reset();
          document.getElementById("reservationForm").classList.remove("d-none");
          document.getElementById("resSuccess").classList.add("d-none");
          if (currentUser) {
            document.getElementById("res-fname").value = currentUser.fname;
            document.getElementById("res-lname").value = currentUser.lname;
            document.getElementById("res-email").value = currentUser.email;
            if (currentUser.phone)
              document.getElementById("res-phone").value = currentUser.phone;
          }
        }, 5000);
      }

      // ── DASHBOARD ──
      function showDashboard() {
        if (!currentUser) return;
        renderBookings();
        document.getElementById("dashboard").style.display = "block";
        document
          .getElementById("dashboard")
          .scrollIntoView({ behavior: "smooth" });
      }

      function openReservationFromDash() {
        document
          .getElementById("reservations")
          .scrollIntoView({ behavior: "smooth" });
      }

      function renderBookings() {
        const userBookings = bookings.filter(
          (b) => b.userId === currentUser.id,
        );
        const container = document.getElementById("bookingsContainer");
        const noBookings = document.getElementById("noBookings");

        if (userBookings.length === 0) {
          container.innerHTML = "";
          noBookings.classList.remove("d-none");
          return;
        }
        noBookings.classList.add("d-none");
        container.innerHTML = userBookings
          .sort((a, b) => new Date(b.created) - new Date(a.created))
          .map(
            (b) => `
    <div class="col-md-6 col-lg-4">
      <div class="booking-card">
        <div class="d-flex justify-content-between align-items-start mb-3">
          <div style="font-family:'Cormorant Garamond',serif;font-size:1.2rem;font-weight:600">${formatDate(b.date)}</div>
          <span class="booking-status ${b.status}">${b.status}</span>
        </div>
        <div style="font-size:0.8rem;color:var(--text-muted-warm);line-height:2">
          <div><i class="bi bi-clock me-2" style="color:var(--saffron)"></i>${b.time}</div>
          <div><i class="bi bi-people me-2" style="color:var(--saffron)"></i>${b.guests} guest${b.guests > 1 ? "s" : ""}</div>
          <div><i class="bi bi-person me-2" style="color:var(--saffron)"></i>${b.name}</div>
          ${b.notes ? `<div><i class="bi bi-chat-text me-2" style="color:var(--saffron)"></i>${b.notes}</div>` : ""}
        </div>
        <div class="mt-3 d-flex gap-2">
          <button class="btn btn-sm" style="font-size:0.68rem;border:1px solid #e05555;color:#e05555;border-radius:0;padding:4px 12px;background:transparent" onclick="cancelBooking(${b.id})">Cancel</button>
        </div>
      </div>
    </div>
  `,
          )
          .join("");
      }

      function cancelBooking(id) {
        if (!confirm("Cancel this reservation?")) return;
        bookings = bookings.filter((b) => b.id !== id);
        localStorage.setItem("st_bookings", JSON.stringify(bookings));
        renderBookings();
      }

      function formatDate(d) {
        if (!d) return "—";
        const dt = new Date(d + "T00:00:00");
        return dt.toLocaleDateString("en-IN", {
          weekday: "short",
          day: "numeric",
          month: "long",
          year: "numeric",
        });
      }

      // ── SET MIN DATE for reservation ──
      document.getElementById("res-date").min = new Date()
        .toISOString()
        .split("T")[0];

      // ── RESTORE SESSION (none — fresh each visit, by design for demo) ──

      // ── CONTACT FORM ──
      function initContactForm() {
        const form = document.querySelector('.contact-form');
        if (!form) return;
        
        form.addEventListener('submit', function(e) {
          e.preventDefault();
          
          const formData = {
            name: form.querySelector('input[placeholder="Your name"]').value,
            email: form.querySelector('input[placeholder="your@email.com"]').value,
            phone: form.querySelector('input[placeholder="+91 98765 43210"]').value,
            subject: form.querySelector('input[placeholder="How can we help?"]').value,
            message: form.querySelector('textarea').value
          };
          
          // Simple validation
          if (!formData.name || !formData.email || !formData.subject || !formData.message) {
            alert('Please fill in all required fields');
            return;
          }
          
          // Store in localStorage
          let messages = JSON.parse(localStorage.getItem('st_messages') || '[]');
          messages.push({
            id: Date.now(),
            ...formData,
            timestamp: new Date().toISOString(),
            read: false
          });
          localStorage.setItem('st_messages', JSON.stringify(messages));
          
          // Show success message
          alert('Thank you! Your message has been sent. We will get back to you soon.');
          form.reset();
        });
      }

      // ── SMOOTH SCROLL FOR ANCHOR LINKS ──
      document.addEventListener('DOMContentLoaded', function() {
        initContactForm();
        
        // Smooth scroll for all anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
          anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || !href) return;
            
            const target = document.querySelector(href);
            if (target) {
              e.preventDefault();
              target.scrollIntoView({ behavior: 'smooth' });
            }
          });
        });
      });

      // ── ANIMATE STATS ON SCROLL (for about.html) ──
      if (document.querySelectorAll('.stat-num').length > 0) {
        const observerOptions = {
          threshold: 0.5,
        };

        const statObserver = new IntersectionObserver(function (entries) {
          entries.forEach((entry) => {
            if (
              entry.isIntersecting &&
              !entry.target.classList.contains("counted")
            ) {
              const num = parseInt(entry.target.dataset.count);
              let current = 0;
              const increment = Math.ceil(num / 50);
              const timer = setInterval(() => {
                current += increment;
                if (current >= num) {
                  entry.target.textContent = num.toLocaleString();
                  clearInterval(timer);
                } else {
                  entry.target.textContent = current.toLocaleString();
                }
              }, 30);
              entry.target.classList.add("counted");
            }
          });
        }, observerOptions);

        document
          .querySelectorAll(".stat-num")
          .forEach((el) => statObserver.observe(el));
      }