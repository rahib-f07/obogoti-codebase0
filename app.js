// OBOGOTI Dynamic Frontend & Secure Client Architecture
(function (global) {
  "use strict";

  // Embedded YouTube URL for the Tutorial Video
  const TUTORIAL_VIDEO_URL = "https://www.youtube.com/embed/hqtNGivvnss";

  const appRoot = document.getElementById("app");
  const Engine = global.ObogotiEngine;
  const Geo = global.GeoHelper;
  const Charts = global.ObogotiCharts;
  const Pdf = global.PdfExport;

  const uiState = {
    route: "home",
    menuOpen: false,
    modal: null, // null | { type: 'admin-login' | 'tutorial' | 'case-detail' | 'report-success' | 'contact' | 'links' | 'settings', data?: any }
    signInStep: 1,
    signInMode: "signin", // 'signin' | 'register'
    signInError: "",
    otpMode: "sms",
    pendingPhone: "",
    pendingName: "",
    generatedOtp: "",
    adminTab: "applications",
    uqeelMessages: [
      {
        from: "bot",
        text: "Welcome [User], How can I help you? Describe your incident, utility outage, or local service delay and I will identify the exact OBOGOTI category and responsible authority level."
      }
    ],
    toastTimer: null
  };

  // Safe DOM Builder
  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(k => {
        const v = attrs[k];
        if (v == null || v === false) return;
        if (k === "class") node.className = v;
        else if (k === "style" && typeof v === "object") Object.assign(node.style, v);
        else if (k.startsWith("on") && typeof v === "function") {
          node.addEventListener(k.slice(2).toLowerCase(), v);
        } else if (k === "disabled" || k === "checked" || k === "required" || k === "selected") {
          node[k] = Boolean(v);
        } else {
          node.setAttribute(k, String(v));
        }
      });
    }
    if (children != null) {
      const list = Array.isArray(children) ? children : [children];
      list.forEach(c => {
        if (c == null || c === false) return;
        if (typeof c === "string" || typeof c === "number") {
          node.appendChild(document.createTextNode(String(c)));
        } else {
          node.appendChild(c);
        }
      });
    }
    return node;
  }

  function svgIcon(viewBox, width, height, paths) {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", viewBox);
    s.setAttribute("width", String(width));
    s.setAttribute("height", String(height));
    s.setAttribute("aria-hidden", "true");
    paths.forEach(p => {
      const tag = p.tag || "path";
      const shape = document.createElementNS(ns, tag);
      Object.keys(p).forEach(k => {
        if (k !== "tag") shape.setAttribute(k, String(p[k]));
      });
      s.appendChild(shape);
    });
    return s;
  }

  function mascotSvg(size) {
    const svg = svgIcon("0 0 64 64", size, size, [
      { tag: "circle", cx: 32, cy: 32, r: 30, fill: "#136835" },
      { tag: "rect", x: 18, y: 15, width: 28, height: 18, rx: 9, fill: "#F6F8F3" },
      { tag: "rect", x: 21, y: 19, width: 22, height: 10, rx: 5, fill: "#136835" },
      { tag: "circle", cx: 27, cy: 24, r: 2.3, fill: "#F6F8F3" },
      { tag: "circle", cx: 37, cy: 24, r: 2.3, fill: "#F6F8F3" },
      { tag: "path", d: "M32 9 L32 15", stroke: "#F6F8F3", "stroke-width": 2.5 },
      { tag: "circle", cx: 32, cy: 9, r: 2.5, fill: "#F6F8F3" },
      { tag: "path", d: "M17 36 C17 33 47 33 47 36 L49 52 L15 52 Z", fill: "#F6F8F3" },
      { tag: "path", d: "M27 36 L32 45 L37 36", fill: "#136835" },
      { tag: "rect", x: 24, y: 39, width: 10, height: 11, rx: 2, fill: "#136835" },
      { tag: "text", x: 32, y: 59, "text-anchor": "middle", fill: "#F6F8F3", "font-size": "7.5", "font-weight": "700", "font-family": "IBM Plex Mono, monospace" }
    ]);
    const t = svg.querySelector("text");
    if (t) t.textContent = "uqeel ai";
    return svg;
  }

  function lawyerBotSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    s.setAttribute("viewBox", "0 0 280 230");
    s.setAttribute("width", "260");
    s.setAttribute("height", "214");
    s.setAttribute("aria-hidden", "true");
    const markup = [
      { tag: "line", x1: 116, y1: 14, x2: 116, y2: 34, stroke: "#1E462A", "stroke-width": 4 },
      { tag: "circle", cx: 116, cy: 12, r: 6, fill: "#1E462A" },
      { tag: "rect", x: 56, y: 34, width: 120, height: 74, rx: 36, fill: "#1E462A" },
      { tag: "rect", x: 44, y: 56, width: 14, height: 30, rx: 6, fill: "#1E462A" },
      { tag: "rect", x: 174, y: 56, width: 14, height: 30, rx: 6, fill: "#1E462A" },
      { tag: "rect", x: 72, y: 48, width: 88, height: 46, rx: 22, fill: "#F6F8F3" },
      { tag: "circle", cx: 98, cy: 71, r: 8, fill: "#1E462A" },
      { tag: "circle", cx: 134, cy: 71, r: 8, fill: "#1E462A" },
      { tag: "path", d: "M42 140 C42 114 190 114 190 140 L198 228 L34 228 Z", fill: "#1E462A" },
      { tag: "path", d: "M96 116 L116 148 L136 116 Z", fill: "#F6F8F3" },
      { tag: "path", d: "M108 134 L116 148 L124 134 L120 170 L112 170 Z", fill: "#1E462A" },
      // Extended right arm greeting
      { tag: "path", d: "M182 148 L226 116 L248 92 C253 88 258 94 254 99 L236 128 L190 166 Z", fill: "#1E462A" },
      // Book with scales of justice
      { tag: "rect", x: 68, y: 150, width: 66, height: 68, rx: 6, fill: "#F6F8F3", stroke: "#1E462A", "stroke-width": 4 },
      { tag: "line", x1: 101, y1: 162, x2: 101, y2: 202, stroke: "#1E462A", "stroke-width": 3 },
      { tag: "line", x1: 81, y1: 170, x2: 121, y2: 170, stroke: "#1E462A", "stroke-width": 3 },
      { tag: "path", d: "M81 170 L75 186 L87 186 Z", fill: "#1E462A" },
      { tag: "path", d: "M121 170 L115 186 L127 186 Z", fill: "#1E462A" }
    ];
    markup.forEach(p => {
      const node = document.createElementNS(ns, p.tag);
      Object.keys(p).forEach(k => { if (k !== "tag") node.setAttribute(k, String(p[k])); });
      s.appendChild(node);
    });
    return s;
  }

  function showToast(msg) {
    const existing = document.querySelector(".toast-banner");
    if (existing) existing.remove();
    const banner = el("div", { class: "toast-banner", role: "status" }, msg);
    document.body.appendChild(banner);
    clearTimeout(uiState.toastTimer);
    uiState.toastTimer = setTimeout(() => banner.remove(), 4500);
  }

  function navigate(route, opts) {
    uiState.menuOpen = false;
    const user = Engine.getCurrentUser();
    const sess = Engine.getSession();

    // Route access guard
    if (["dashboard", "account", "history"].includes(route) && !user) {
      uiState.route = "signin";
      showToast("Please sign in to access your portal.");
      render();
      return;
    }
    if (route === "history" && user && user.accountType !== "Special User") {
      uiState.route = "dashboard";
      showToast("History tab is reserved for Authority (Special User) accounts.");
      render();
      return;
    }
    if (route === "admin") {
      if (!sess.isAdmin) {
        uiState.modal = { type: "admin-login" };
        render();
        return;
      }
      Engine.checkAdminAccess().then(async access => {
        if (!access.allowed) {
          uiState.route = "home";
          showToast(access.reason || "Admin access denied.");
          render();
          return;
        }
        await Engine.syncFromSupabase();
        render();
      });
    }
    if (["crime-form", "social-form", "utility-form"].includes(route) && !user) {
      uiState.route = "signin";
      showToast("Sign in with your Name & Bangladeshi Mobile Number via Supabase OTP to submit a report.");
      render();
      return;
    }

    uiState.route = route;
    render();

    if (opts && opts.scrollTo) {
      setTimeout(() => {
        const target = document.getElementById(opts.scrollTo);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }

  // HEADER
  function buildHeader() {
    const user = Engine.getCurrentUser();
    const sess = Engine.getSession();
    const navItems = [];

    if (!user) {
      navItems.push(
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "home" ? "active-pill" : ""}`,
          onClick: () => navigate("home")
        }, "Home"),
        el("button", {
          type: "button",
          class: "nav-item",
          onClick: () => navigate("home", { scrollTo: "section-analysis" })
        }, "Analysis"),
        el("button", {
          type: "button",
          class: "nav-item",
          onClick: () => navigate("home", { scrollTo: "section-about" })
        }, "About"),
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "signin" ? "active-pill" : ""}`,
          onClick: () => {
            uiState.signInMode = "signin";
            uiState.signInStep = 1;
            navigate("signin");
          }
        }, "Sign in")
      );
    } else if (user.accountType === "Special User") {
      // Authority role: Home + Dashboard, History, Account
      navItems.push(
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "home" ? "active-pill" : ""}`,
          onClick: () => navigate("home")
        }, "Home"),
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "dashboard" ? "active-pill" : ""}`,
          onClick: () => navigate("dashboard")
        }, "Dashboard"),
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "history" ? "active-pill" : ""}`,
          onClick: () => navigate("history")
        }, "History"),
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "account" ? "active-pill" : ""}`,
          onClick: () => navigate("account")
        }, "Account")
      );
    } else {
      // Civil Citizen role: Home + Dashboard, Uqeel AI, Account
      navItems.push(
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "home" ? "active-pill" : ""}`,
          onClick: () => navigate("home")
        }, "Home"),
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "dashboard" ? "active-pill" : ""}`,
          onClick: () => navigate("dashboard")
        }, "Dashboard"),
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "uqeel" ? "active-pill" : ""}`,
          onClick: () => navigate("uqeel")
        }, "Uqeel AI"),
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "account" ? "active-pill" : ""}`,
          onClick: () => navigate("account")
        }, "Account")
      );
    }

    if (sess.isAdmin) {
      navItems.push(
        el("button", {
          type: "button",
          class: `nav-item ${uiState.route === "admin" ? "active-pill" : ""}`,
          onClick: () => navigate("admin")
        }, "Admin")
      );
    }

    const menuItems = [
      {
        label: user ? "Sign Out" : "Sign In",
        action: async () => {
          if (user) {
            await Engine.logoutUser();
            uiState.menuOpen = false;
            showToast("Signed out safely.");
            navigate("home");
          } else {
            uiState.signInMode = "signin";
            uiState.signInStep = 1;
            navigate("signin");
          }
        }
      },
      {
        label: "Register",
        action: () => {
          if (user) {
            navigate("account");
          } else {
            uiState.signInMode = "register";
            uiState.signInStep = 1;
            navigate("signin");
          }
        }
      },
      {
        label: "Links",
        action: () => {
          uiState.menuOpen = false;
          uiState.modal = { type: "links" };
          render();
        }
      },
      {
        label: "Uqeel AI",
        action: () => navigate("uqeel")
      },
      {
        label: "Contact",
        action: () => {
          uiState.menuOpen = false;
          uiState.modal = { type: "contact" };
          render();
        }
      },
      {
        label: "Settings",
        action: () => {
          uiState.menuOpen = false;
          uiState.modal = { type: "settings" };
          render();
        }
      }
    ];

    const dropdown = uiState.menuOpen
      ? el("div", { class: "menu-dropdown", role: "menu" },
          menuItems.map(item =>
            el("button", {
              type: "button",
              class: "menu-dropdown-item",
              role: "menuitem",
              onClick: item.action
            }, item.label)
          )
        )
      : null;

    return el("header", { class: "site-header" },
      el("div", { class: "header-inner" }, [
        el("button", { type: "button", class: "brand-link", onClick: () => navigate("home") }, [
          el("img", { src: "./obogoti-logo.png", alt: "OBOGOTI Logo", class: "brand-logo-img" })
        ]),
        el("div", { class: "header-right" }, [
          el("nav", { class: "main-nav", "aria-label": "Main navigation" }, navItems),
          el("button", {
            type: "button",
            class: "hamburger-btn",
            "aria-label": "Toggle menu",
            "aria-expanded": String(uiState.menuOpen),
            onClick: (e) => {
              e.stopPropagation();
              uiState.menuOpen = !uiState.menuOpen;
              render();
            }
          }, [
            el("span", { class: "hamburger-line" }),
            el("span", { class: "hamburger-line" }),
            el("span", { class: "hamburger-line" })
          ]),
          dropdown
        ])
      ])
    );
  }

  // FOOTER
  function buildFooter() {
    const footerLogo = svgIcon("0 0 210 58", 185, 52, [
      { tag: "circle", cx: 28, cy: 29, r: 22, fill: "none", stroke: "#C9D6CB", "stroke-width": 3.5 },
      { tag: "path", d: "M28 15 C22 15 18 19 18 25 C18 32 28 40 28 40 C28 40 38 32 38 25 C38 19 34 15 28 15 Z", fill: "#C9D6CB" },
      { tag: "circle", cx: 28, cy: 24, r: 4, fill: "#2E4D36" },
      { tag: "text", x: 60, y: 31, fill: "#C9D6CB", "font-size": "24", "font-weight": "800", "font-family": "Plus Jakarta Sans, sans-serif" },
      { tag: "text", x: 61, y: 45, fill: "#AFC0B2", "font-size": "9", "font-family": "Plus Jakarta Sans, sans-serif" }
    ]);
    const texts = footerLogo.querySelectorAll("text");
    texts[0].textContent = "অবগতি";
    texts[1].textContent = "নাগরিক ও সেবার সংযোগ";

    return el("footer", { class: "site-footer" },
      el("div", { class: "footer-inner" }, [
        el("div", {}, [
          footerLogo,
          el("div", { class: "footer-meta" }, [
            el("div", {}, "Developed by Team SKICON"),
            el("div", {}, "© 2026 - OBOGOTI. All rights reserved.")
          ])
        ]),
        el("div", { class: "hotlines-box" }, [
          el("h4", { class: "hotlines-title" }, "Emergency Hotlines"),
          el("div", { class: "hotline-row" }, [el("strong", {}, "National Emergency Service"), el("span", {}, "999")]),
          el("div", { class: "hotline-row" }, [el("strong", {}, "Violence against women and children"), el("span", {}, "109")]),
          el("div", { class: "hotline-row" }, [el("strong", {}, "Child helpline"), el("span", {}, "1098")]),
          el("div", { class: "hotline-row" }, [el("strong", {}, "Disaster early warning"), el("span", {}, "1090")])
        ])
      ])
    );
  }

  // HERO BANNER (Home page matching PDF pages 1, 11)
  function buildHeroSection(showSkylineUqeelPin) {
    const pin = showSkylineUqeelPin
      ? el("button", {
          type: "button",
          class: "hero-uqeel-pin",
          title: "Open Uqeel AI Legal Advisor",
          "aria-label": "Open Uqeel AI Legal Advisor",
          onClick: () => navigate("uqeel")
        }, mascotSvg(52))
      : null;

    return el("section", { class: "hero-section" }, [
      el("div", { class: "hero-inner" }, [
        el("div", { class: "hero-actions-col" }, [
          el("button", {
            type: "button",
            class: "hero-img-btn",
            "aria-label": "Report Crime",
            onClick: () => navigate("crime-form")
          }, el("img", { src: "./btn-crime-report.png", alt: "Report Crime" })),
          el("button", {
            type: "button",
            class: "hero-img-btn",
            "aria-label": "Social Service Issue Report",
            onClick: () => navigate("social-form")
          }, el("img", { src: "./btn-social-service.png", alt: "Social Service Issue Report" }))
        ]),
        el("div", { class: "hero-welcome-col" }, [
          el("img", { src: "./hero-embed-text.png", alt: "Welcome to Obogoti", class: "hero-embed-img" })
        ])
      ]),
      el("div", { class: "skyline-wrap" }, [
        el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline Illustration", class: "skyline-img" }),
        pin
      ])
    ]);
  }

  // PAGE 1: HOME
  function renderHomePage() {
    const bubbleHost = el("div", {});
    const pieHost = el("div", {});

    const page = el("main", {}, [
      buildHeroSection(true),

      // OUR OBOGOTI & ANALYSIS
      el("section", { id: "section-analysis", class: "page-section" }, [
        el("div", { class: "section-heading-block" }, [
          el("h1", { class: "section-title" }, "OUR OBOGOTI"),
          el("div", { class: "section-subtitle" }, "AN OVERVIEW OF OBOGOTI")
        ]),
        el("p", { class: "lead-paragraph" },
          "To evaluate Obogoti under real-world conditions, our team conducted a live field trial at a busy public intersection and park entrance. Rather than relying on simulated entries or closed lab testing, we engaged directly with members of the public to document firsthand accounts of criminal victimization, evaluate reporting friction, and capture post-report outcomes inside the live application. Initial outreach required careful framing, as approaching citizens with questions about crime and law enforcement naturally prompted caution. By clearly introducing the initiative as an independent civic-technology field test—designed to understand reporting bottlenecks rather than collect legal filings—our team established trust and began structured, one-on-one interviews. Eight participants between the ages of 20 and 52 shared their experiences and walked through the Obogoti intake workflow with us. Their cases spanned street snatching, residential theft, mobile financial fraud, social media account hijacking, extortion threats, and public harassment. For each case, we recorded whether a formal police report or General Diary (GD) had been filed, what steps and documentation were required, standardized Difficulty and Hassle friction scores, and whether the participant ever received regular case updates or resolution."
        ),
        el("div", { class: "analysis-grid" }, [
          el("div", { class: "chart-card" }, bubbleHost),
          el("div", { class: "survey-summary-card" }, [
            el("h2", { class: "survey-summary-title" }, "SURVEY SUMMARY"),
            el("p", { class: "survey-summary-text" },
              "High-friction categories dominate the recorded case table, making formal reporting feel costly and uncertain before a complaint is even filed. Across 83 total recorded cases in the table, Bribery accounts for the largest share at 21 cases (25.3%) and Extortion Threat follows with 17 cases (20.5%), while locality and service grievances—Govt. Services (13 cases, 15.7%), Infrastructural Problem (11 cases, 13.3%), and Utility Facilities (8 cases, 9.6%)—together represent 32 cases (38.6%), alongside Fraud (6 cases, 7.2%), Theft (4 cases, 4.8%), and Bullying (3 cases, 3.6%)."
            )
          ]),
          el("div", { class: "chart-card" }, pieHost)
        ])
      ]),

      // WHAT WE SAW
      el("section", { id: "section-about", class: "page-section" }, [
        el("div", { class: "section-heading-block" }, [
          el("h2", { class: "section-title" }, "WHAT WE SAW"),
          el("div", { class: "section-subtitle" }, "THE PROBLEMS TO SOLVE")
        ]),
        el("div", { class: "what-we-saw-grid" }, [
          el("div", { class: "problem-block" }, [
            el("img", { src: "./illus-police-station.png", alt: "Police station FIR and GD illustration", class: "problem-illus" }),
            el("div", { class: "problem-copy" }, [
              el("p", {}, [
                "In the Bangladesh Police-commissioned victimization survey, ",
                el("strong", {}, "73%"),
                " of crime victims avoided police stations altogether. Follow-up criminological analyses in Bangladesh (such as studies in Dhaka and Gazipur) show that victims perceive filing a First Information Report (FIR) or General Diary (GD) as an ordeal that triggers secondary victimization—requiring repeated police station visits, losing daily wages, and facing skepticism or intimidation."
              ]),
              el("p", {}, [
                "In the police-commissioned survey, over ",
                el("strong", {}, "50%"),
                " of victims noted that perpetrators lived in or around their own neighborhoods. Without functional witness protection, filing an FIR exposes the victim and their family to threats, social ostracization, or coercion to withdraw the case."
              ])
            ])
          ]),
          el("div", { class: "problem-block" }, [
            el("img", { src: "./illus-people-pointing.png", alt: "People pointing neighborhood fear illustration", class: "problem-illus" }),
            el("div", { class: "problem-copy" }, [
              el("p", {}, [
                "In TIB’s Corruption in Service Sectors: National Household Survey 2025 (covering ",
                el("strong", {}, "15,715"),
                " households across Bangladesh, published June 2026), ",
                el("strong", {}, "61.3%"),
                " of households that experienced corruption while accessing services did not lodge a formal complaint."
              ]),
              el("p", {}, [
                "In a Public Administration Reform Commission online survey of over ",
                el("strong", {}, "100,000"),
                " (1 lakh) people reported in February 2025, ",
                el("strong", {}, "80%"),
                " said the administration is not friendly to the general public, and ",
                el("strong", {}, "66%"),
                " said civil servants behave like rulers rather than public servants."
              ])
            ])
          ])
        ])
      ]),

      // WHAT WE ARE DOING
      el("section", { class: "page-section" }, [
        el("div", { class: "section-heading-block" }, [
          el("h2", { class: "section-title" }, "WHAT WE ARE DOING"),
          el("div", { class: "section-subtitle" }, "OUR GOALS")
        ]),
        el("div", { class: "goals-grid" }, [
          el("img", { src: "./goals-infographic.png", alt: "Obogoti Goals Infographic", class: "goals-img" }),
          el("div", { class: "goals-copy" }, [
            el("strong", {}, "Obogoti"),
            " solves citizen grievances through a structured and transparent digital workflow. First, citizen registrations and any subsequent profile edits go through verification and approval on the central admin dashboard to ensure account authenticity and data integrity. Once verified, citizens log in and submit their complaints—assisted by an integrated chatbot if needed—under the specific sector they select (such as crime/law enforcement, electricity, gas, water, or citizen rights), routing the report directly toward that domain. Every incoming complaint is then organized into distinct categories through a filter system based on sector, issue type, or urgency, while the citizen receives a unique Tracking ID to monitor progress and see which department is handling the case. Based on the filtered category, administrators assign the appropriate role or designation so the complaint reaches the right authority. Furthermore, if circumstances change during review or another department's involvement is required, the case can be dynamically forwarded to another official, allowing designated officers to update statuses from their dashboard and resolve the issue transparently."
          ])
        ])
      ]),

      // TUTORIAL VIDEO
      el("section", { id: "section-tutorial", class: "page-section" }, [
        el("div", { class: "tutorial-outer" }, [
          el("h2", { class: "section-title" }, "TUTORIAL VIDEO"),
          el("div", { class: "tutorial-video-box" },
            el("iframe", {
              src: TUTORIAL_VIDEO_URL,
              title: "We are bringing Obogoti (অবগতি)",
              allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
              referrerpolicy: "strict-origin-when-cross-origin",
              allowfullscreen: ""
            })
          )
        ])
      ])
    ]);

    Charts.renderUnreportedBubbleChart(bubbleHost);
    Charts.renderCrimeSurveyPieChart(pieHost);
    return page;
  }

  // PAGES 2 & 3: SIGN IN / OTP PORTAL
  function renderSignInPage() {
    const bdFlag = svgIcon("0 0 28 18", 28, 18, [
      { tag: "rect", width: 28, height: 18, fill: "#006A4E", rx: 2 },
      { tag: "circle", cx: 13, cy: 9, r: 5.5, fill: "#F42A41" }
    ]);

    const NAME_REGEX = /^[A-Za-z]+(?:\s+[A-Za-z]+)*$/;
    const BD_PHONE_REGEX = /^01[3-9]\d{8}$/;

    let cardContent;
    if (uiState.signInStep === 1) {
      const nameInput = el("input", {
        type: "text",
        class: "portal-input",
        placeholder: "Enter your full name (letters only)",
        autocomplete: "name",
        required: true,
        value: uiState.pendingName
      });
      nameInput.addEventListener("input", () => {
        const cleaned = nameInput.value.replace(/[^A-Za-z\s]/g, "");
        if (nameInput.value !== cleaned) nameInput.value = cleaned;
        if (uiState.signInError) uiState.signInError = "";
      });

      const phoneInput = el("input", {
        type: "tel",
        class: "portal-input",
        placeholder: "01XXXXXXXXX (11-digit BD mobile)",
        inputmode: "numeric",
        maxlength: "11",
        autocomplete: "tel-national",
        required: true,
        value: uiState.pendingPhone
      });
      phoneInput.addEventListener("input", () => {
        const cleaned = phoneInput.value.replace(/\D/g, "").slice(0, 11);
        if (phoneInput.value !== cleaned) phoneInput.value = cleaned;
        if (uiState.signInError) uiState.signInError = "";
      });

      const errorBanner = uiState.signInError
        ? el("div", { class: "portal-error", role: "alert" }, uiState.signInError)
        : null;

      const form = el("form", {
        onSubmit: async (e) => {
          e.preventDefault();
          const nameVal = Engine.sanitizeText(nameInput.value).replace(/\s+/g, " ").trim();
          const phoneVal = Engine.sanitizeText(phoneInput.value).replace(/\D/g, "");

          if (!NAME_REGEX.test(nameVal)) {
            uiState.signInError = "Name must contain only alphabetical characters (A-Z, a-z).";
            uiState.pendingName = nameInput.value;
            uiState.pendingPhone = phoneInput.value;
            render();
            return;
          }
          if (!BD_PHONE_REGEX.test(phoneVal)) {
            uiState.signInError = "Enter a valid 11-digit Bangladeshi mobile number starting with 013-019 (e.g. 01711000101).";
            uiState.pendingName = nameVal;
            uiState.pendingPhone = phoneVal;
            render();
            return;
          }

          try {
            const otpRes = await Engine.sendPhoneOtp({ name: nameVal, phone: phoneVal });
            uiState.signInError = "";
            uiState.pendingName = nameVal;
            uiState.pendingPhone = phoneVal;
            uiState.otpMode = otpRes.mode || "sms";
            uiState.signInStep = 2;
            render();
            showToast(uiState.otpMode === "db_rpc"
              ? `OTP challenge created in Supabase for +88 ${phoneVal} (Demo OTP: 123456).`
              : `OTP sent to +88 ${phoneVal} via Supabase Auth.`);
          } catch (err) {
            uiState.signInError = err.message || "Unable to send OTP via Supabase.";
            uiState.pendingName = nameVal;
            uiState.pendingPhone = phoneVal;
            render();
          }
        }
      }, [
        errorBanner,
        el("div", { class: "portal-input-row" }, [
          el("label", { class: "portal-label" }, "Name"),
          nameInput
        ]),
        el("div", { class: "portal-input-row" }, [
          el("label", { class: "portal-label" }, "Mobile Number"),
          el("div", { class: "phone-group" }, [
            el("div", { class: "country-code-box" }, [bdFlag, el("span", {}, "+88")]),
            phoneInput
          ])
        ]),
        el("div", { class: "portal-btn-wrap" }, [
          el("button", { type: "submit", class: "portal-submit-btn" }, "Send OTP")
        ])
      ]);

      const quickTestBar = el("div", {
        style: { marginTop: "22px", paddingTop: "16px", borderTop: "1px solid #A4B49A", display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", justifyContent: "space-between" }
      }, [
        el("span", { style: { fontSize: "12.5px", color: "#4A554C" } }, "Authenticated through Supabase Auth."),
        el("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px" } }, [
          el("button", {
            type: "button",
            class: "secondary-btn",
            style: { padding: "5px 12px", fontSize: "12px" },
            onClick: () => { uiState.modal = { type: "admin-login" }; render(); }
          }, "Admin Login")
        ])
      ]);

      cardContent = el("div", {}, [form, quickTestBar]);
    } else {
      const digitInputs = Array.from({ length: 6 }, (_, i) =>
        el("input", {
          type: "text",
          size: "1",
          maxlength: "1",
          inputmode: "numeric",
          class: "otp-digit",
          "aria-label": `OTP digit ${i + 1}`
        })
      );

      digitInputs.forEach((inp, idx) => {
        inp.addEventListener("input", () => {
          inp.value = inp.value.replace(/\D/g, "").slice(0, 1);
          if (uiState.signInError) uiState.signInError = "";
          if (inp.value && idx < 5) digitInputs[idx + 1].focus();
        });
        inp.addEventListener("keydown", (e) => {
          if (e.key === "Backspace" && !inp.value && idx > 0) digitInputs[idx - 1].focus();
        });
        inp.addEventListener("paste", (e) => {
          const text = (e.clipboardData || window.clipboardData).getData("text").replace(/\D/g, "");
          if (text.length >= 6) {
            e.preventDefault();
            for (let k = 0; k < 6; k++) digitInputs[k].value = text[k];
            digitInputs[5].focus();
          }
        });
      });

      const errorBanner = uiState.signInError
        ? el("div", { class: "portal-error", role: "alert" }, uiState.signInError)
        : null;

      const otpForm = el("form", {
        onSubmit: async (e) => {
          e.preventDefault();
          const code = digitInputs.map(d => d.value).join("");
          if (code.length < 6) {
            uiState.signInError = "Please enter the complete 6-digit OTP.";
            render();
            return;
          }
          try {
            const res = await Engine.verifyPhoneOtpAndLogin({
              name: uiState.pendingName,
              phone: uiState.pendingPhone,
              token: code,
              mode: uiState.otpMode
            });
            uiState.signInError = "";
            uiState.signInStep = 1;
            showToast(`Welcome, ${res.user.name} (${res.user.roleTitle}).`);
            navigate("dashboard");
          } catch (err) {
            uiState.signInError = err.message || "Invalid or expired OTP.";
            render();
          }
        }
      }, [
        errorBanner,
        el("label", { class: "portal-label" }, `Enter OTP (Sent to +88 ${uiState.pendingPhone})`),
        el("div", { class: "otp-boxes" }, digitInputs),
        el("div", { class: "portal-btn-wrap" }, [
          el("button", {
            type: "button",
            class: "secondary-btn",
            onClick: () => { uiState.signInError = ""; uiState.signInStep = 1; render(); }
          }, "Back"),
          el("button", { type: "submit", class: "portal-submit-btn" }, "Sign In")
        ])
      ]);
      cardContent = otpForm;
      setTimeout(() => digitInputs[0].focus(), 0);
    }

    return el("main", { class: "portal-page-main" }, [
      el("section", { class: "portal-green-band" }, [
        el("div", { class: "portal-heading" }, [
          el("h1", {}, uiState.signInMode === "register" ? "REGISTER" : "SIGN IN"),
          el("p", {}, "CITIZEN LOGIN PORTAL")
        ]),
        el("div", { class: "portal-card" }, cardContent)
      ])
    ]);
  }

  // PAGE 4: UQEEL AI LEGAL ADVISOR
  function analyzeUqeelQuery(text) {
    const q = text.toLowerCase();
    const limits = Engine.CRIME_CATEGORY_LIMITS;

    if (q.includes("tutorial") || q.includes("how do i report") || q.includes("how to report") || q.includes("video")) {
      return {
        reply: "You can watch the step-by-step guide in the Tutorial Video section on the Home page, or use any of the three structured intake forms (Crime Report, Social Service, or Utility Service) directly from your Dashboard.",
        actionLabel: "Open Tutorial Video",
        actionRoute: "home",
        scrollTo: "section-tutorial"
      };
    }

    const crimeRules = [
      { keys: ["murder", "killed", "homicide"], cat: "Murder" },
      { keys: ["manslaughter"], cat: "Manslaughter (not murder)" },
      { keys: ["negligence", "death by"], cat: "Causing death by negligence" },
      { keys: ["driving", "rash", "accident", "road"], cat: "Rash or negligent driving" },
      { keys: ["acid"], cat: "Acid attack (grievous)" },
      { keys: ["kidnap", "abduct"], cat: "Kidnapping" },
      { keys: ["confinement", "locked up"], cat: "Wrongful confinement" },
      { keys: ["extort", "chanda", "toll", "intimidat", "demanded money"], cat: "Extortion" },
      { keys: ["robbery", "dacoit", "mugged", "armed"], cat: "Robbery / dacoity" },
      { keys: ["theft", "stolen", "snatch", "pickpocket"], cat: "Theft" },
      { keys: ["cheat", "scam", "fraud", "bkash", "nagad"], cat: "Cheating" },
      { keys: ["trust", "embezzl"], cat: "Criminal breach of trust" },
      { keys: ["forg", "fake document", "counterfeit"], cat: "Forgery" },
      { keys: ["vandal", "damage", "mischief", "broke"], cat: "Mischief / vandalize (damage)" },
      { keys: ["trespass", "encroach"], cat: "Trespass" },
      { keys: ["defam", "slander", "rumor"], cat: "Defamation" },
      { keys: ["cyber", "threat", "bully", "blackmail", "hijack", "online"], cat: "Criminal threat/Cyber bullying" },
      { keys: ["modesty", "harass", "eve"], cat: "Insulting a woman's modesty" },
      { keys: ["bribe", "ghush", "corrupt"], cat: "Bribery by a public servant" },
      { keys: ["fire", "explosive", "blast"], cat: "Fire or explosive negligence" },
      { keys: ["rape", "molest", "sexual", "assault"], cat: "Sexual Assult / Rape / Molestation" },
      { keys: ["hurt", "beat", "injury", "attack"], cat: "Hurt/grievous hurt" }
    ];

    for (const r of crimeRules) {
      if (r.keys.some(k => q.includes(k))) {
        const lim = limits[r.cat];
        return {
          reply: `According to OBOGOTI Report Rule, your case falls primarily under "${r.cat}" (Crime Report Form). Level 1 assignment: OC (Station) in your District/Thana (Category threshold: ${lim} report(s) before auto-escalation to Level 2 AC / ASP Circle DC).`,
          actionLabel: "Open Crime Report Form",
          actionRoute: "crime-form"
        };
      }
    }

    if (q.includes("electric") || q.includes("power") || q.includes("voltage") || q.includes("nocs") || q.includes("meter") || q.includes("desco") || q.includes("dpdc")) {
      return {
        reply: "This falls under Utility Service Complaint Form -> Electricity Supply Related. It routes first to Level 1: Local Sub-station / NOCS Staff (max 10 reports, escalates to Line Team if < 6 marked Checked).",
        actionLabel: "Open Utility Service Form",
        actionRoute: "utility-form"
      };
    }

    if (q.includes("gas") || q.includes("titas") || q.includes("pipeline") || q.includes("burner")) {
      return {
        reply: "This falls under Utility Service Complaint Form -> Gas Supply Related. It routes first to Level 1: Assistant Manager (Area Office) with automatic escalation to Deputy Manager / DGM if holding or check limits are exceeded.",
        actionLabel: "Open Utility Service Form",
        actionRoute: "utility-form"
      };
    }

    if (q.includes("water") || q.includes("wasa") || q.includes("flood") || q.includes("embankment") || q.includes("drain")) {
      return {
        reply: "This falls under Utility Service Complaint Form -> Water Supply Related (automatically mapped to WASA for Dhaka/Chattogram/Khulna/Rajshahi/Sylhet, DPHE for districts/upazilas, or BWDB for river floods & embankments).",
        actionLabel: "Open Utility Service Form",
        actionRoute: "utility-form"
      };
    }

    if (q.includes("ward") || q.includes("service") || q.includes("delay") || q.includes("municipal") || q.includes("consumer") || q.includes("road") || q.includes("garbage")) {
      return {
        reply: "This falls under Social Service Complaint Form -> Local Reporting Sector. It routes to Level 1: Ward Councilor (or Zonal Councilor / UNO / NCCC along the 12-level escalation chain).",
        actionLabel: "Open Social Service Form",
        actionRoute: "social-form"
      };
    }

    return {
      reply: "Please mention whether your issue involves a specific crime (e.g., extortion, theft, fraud, cyber threat), a utility disruption (electricity, gas, water), or a local municipal/government service delay so I can classify the exact OBOGOTI form and authority level.",
      actionLabel: null
    };
  }

  function renderUqeelPage() {
    const user = Engine.getCurrentUser();
    const msgList = el("div", { class: "uqeel-messages" });

    uiState.uqeelMessages.forEach(m => {
      if (m.from === "bot") {
        const bubbleKids = [el("div", {}, m.text.replace("[User]", user ? user.name : "Citizen"))];
        if (m.actionLabel && m.actionRoute) {
          bubbleKids.push(
            el("div", { style: { marginTop: "10px" } },
              el("button", {
                type: "button",
                class: "primary-btn",
                style: { padding: "6px 14px", fontSize: "12.5px" },
                onClick: () => navigate(m.actionRoute, m.scrollTo ? { scrollTo: m.scrollTo } : undefined)
              }, m.actionLabel)
            )
          );
        }
        msgList.appendChild(
          el("div", { class: "chat-row-bot" }, [
            mascotSvg(44),
            el("div", { class: "chat-bubble-bot" }, bubbleKids)
          ])
        );
      } else {
        msgList.appendChild(
          el("div", { class: "chat-row-user" }, [
            el("div", { class: "chat-bubble-user" }, m.text)
          ])
        );
      }
    });

    const input = el("input", {
      type: "text",
      class: "chat-input-field",
      placeholder: "Ask your Uqeel",
      "aria-label": "Ask your Uqeel"
    });

    const submitChat = () => {
      const txt = Engine.sanitizeText(input.value);
      if (!txt) return;
      uiState.uqeelMessages.push({ from: "user", text: txt });
      const res = analyzeUqeelQuery(txt);
      uiState.uqeelMessages.push({
        from: "bot",
        text: res.reply,
        actionLabel: res.actionLabel,
        actionRoute: res.actionRoute,
        scrollTo: res.scrollTo
      });
      render();
      const box = document.querySelector(".uqeel-messages");
      if (box) box.scrollTop = box.scrollHeight;
    };

    const micSvg = svgIcon("0 0 24 24", 24, 24, [
      { tag: "rect", x: 9, y: 2, width: 6, height: 12, rx: 3, fill: "#7A8781" },
      { tag: "path", d: "M5 10 A7 7 0 0 0 19 10", fill: "none", stroke: "#7A8781", "stroke-width": 2 },
      { tag: "line", x1: 12, y1: 17, x2: 12, y2: 22, stroke: "#7A8781", "stroke-width": 2 },
      { tag: "line", x1: 8, y1: 22, x2: 16, y2: 22, stroke: "#7A8781", "stroke-width": 2 }
    ]);

    return el("main", {}, [
      el("section", { class: "uqeel-banner" }, [
        el("div", { class: "uqeel-banner-inner" }, [
          lawyerBotSvg(),
          el("div", { class: "uqeel-hero-title" }, [
            el("h1", {}, "UQEEL AI"),
            el("p", {}, "YOUR LEGAL ADVISOR")
          ])
        ]),
        el("div", { class: "skyline-wrap", style: { marginTop: "-70px" } }, [
          el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline", class: "skyline-img" })
        ])
      ]),
      el("section", { class: "uqeel-chat-shell" }, [
        msgList,
        el("form", {
          class: "chat-input-bar",
          onSubmit: (e) => { e.preventDefault(); submitChat(); }
        }, [
          micSvg,
          input,
          el("button", { type: "submit", class: "primary-btn" }, "Send")
        ])
      ])
    ]);
  }

  // PAGE 5: CITIZEN DASHBOARD
  function renderCitizenDashboard(user) {
    const state = Engine.getState();
    const myReports = state.reports.filter(r => r.userId === user.id);
    const chartHost = el("div", {});

    const updatesList = myReports.length
      ? myReports.map(r =>
          el("div", {
            class: `report-update-card ${r.escalated ? "escalated-card" : ""}`,
            style: { cursor: "pointer" },
            onClick: () => { uiState.modal = { type: "case-detail", data: r.id }; render(); }
          }, [
            el("div", { class: "report-card-left" }, [
              el("div", { class: "report-card-title" }, r.category),
              el("div", { class: "report-card-sub" }, `${r.createdAt.slice(0, 10)} • ${r.id} • ${r.status}`)
            ]),
            el("div", { class: "report-card-right" }, [
              el("div", { class: "assigned-kicker" }, "A s s i g n e d  T o"),
              el("div", { class: "assigned-role-val" }, `L${r.currentLevel}: ${r.assignedRoleTitle}`)
            ])
          ])
        )
      : [el("p", { style: { color: "#4A554C", textAlign: "center" } }, "No reports submitted yet. Use the buttons below to submit your first report.")];

    const view = el("main", {}, [
      el("div", { class: "dashboard-wrap" }, [
        el("div", { class: "dashboard-inner" }, [
          el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "14px" } }, [
            el("h1", { class: "dashboard-title", style: { margin: 0 } }, `‘Citizen’ Dashboard — ${user.name}`),
            el("div", { style: { display: "flex", gap: "10px", alignItems: "center" } }, [
              el("span", { class: `status-badge ${user.approvalStatus === "Approved" ? "status-solved" : "status-paused"}` }, `Profile: ${user.approvalStatus}`),
              el("button", {
                type: "button",
                class: "floating-uqeel-btn",
                style: { position: "static", width: "52px", height: "52px" },
                title: "Ask Uqeel AI",
                onClick: () => navigate("uqeel")
              }, mascotSvg(42))
            ])
          ]),
          el("div", { class: "dashboard-main-card" }, [
            el("div", {}, [
              el("h2", { class: "panel-heading" }, "Your Report Updates"),
              ...updatesList
            ]),
            el("div", {}, [
              el("h2", { class: "panel-heading" }, "Your Report Overview"),
              chartHost
            ])
          ])
        ]),
        el("div", { class: "citizen-cta-strip" }, [
          el("button", { type: "button", class: "hero-img-btn", onClick: () => navigate("crime-form") },
            el("img", { src: "./btn-crime-report.png", alt: "Crime Report" })),
          el("button", { type: "button", class: "hero-img-btn", onClick: () => navigate("social-form") },
            el("img", { src: "./btn-social-service.png", alt: "Social Service Issue Report" })),
          el("button", { type: "button", class: "hero-img-btn", onClick: () => navigate("utility-form") },
            el("img", { src: "./btn-utility-service.png", alt: "Utility Service Issue Report" }))
        ]),
        el("div", { class: "skyline-wrap", style: { marginTop: "-36px" } }, [
          el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline", class: "skyline-img" })
        ])
      ])
    ]);

    Charts.renderCitizenLineChart(chartHost, myReports);
    return view;
  }

  // PAGE 7: AUTHORITY / OFFICER DASHBOARD
  function renderOfficerDashboard(user) {
    const assignedReports = Engine.getReportsForOfficer(user);
    const newFiled = assignedReports.filter(r => !r.escalated);
    const escalatedCases = assignedReports.filter(r => r.escalated);
    const roleMsgs = Engine.getMessagesForUserRole(user);
    const donutHost = el("div", {});

    const renderCaseCard = (r, isEscalated) =>
      el("div", { class: `report-update-card ${isEscalated ? "escalated-card" : ""}` }, [
        el("div", { class: "report-card-left", style: { cursor: "pointer" }, onClick: () => { uiState.modal = { type: "case-detail", data: r.id }; render(); } }, [
          el("div", { class: "report-card-title" }, r.category),
          el("div", { class: "report-card-sub" }, `${r.id} • ${r.status}${r.checked ? " • Checked" : ""}`)
        ]),
        el("div", { class: "report-card-right" }, [
          el("div", { class: "assigned-kicker" }, "C a s e  P r o f i l e"),
          el("div", { style: { display: "flex", gap: "6px", justifyContent: "flex-end", marginTop: "4px" } }, [
            el("button", {
              type: "button",
              class: "secondary-btn",
              style: { padding: "4px 10px", fontSize: "12px" },
              onClick: () => { uiState.modal = { type: "case-detail", data: r.id }; render(); }
            }, "Inspect"),
            el("button", {
              type: "button",
              class: isEscalated ? "download-pill-red" : "download-pill-green",
              onClick: () => { Pdf.downloadCaseProfilePdf(r); showToast(`Downloaded PDF for ${r.id}`); }
            }, "Download")
          ])
        ])
      ]);

    const roleNoticeStrip = roleMsgs.length
      ? el("div", {
          style: {
            backgroundColor: "#F6F8F3",
            border: "1.5px solid #2E4D36",
            borderRadius: "12px",
            padding: "12px 18px",
            marginBottom: "18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            flexWrap: "wrap"
          }
        }, [
          el("div", {}, [
            el("strong", { style: { color: "#2E4D36" } }, `Role-Specific Admin Directive (${roleMsgs.length}): `),
            el("span", {}, `${roleMsgs[0].subject} — ${roleMsgs[0].body}`)
          ]),
          el("button", {
            type: "button",
            class: "secondary-btn",
            style: { padding: "5px 14px", fontSize: "12px" },
            onClick: () => navigate("history")
          }, "View History & Role Inbox")
        ])
      : null;

    const checkedCount = assignedReports.filter(r => r.checked).length;

    const view = el("main", {}, [
      el("div", { class: "dashboard-wrap" }, [
        el("div", { class: "dashboard-inner" }, [
          el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "14px" } }, [
            el("h1", { class: "dashboard-title", style: { margin: 0 } }, `‘OFFICER’ Dashboard`),
            el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, [
              el("span", { class: "status-badge" }, `Level ${user.roleLevel}: ${user.roleTitle}`),
              el("span", { class: "status-badge" }, `Area: ${user.address?.district || "National"}`),
              el("span", { class: "status-badge status-solved" }, `Batch Checked: ${checkedCount}/6 min (Cap: ${assignedReports.length}/10)`)
            ])
          ]),
          roleNoticeStrip,
          el("div", { class: "dashboard-main-card" }, [
            el("div", {}, [
              el("h2", { class: "panel-heading" }, "New Filed Reports"),
              ...(newFiled.length ? newFiled.map(r => renderCaseCard(r, false)) : [el("p", { style: { color: "#4A554C", textAlign: "center" } }, "No new non-escalated reports at your level.")])
            ]),
            el("div", {}, [
              el("h2", { class: "panel-heading" }, "Your Task Response Overview"),
              donutHost,
              el("h2", { class: "panel-heading", style: { marginTop: "20px" } }, "Escalated Cases"),
              ...(escalatedCases.length ? escalatedCases.map(r => renderCaseCard(r, true)) : [el("p", { style: { color: "#4A554C", textAlign: "center" } }, "No escalated cases assigned to your level.")])
            ])
          ])
        ]),
        el("div", { class: "skyline-wrap", style: { marginTop: "12px" } }, [
          el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline", class: "skyline-img" })
        ])
      ])
    ]);

    Charts.renderOfficerDonutChart(donutHost, assignedReports);
    return view;
  }

  // AUTHORITY HISTORY & ROLE-ISOLATED INBOX PAGE
  function renderOfficerHistoryPage(user) {
    const state = Engine.getState();
    const sectorReports = state.reports.filter(r => r.sectorKey === user.roleSector);
    const roleMsgs = Engine.getMessagesForUserRole(user);

    return el("main", { class: "form-page-bg" }, [
      el("div", { class: "form-sheet-card" }, [
        el("h1", { class: "form-sheet-title" }, "Authority History & Role Inbox"),
        el("div", { class: "form-section-box" }, [
          el("h2", { class: "form-section-title" }, `Admin Forwarded Messages (Strictly Isolated to Level ${user.roleLevel}: ${user.roleTitle})`),
          roleMsgs.length
            ? el("div", {}, roleMsgs.map(m =>
                el("div", { class: "report-update-card", style: { display: "block" } }, [
                  el("div", { style: { display: "flex", justifyContent: "space-between", marginBottom: "6px" } }, [
                    el("strong", { style: { color: "#2E4D36" } }, m.subject),
                    el("span", { class: "status-badge" }, m.sentAt.slice(0, 10))
                  ]),
                  el("div", { style: { fontSize: "14px", color: "#1F2921" } }, m.body)
                ])
              ))
            : el("p", { style: { color: "#4A554C" } }, "No Admin messages forwarded specifically to your role.")
        ]),
        el("div", { class: "form-section-box" }, [
          el("h2", { class: "form-section-title" }, `Sector Escalation & Case History (${Engine.SECTORS[user.roleSector]?.label || user.roleSector})`),
          el("div", { class: "data-table-wrap" },
            el("table", { class: "data-table" }, [
              el("thead", {}, el("tr", {}, [
                el("th", {}, "Case ID"),
                el("th", {}, "Category"),
                el("th", {}, "Area"),
                el("th", {}, "Level / Assigned Role"),
                el("th", {}, "Status"),
                el("th", {}, "Action")
              ])),
              el("tbody", {}, sectorReports.map(r =>
                el("tr", {}, [
                  el("td", {}, el("strong", {}, r.id)),
                  el("td", {}, r.category),
                  el("td", {}, `${r.district || "-"} / ${r.upazila || "-"}`),
                  el("td", {}, `L${r.currentLevel}: ${r.assignedRoleTitle}`),
                  el("td", {}, el("span", { class: `status-badge ${r.status === "Solved" ? "status-solved" : r.status === "Paused" ? "status-paused" : ""}` }, r.status)),
                  el("td", {}, el("button", {
                    type: "button",
                    class: "secondary-btn",
                    style: { padding: "4px 12px", fontSize: "12px" },
                    onClick: () => { uiState.modal = { type: "case-detail", data: r.id }; render(); }
                  }, "Open"))
                ])
              ))
            ])
          )
        ])
      ]),
      el("div", { class: "skyline-wrap" }, [
        el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline", class: "skyline-img" })
      ])
    ]);
  }

  // HELPER: CASCADING GEOGRAPHY SELECTORS
  function createGeoFields({ initialDivision, initialDistrict, initialUpazila, initialAreaType, initialWardUnion, initialCityWardNo, includeDivisionAndAreaType }) {
    const divSel = el("select", { class: "pill-select" });
    const distSel = el("select", { class: "pill-select" });
    const upaSel = el("select", { class: "pill-select" });
    const areaTypeSel = el("select", { class: "pill-select" });
    const wardSel = el("select", { class: "pill-select" });
    const cityWardWrap = el("div", { style: { marginTop: "8px", display: "none" } });
    const cityWardInput = el("input", {
      type: "text",
      class: "pill-input",
      placeholder: "Enter City Corporation Ward No. (e.g. Ward 19)",
      value: initialCityWardNo || ""
    });
    cityWardWrap.appendChild(cityWardInput);

    function fillSelect(sel, items, selectedVal, placeholder) {
      sel.replaceChildren();
      if (placeholder) sel.appendChild(el("option", { value: "" }, placeholder));
      items.forEach(item => {
        const opt = el("option", { value: item }, item);
        if (item === selectedVal) opt.selected = true;
        sel.appendChild(opt);
      });
      if (!selectedVal && items.length && !placeholder) sel.value = items[0];
    }

    function refreshAreaTypesAndWards(div, dist, upa, preferAreaType, preferWard) {
      const types = Geo.getAreaTypes(div, dist, upa);
      fillSelect(areaTypeSel, types, preferAreaType);
      const activeType = areaTypeSel.value || types[0] || "";
      const units = includeDivisionAndAreaType
        ? Geo.getUnits(div, dist, upa, activeType)
        : Geo.getAllUnitsForUpazila(dist, upa).map(u => u.name);
      fillSelect(wardSel, units, preferWard);

      const isCityCorp = activeType.toLowerCase().includes("city") || (upa || "").toLowerCase().includes("city corporation");
      cityWardWrap.style.display = isCityCorp ? "block" : "none";
    }

    function refreshUpazilas(div, dist, preferUpa, preferAreaType, preferWard) {
      const upas = Geo.getUpazilas(div, dist);
      fillSelect(upaSel, upas, preferUpa);
      refreshAreaTypesAndWards(div, dist, upaSel.value, preferAreaType, preferWard);
    }

    function refreshDistricts(div, preferDist, preferUpa, preferAreaType, preferWard) {
      const dists = includeDivisionAndAreaType
        ? Geo.getDistricts(div)
        : Geo.getAllDistricts().map(d => d.district);
      fillSelect(distSel, dists, preferDist);
      const effectiveDiv = div || Geo.findDivisionByDistrict(distSel.value);
      refreshUpazilas(effectiveDiv, distSel.value, preferUpa, preferAreaType, preferWard);
    }

    const divs = Geo.getDivisions();
    fillSelect(divSel, divs, initialDivision || "Dhaka");
    refreshDistricts(includeDivisionAndAreaType ? divSel.value : "", initialDistrict || "Dhaka", initialUpazila, initialAreaType, initialWardUnion);

    divSel.addEventListener("change", () => refreshDistricts(divSel.value));
    distSel.addEventListener("change", () => {
      const d = includeDivisionAndAreaType ? divSel.value : Geo.findDivisionByDistrict(distSel.value);
      refreshUpazilas(d, distSel.value);
    });
    upaSel.addEventListener("change", () => {
      const d = includeDivisionAndAreaType ? divSel.value : Geo.findDivisionByDistrict(distSel.value);
      refreshAreaTypesAndWards(d, distSel.value, upaSel.value);
    });
    areaTypeSel.addEventListener("change", () => {
      const d = includeDivisionAndAreaType ? divSel.value : Geo.findDivisionByDistrict(distSel.value);
      refreshAreaTypesAndWards(d, distSel.value, upaSel.value, areaTypeSel.value);
    });

    return { divSel, distSel, upaSel, areaTypeSel, wardSel, cityWardWrap, cityWardInput };
  }

  // PAGE 6: ACCOUNT PAGE (IDENTITY & ACCOUNT MANAGEMENT)
  function renderAccountPage(user) {
    const state = Engine.getState();
    const pendingEdit = state.profileEdits.find(e => e.userId === user.id && e.status === "Pending");
    const addr = user.address || {};

    const geo = createGeoFields({
      initialDivision: addr.division || "Dhaka",
      initialDistrict: addr.district || "Dhaka",
      initialUpazila: addr.upazila,
      initialAreaType: addr.areaType,
      initialWardUnion: addr.wardUnion,
      initialCityWardNo: addr.cityWardNo,
      includeDivisionAndAreaType: true
    });

    const nameInput = el("input", { type: "text", class: "pill-input", value: user.name || "" });
    const phoneInput = el("input", { type: "text", class: "pill-input", value: `+88 ${user.phone}`, disabled: true, title: "Primary registration phone cannot be edited" });
    const houseInput = el("input", { type: "text", class: "pill-input", placeholder: "House / Road", value: addr.houseRoad || "" });

    const verifTypeSel = el("select", { class: "pill-select" },
      ["Birth Certificate Number", "National ID (NID)", "Passport Number"].map(v =>
        el("option", { value: v, selected: user.primaryVerificationType === v }, v)
      )
    );

    const birthInput = el("input", { type: "text", class: "pill-input", value: user.birthCert || "" });
    const nidInput = el("input", { type: "text", class: "pill-input", value: user.nid || "" });
    const passInput = el("input", { type: "text", class: "pill-input", value: user.passport || "" });
    const emailInput = el("input", { type: "email", class: "pill-input", value: user.email || "" });

    let uploadedPhotoName = user.facePhotoName || "";
    let uploadedPhotoData = user.facePhotoDataUrl || "";
    const photoStatus = el("div", { style: { fontSize: "12.5px", color: "#4A554C" } },
      uploadedPhotoName ? `Attached: ${uploadedPhotoName}` : "Max 1 MB image file (JPG/PNG)"
    );
    const photoInput = el("input", {
      type: "file",
      accept: "image/*",
      onChange: () => {
        const f = photoInput.files[0];
        if (!f) return;
        if (f.size > 1024 * 1024) {
          showToast("Face Picture must not exceed 1 MB.");
          photoInput.value = "";
          return;
        }
        uploadedPhotoName = f.name;
        const reader = new FileReader();
        reader.onload = () => { uploadedPhotoData = reader.result; };
        reader.readAsDataURL(f);
        photoStatus.textContent = `Selected: ${f.name} (${(f.size / 1024).toFixed(0)} KB)`;
      }
    });

    const fName = el("input", { type: "text", class: "pill-input", value: user.fatherName || "" });
    const fBirth = el("input", { type: "text", class: "pill-input", value: user.fatherBirthCert || "" });
    const fNid = el("input", { type: "text", class: "pill-input", value: user.fatherNid || "" });
    const fPass = el("input", { type: "text", class: "pill-input", value: user.fatherPassport || "" });

    const mName = el("input", { type: "text", class: "pill-input", value: user.motherName || "" });
    const mBirth = el("input", { type: "text", class: "pill-input", value: user.motherBirthCert || "" });
    const mNid = el("input", { type: "text", class: "pill-input", value: user.motherNid || "" });
    const mPass = el("input", { type: "text", class: "pill-input", value: user.motherPassport || "" });

    const form = el("form", {
      onSubmit: async (e) => {
        e.preventDefault();
        const updates = {
          name: Engine.sanitizeText(nameInput.value) || user.name,
          email: Engine.sanitizeText(emailInput.value),
          primaryVerificationType: verifTypeSel.value,
          birthCert: Engine.sanitizeText(birthInput.value),
          nid: Engine.sanitizeText(nidInput.value),
          passport: Engine.sanitizeText(passInput.value),
          facePhotoName: uploadedPhotoName,
          facePhotoDataUrl: uploadedPhotoData,
          fatherName: Engine.sanitizeText(fName.value),
          fatherBirthCert: Engine.sanitizeText(fBirth.value),
          fatherNid: Engine.sanitizeText(fNid.value),
          fatherPassport: Engine.sanitizeText(fPass.value),
          motherName: Engine.sanitizeText(mName.value),
          motherBirthCert: Engine.sanitizeText(mBirth.value),
          motherNid: Engine.sanitizeText(mNid.value),
          motherPassport: Engine.sanitizeText(mPass.value),
          address: {
            division: geo.divSel.value,
            district: geo.distSel.value,
            upazila: geo.upaSel.value,
            areaType: geo.areaTypeSel.value,
            wardUnion: geo.wardSel.value,
            cityWardNo: Engine.sanitizeText(geo.cityWardInput.value),
            houseRoad: Engine.sanitizeText(houseInput.value)
          }
        };
        try {
          const res = await Engine.submitProfileEdit(user.id, updates);
          showToast(res.mode === "queued_for_admin"
            ? "Profile edit submitted for Admin verification & approval."
            : "Registration application details saved for Admin approval.");
          render();
        } catch (err) {
          showToast(err.message || "Failed to save profile changes.");
        }
      }
    }, [
      el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "18px" } }, [
        el("div", {}, [
          el("span", { class: "status-badge" }, `Role: ${user.roleTitle}`),
          " ",
          el("span", { class: `status-badge ${user.approvalStatus === "Approved" ? "status-solved" : "status-paused"}` }, `Status: ${user.approvalStatus}`)
        ]),
        el("div", { style: { display: "flex", gap: "10px" } }, [
          user.approvalStatus === "Approved"
            ? el("button", { type: "button", class: "secondary-btn", onClick: () => Pdf.downloadRegistrationPdf(user) }, "Download Registration PDF")
            : null,
          el("button", {
            type: "button",
            class: "danger-btn",
            onClick: async () => { await Engine.logoutUser(); navigate("home"); }
          }, "Sign Out")
        ])
      ]),

      pendingEdit
        ? el("div", {
            style: { backgroundColor: "#F2E3C6", border: "1px solid #C8A227", borderRadius: "10px", padding: "10px 16px", marginBottom: "18px", fontSize: "13.5px" }
          }, `Pending Admin Approval: Profile edit request ${pendingEdit.id} submitted on ${pendingEdit.requestedAt.slice(0, 10)}.`)
        : null,

      // SECTION 1
      el("div", { class: "form-section-box" }, [
        el("h2", { class: "form-section-title" }, "Section 1 — Identity & Present Address"),
        el("div", { class: "grid-2" }, [
          el("div", {}, [el("label", { class: "portal-label" }, "Full Name"), nameInput]),
          el("div", {}, [el("label", { class: "portal-label" }, "Primary Phone Number (Locked)"), phoneInput])
        ]),
        el("div", { class: "grid-3", style: { marginTop: "14px" } }, [
          el("div", {}, [el("label", { class: "portal-label" }, "Division"), geo.divSel]),
          el("div", {}, [el("label", { class: "portal-label" }, "District"), geo.distSel]),
          el("div", {}, [el("label", { class: "portal-label" }, "Upazila"), geo.upaSel])
        ]),
        el("div", { class: "grid-3", style: { marginTop: "14px" } }, [
          el("div", {}, [el("label", { class: "portal-label" }, "Area Type"), geo.areaTypeSel]),
          el("div", {}, [el("label", { class: "portal-label" }, "Ward / Union"), geo.wardSel, geo.cityWardWrap]),
          el("div", {}, [el("label", { class: "portal-label" }, "House / Road"), houseInput])
        ]),
        el("div", { style: { marginTop: "14px" } }, [
          el("label", { class: "portal-label" }, "User Verification Number (Choose Any One Primary ID)"),
          verifTypeSel
        ])
      ]),

      // SECTION 2
      el("div", { class: "form-section-box" }, [
        el("h2", { class: "form-section-title" }, "Section 2 — Verification Documents & Face Picture"),
        el("div", { class: "grid-3" }, [
          el("div", {}, [el("label", { class: "portal-label" }, "Birth Certificate Number"), birthInput]),
          el("div", {}, [el("label", { class: "portal-label" }, "National ID (NID)"), nidInput]),
          el("div", {}, [el("label", { class: "portal-label" }, "Passport Number"), passInput])
        ]),
        el("div", { class: "grid-2", style: { marginTop: "14px" } }, [
          el("div", {}, [el("label", { class: "portal-label" }, "User's Email"), emailInput]),
          el("div", {}, [
            el("label", { class: "portal-label" }, "Face Picture (1MB max)"),
            el("div", { class: "evidence-box", style: { minHeight: "64px", padding: "10px 14px" } }, [photoInput, photoStatus])
          ])
        ])
      ]),

      // SECTION 3
      el("div", { class: "form-section-box" }, [
        el("h2", { class: "form-section-title" }, "Section 3 — Father's & Mother's Identity Details"),
        el("div", { class: "grid-2" }, [
          el("div", {}, [
            el("div", { style: { marginBottom: "10px" } }, [el("label", { class: "portal-label" }, "Father's Name"), fName]),
            el("div", { style: { marginBottom: "10px" } }, [el("label", { class: "portal-label" }, "Father's Birth Certificate Number"), fBirth]),
            el("div", { style: { marginBottom: "10px" } }, [el("label", { class: "portal-label" }, "Father's National ID (NID)"), fNid]),
            el("div", {}, [el("label", { class: "portal-label" }, "Father's Passport Number"), fPass])
          ]),
          el("div", {}, [
            el("div", { style: { marginBottom: "10px" } }, [el("label", { class: "portal-label" }, "Mother's Name"), mName]),
            el("div", { style: { marginBottom: "10px" } }, [el("label", { class: "portal-label" }, "Mother's Birth Certificate Number"), mBirth]),
            el("div", { style: { marginBottom: "10px" } }, [el("label", { class: "portal-label" }, "Mother's National ID (NID)"), mNid]),
            el("div", {}, [el("label", { class: "portal-label" }, "Mother's Passport Number"), mPass])
          ])
        ])
      ]),

      el("div", { style: { display: "flex", justifyContent: "center", gap: "14px" } }, [
        el("button", { type: "submit", class: "primary-btn", style: { padding: "12px 36px", fontSize: "16px" } },
          user.approvalStatus === "Approved" ? "Submit Profile Edit for Admin Approval" : "Save & Submit Registration Application")
      ])
    ]);

    return el("main", { class: "form-page-bg" }, [
      el("div", { class: "form-sheet-card" }, [
        el("h1", { class: "form-sheet-title" }, "Identity & Account Management"),
        form
      ]),
      el("div", { class: "skyline-wrap" }, [
        el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline", class: "skyline-img" })
      ])
    ]);
  }

  // PAGES 8, 9, 10: COMPLAINT FORMS
  function renderComplaintFormPage(formMode) {
    const user = Engine.getCurrentUser();
    const addr = user?.address || {};
    const geo = createGeoFields({
      initialDivision: addr.division || "Dhaka",
      initialDistrict: addr.district || "Dhaka",
      initialUpazila: addr.upazila,
      initialAreaType: addr.areaType,
      initialWardUnion: addr.wardUnion,
      initialCityWardNo: addr.cityWardNo,
      includeDivisionAndAreaType: false
    });

    let uploadedFile = "";
    const fileStatus = el("span", { style: { fontSize: "13px" } }, "Upload Picture / Video");
    const fileInput = el("input", {
      type: "file",
      accept: "image/*,video/*",
      onChange: () => {
        const f = fileInput.files[0];
        if (f) {
          uploadedFile = f.name;
          fileStatus.textContent = `Attached: ${f.name}`;
        }
      }
    });

    const numRow = (labelText, control, topAlign) =>
      el("div", { class: `numbered-field-row ${topAlign ? "align-top" : ""}` }, [
        el("label", { class: "numbered-label" }, labelText),
        control
      ]);

    const todayStr = new Date().toISOString().slice(0, 10);

    if (formMode === "crime") {
      const catSel = el("select", { class: "pill-select" },
        Object.keys(Engine.CRIME_CATEGORY_LIMITS).map(c =>
          el("option", { value: c }, `${c} (Level 1 Limit: ${Engine.CRIME_CATEGORY_LIMITS[c]})`)
        )
      );
      const dateIn = el("input", { type: "date", class: "pill-input", value: todayStr, required: true });
      const timeIn = el("input", { type: "time", class: "pill-input", value: "12:00" });
      const locIn = el("input", { type: "text", class: "pill-input", placeholder: "Exact incident location", required: true });
      const descIn = el("textarea", { class: "pill-textarea", placeholder: "Describe what occurred...", required: true });
      const victimIn = el("input", { type: "text", class: "pill-input", placeholder: "Victim name / details" });
      const suspectIn = el("input", { type: "text", class: "pill-input", placeholder: "Suspect description (if known)" });
      const witnessIn = el("input", { type: "text", class: "pill-input", placeholder: "Witness details (if any)" });
      const phoneIn = el("input", { type: "tel", class: "pill-input", value: user ? user.phone : "", required: true });
      const confCheck = el("input", { type: "checkbox", style: { width: "22px", height: "22px", accentColor: "#2E4D36" } });

      const form = el("form", {
        onSubmit: async (e) => {
          e.preventDefault();
          try {
            const report = await Engine.submitComplaint({
              formType: "Crime Report",
              sectorKey: "crime",
              category: catSel.value,
              incidentDate: dateIn.value,
              incidentTime: timeIn.value,
              location: locIn.value,
              district: geo.distSel.value,
              upazila: geo.upaSel.value,
              description: descIn.value,
              victimInfo: victimIn.value,
              suspectInfo: suspectIn.value,
              witnessInfo: witnessIn.value,
              evidenceName: uploadedFile,
              contactNumber: phoneIn.value,
              confidential: confCheck.checked
            });
            uiState.modal = { type: "report-success", data: report };
            render();
          } catch (err) {
            showToast(err.message || "Failed to submit crime report.");
          }
        }
      }, [
        numRow("1. Complaint Type:", catSel),
        numRow("2. Incident Date:", dateIn),
        numRow("3. Incident Time:", timeIn),
        numRow("4. Incident Location:", locIn),
        numRow("5. District:", geo.distSel),
        numRow("6. Upazila or Thana:", geo.upaSel),
        numRow("7. Detailed Incident Description:", descIn, true),
        numRow("8. Victim Information:", victimIn),
        numRow("9. Suspect Information:", suspectIn),
        numRow("10. Witness Information:", witnessIn),
        numRow("11. Evidence Attachment:", el("div", { class: "evidence-box" }, [fileStatus, fileInput]), true),
        numRow("12. Contact Number:", phoneIn),
        numRow("13. Request for Identity Confidentiality:", confCheck),
        el("div", { style: { display: "flex", justifyContent: "center", gap: "14px", marginTop: "24px" } }, [
          el("button", { type: "button", class: "secondary-btn", onClick: () => navigate("dashboard") }, "Cancel"),
          el("button", { type: "submit", class: "primary-btn" }, "Submit Crime Report")
        ])
      ]);

      return el("main", { class: "form-page-bg" }, [
        el("div", { class: "form-sheet-card" }, [
          el("h1", { class: "form-sheet-title" }, "Crime Report Form"),
          form
        ]),
        el("div", { class: "skyline-wrap" }, [el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline", class: "skyline-img" })])
      ]);
    }

    if (formMode === "social") {
      const catSel = el("select", { class: "pill-select" }, [
        "Local Municipal / City Corporation Service",
        "Public Administration & Govt. Office Delay",
        "Consumer Rights Violation (NCCC)",
        "Road, Drainage & Sanitation",
        "Social Welfare & Allowance"
      ].map(s => el("option", { value: s }, s)));
      const probIn = el("input", { type: "text", class: "pill-input", placeholder: "e.g. Service Delay, Bribery Demand, Negligence", required: true });
      const subjIn = el("input", { type: "text", class: "pill-input", placeholder: "Brief complaint subject", required: true });
      const descIn = el("textarea", { class: "pill-textarea", placeholder: "Detailed problem description...", required: true });
      const dateIn = el("input", { type: "date", class: "pill-input", value: todayStr, required: true });
      const fullAddrIn = el("textarea", { class: "pill-textarea", placeholder: "Full address / ward / landmark", required: true });
      const idRefIn = el("input", { type: "text", class: "pill-input", value: user?.nid || user?.birthCert || user?.passport || "", placeholder: "Birth Reg / NID / Passport Number" });
      const phoneIn = el("input", { type: "tel", class: "pill-input", value: user ? user.phone : "", required: true });

      const form = el("form", {
        onSubmit: async (e) => {
          e.preventDefault();
          const wardVal = geo.cityWardInput.value.trim() || geo.wardSel.value;
          try {
            const report = await Engine.submitComplaint({
              formType: "Social Service",
              sectorKey: "local",
              category: catSel.value,
              problemType: probIn.value,
              subject: subjIn.value,
              description: descIn.value,
              incidentDate: dateIn.value,
              district: geo.distSel.value,
              upazila: geo.upaSel.value,
              unionWard: wardVal,
              location: fullAddrIn.value,
              identityOrAccountRef: idRefIn.value,
              evidenceName: uploadedFile,
              contactNumber: phoneIn.value
            });
            uiState.modal = { type: "report-success", data: report };
            render();
          } catch (err) {
            showToast(err.message || "Failed to submit complaint.");
          }
        }
      }, [
        numRow("1. Service Category", catSel),
        numRow("2. Problem Type", probIn),
        numRow("3. Complaint Subject", subjIn),
        numRow("4. Detailed Problem Description", descIn, true),
        numRow("5. Incident Date", dateIn),
        numRow("6. District", geo.distSel),
        numRow("7. Upazila or Thana", geo.upaSel),
        numRow("8. Union or Ward", el("div", {}, [geo.wardSel, geo.cityWardWrap])),
        numRow("9. Full Address", fullAddrIn, true),
        numRow("10. BR / NID / Passport Number", idRefIn),
        numRow("11. Evidence Attachment", el("div", { class: "evidence-box" }, [fileStatus, fileInput]), true),
        numRow("12. Contact Number", phoneIn),
        el("div", { style: { display: "flex", justifyContent: "center", gap: "14px", marginTop: "24px" } }, [
          el("button", { type: "button", class: "secondary-btn", onClick: () => navigate("dashboard") }, "Cancel"),
          el("button", { type: "submit", class: "primary-btn" }, "Submit Social Service Complaint")
        ])
      ]);

      return el("main", { class: "form-page-bg" }, [
        el("div", { class: "form-sheet-card" }, [
          el("h1", { class: "form-sheet-title" }, "Social Service Complaint Form"),
          form
        ]),
        el("div", { class: "skyline-wrap" }, [el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline", class: "skyline-img" })])
      ]);
    }

    // UTILITY SERVICE COMPLAINT FORM
    const utilCatSel = el("select", { class: "pill-select" }, [
      el("option", { value: "Electricity Supply Related" }, "Electricity Supply Related"),
      el("option", { value: "Gas Supply Related" }, "Gas Supply Related"),
      el("option", { value: "Water Supply Related (WASA / DPHE)" }, "Water Supply Related (WASA / DPHE)"),
      el("option", { value: "Water & River Embankment (BWDB)" }, "Water & River Embankment / Irrigation (BWDB)")
    ]);
    const probIn = el("input", { type: "text", class: "pill-input", placeholder: "e.g. Power Outage, Low Gas Pressure, Broken Water Main", required: true });
    const subjIn = el("input", { type: "text", class: "pill-input", placeholder: "Complaint subject", required: true });
    const descIn = el("textarea", { class: "pill-textarea", placeholder: "Detailed problem description...", required: true });
    const dateIn = el("input", { type: "date", class: "pill-input", value: todayStr, required: true });
    const fullAddrIn = el("textarea", { class: "pill-textarea", placeholder: "Full service address", required: true });
    const acctIn = el("input", { type: "text", class: "pill-input", placeholder: "Consumer / Meter / Account Number" });
    const phoneIn = el("input", { type: "tel", class: "pill-input", value: user ? user.phone : "", required: true });

    const form = el("form", {
      onSubmit: async (e) => {
        e.preventDefault();
        const choice = utilCatSel.value;
        let sectorKey = "electricity";
        let catLabel = "Electricity Supply Related";
        if (choice.startsWith("Gas")) {
          sectorKey = "gas";
          catLabel = "Gas Supply Related";
        } else if (choice.includes("BWDB")) {
          sectorKey = "water_bwdb";
          catLabel = "Water Supply Related (BWDB)";
        } else if (choice.startsWith("Water")) {
          sectorKey = Engine.resolveWaterSectorKey(geo.distSel.value);
          catLabel = "Water Supply Related";
        }

        const wardVal = geo.cityWardInput.value.trim() || geo.wardSel.value;
        try {
          const report = await Engine.submitComplaint({
            formType: "Utility Service",
            sectorKey,
            category: catLabel,
            problemType: probIn.value,
            subject: subjIn.value,
            description: descIn.value,
            incidentDate: dateIn.value,
            district: geo.distSel.value,
            upazila: geo.upaSel.value,
            unionWard: wardVal,
            location: fullAddrIn.value,
            identityOrAccountRef: acctIn.value,
            evidenceName: uploadedFile,
            contactNumber: phoneIn.value
          });
          uiState.modal = { type: "report-success", data: report };
          render();
        } catch (err) {
          showToast(err.message || "Failed to submit utility complaint.");
        }
      }
    }, [
      numRow("1. Service Category", utilCatSel),
      numRow("2. Problem Type", probIn),
      numRow("3. Complaint Subject", subjIn),
      numRow("4. Detailed Problem Description", descIn, true),
      numRow("5. Incident Date", dateIn),
      numRow("6. District", geo.distSel),
      numRow("7. Upazila or Thana", geo.upaSel),
      numRow("8. Union or Ward", el("div", {}, [geo.wardSel, geo.cityWardWrap])),
      numRow("9. Full Address", fullAddrIn, true),
      numRow("10. Consumer or Account Number", acctIn),
      numRow("11. Evidence Attachment", el("div", { class: "evidence-box" }, [fileStatus, fileInput]), true),
      numRow("12. Contact Number", phoneIn),
      el("div", { style: { display: "flex", justifyContent: "center", gap: "14px", marginTop: "24px" } }, [
        el("button", { type: "button", class: "secondary-btn", onClick: () => navigate("dashboard") }, "Cancel"),
        el("button", { type: "submit", class: "primary-btn" }, "Submit Utility Complaint")
      ])
    ]);

    return el("main", { class: "form-page-bg" }, [
      el("div", { class: "form-sheet-card" }, [
        el("h1", { class: "form-sheet-title" }, "Utility Service Complaint Form"),
        form
      ]),
      el("div", { class: "skyline-wrap" }, [el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline", class: "skyline-img" })])
    ]);
  }

  // ADMIN DASHBOARD
  function renderAdminDashboard() {
    const state = Engine.getState();
    const roleGroups = Engine.getAllRoleOptions();
    const flatRoles = Engine.getFlatRoleTitles();
    const allDistricts = Geo.getAllDistricts().map(d => d.district);

    const tabBtn = (id, label) =>
      el("button", {
        type: "button",
        class: uiState.adminTab === id ? "primary-btn" : "secondary-btn",
        onClick: () => {
          uiState.adminTab = id;
          render();
          Engine.syncFromSupabase().then(() => render()).catch(() => {});
        }
      }, label);

    let tabBody;
    if (uiState.adminTab === "applications") {
      tabBody = el("div", { class: "data-table-wrap" },
        el("table", { class: "data-table" }, [
          el("thead", {}, el("tr", {}, [
            el("th", {}, "Applicant"),
            el("th", {}, "Status & Area"),
            el("th", {}, "Assign Role"),
            el("th", {}, "Detailed Location (geoData.js)"),
            el("th", {}, "Actions")
          ])),
          el("tbody", {}, state.users.map(u => {
            const roleSel = el("select", { class: "pill-select", style: { minWidth: "220px", padding: "7px 12px" } });
            roleGroups.forEach(grp => {
              const og = el("optgroup", { label: grp.group });
              grp.roles.forEach(r => {
                const val = JSON.stringify({
                  accountType: r.accountType,
                  sectorKey: r.sectorKey,
                  level: r.level,
                  roleTitle: r.rawTitle || r.title
                });
                const isMatch = u.roleSector === r.sectorKey && Number(u.roleLevel) === Number(r.level);
                og.appendChild(el("option", { value: val, selected: isMatch }, r.title));
              });
              roleSel.appendChild(og);
            });

            const addr = u.address || {};
            const geo = createGeoFields({
              initialDivision: addr.division || "Dhaka",
              initialDistrict: addr.district || "Dhaka",
              initialUpazila: addr.upazila,
              initialAreaType: addr.areaType,
              initialWardUnion: addr.wardUnion,
              initialCityWardNo: addr.cityWardNo,
              includeDivisionAndAreaType: true
            });
            [geo.divSel, geo.distSel, geo.upaSel, geo.areaTypeSel, geo.wardSel].forEach(sel => {
              sel.style.padding = "6px 10px";
              sel.style.fontSize = "12.5px";
            });
            geo.cityWardInput.style.padding = "6px 10px";
            geo.cityWardInput.style.fontSize = "12.5px";

            const geoCell = el("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", minWidth: "290px" } }, [
              el("div", {}, [el("div", { style: { fontSize: "11px", color: "#4A554C", marginBottom: "2px" } }, "Division"), geo.divSel]),
              el("div", {}, [el("div", { style: { fontSize: "11px", color: "#4A554C", marginBottom: "2px" } }, "District"), geo.distSel]),
              el("div", {}, [el("div", { style: { fontSize: "11px", color: "#4A554C", marginBottom: "2px" } }, "Upazila"), geo.upaSel]),
              el("div", {}, [el("div", { style: { fontSize: "11px", color: "#4A554C", marginBottom: "2px" } }, "Area Type"), geo.areaTypeSel]),
              el("div", { style: { gridColumn: "1 / -1" } }, [
                el("div", { style: { fontSize: "11px", color: "#4A554C", marginBottom: "2px" } }, "Ward / Union"),
                geo.wardSel,
                geo.cityWardWrap
              ])
            ]);

            const currentAreaSummary = [addr.wardUnion, addr.upazila, addr.district, addr.division].filter(Boolean).join(", ");

            return el("tr", {}, [
              el("td", {}, [
                el("strong", {}, u.name),
                el("div", { style: { fontSize: "12px", color: "#4A554C" } }, `${u.id} • +88 ${u.phone}`),
                el("div", { style: { fontSize: "12px", color: "#4A554C" } }, `NID: ${u.nid || "N/A"}`)
              ]),
              el("td", {}, [
                el("span", { class: `status-badge ${u.approvalStatus === "Approved" ? "status-solved" : "status-paused"}` }, u.approvalStatus),
                el("div", { style: { fontSize: "12px", marginTop: "4px" } }, `${u.accountType} (${u.roleTitle})`),
                currentAreaSummary
                  ? el("div", { style: { fontSize: "11.5px", color: "#4A554C", marginTop: "4px" } }, currentAreaSummary)
                  : null
              ]),
              el("td", {}, roleSel),
              el("td", {}, geoCell),
              el("td", {}, el("div", { style: { display: "flex", flexDirection: "column", gap: "6px" } }, [
                el("button", {
                  type: "button",
                  class: "primary-btn",
                  style: { padding: "6px 12px", fontSize: "12px" },
                  onClick: async () => {
                    try {
                      const parsed = JSON.parse(roleSel.value);
                      const updated = await Engine.adminApproveUserAndAssignRole(u.id, {
                        ...parsed,
                        address: {
                          ...(u.address || {}),
                          division: geo.divSel.value,
                          district: geo.distSel.value,
                          upazila: geo.upaSel.value,
                          areaType: geo.areaTypeSel.value,
                          wardUnion: geo.wardSel.value,
                          cityWardNo: Engine.sanitizeText(geo.cityWardInput.value)
                        }
                      });
                      Pdf.downloadRegistrationPdf(updated);
                      showToast(`Approved ${updated.name} as ${updated.roleTitle} (${geo.distSel.value}, ${geo.upaSel.value}) and generated PDF.`);
                      render();
                    } catch (err) {
                      showToast(err.message || "Failed to approve and assign user.");
                    }
                  }
                }, "Approve, Assign & Generate PDF"),
                el("button", {
                  type: "button",
                  class: "secondary-btn",
                  style: { padding: "5px 12px", fontSize: "12px" },
                  onClick: () => { Pdf.downloadRegistrationPdf(u); showToast(`Registration PDF downloaded for ${u.name}.`); }
                }, "Download Form PDF")
              ]))
            ]);
          }))
        ])
      );
    } else if (uiState.adminTab === "edits") {
      tabBody = state.profileEdits.length
        ? el("div", { class: "data-table-wrap" },
            el("table", { class: "data-table" }, [
              el("thead", {}, el("tr", {}, [
                el("th", {}, "Edit ID"),
                el("th", {}, "User"),
                el("th", {}, "Requested Changes"),
                el("th", {}, "Status"),
                el("th", {}, "Decision")
              ])),
              el("tbody", {}, state.profileEdits.map(ed =>
                el("tr", {}, [
                  el("td", {}, ed.id),
                  el("td", {}, `${ed.userName} (${ed.userId})`),
                  el("td", {}, el("div", { style: { fontSize: "12px", fontFamily: "IBM Plex Mono, monospace" } },
                    `${ed.changes.email ? `Email: ${ed.changes.email}; ` : ""}${ed.changes.address ? `Addr: ${ed.changes.address.houseRoad}, ${ed.changes.address.upazila}, ${ed.changes.address.district}` : ""}`
                  )),
                  el("td", {}, el("span", { class: `status-badge ${ed.status === "Approved" ? "status-solved" : "status-paused"}` }, ed.status)),
                  el("td", {}, ed.status === "Pending"
                    ? el("div", { style: { display: "flex", gap: "6px" } }, [
                        el("button", {
                          type: "button",
                          class: "primary-btn",
                          style: { padding: "5px 12px", fontSize: "12px" },
                          onClick: async () => {
                            try {
                              await Engine.adminProcessProfileEdit(ed.id, true);
                              showToast("Profile edit approved.");
                              render();
                            } catch (err) {
                              showToast(err.message || "Failed to approve profile edit.");
                            }
                          }
                        }, "Approve"),
                        el("button", {
                          type: "button",
                          class: "danger-btn",
                          style: { padding: "5px 12px", fontSize: "12px" },
                          onClick: async () => {
                            try {
                              await Engine.adminProcessProfileEdit(ed.id, false);
                              showToast("Profile edit rejected.");
                              render();
                            } catch (err) {
                              showToast(err.message || "Failed to reject profile edit.");
                            }
                          }
                        }, "Reject")
                      ])
                    : "Processed")
                ])
              ))
            ])
          )
        : el("p", {}, "No profile edit requests.");
    } else if (uiState.adminTab === "messages") {
      const targetRoleSel = el("select", { class: "pill-select" },
        flatRoles.map(r => el("option", { value: JSON.stringify(r) }, r.display))
      );
      const subjIn = el("input", { type: "text", class: "pill-input", placeholder: "Directive Subject", required: true });
      const bodyIn = el("textarea", { class: "pill-textarea", placeholder: "Message visible ONLY to the selected role...", required: true });

      tabBody = el("div", {}, [
        el("form", {
          class: "form-section-box",
          onSubmit: async (e) => {
            e.preventDefault();
            const target = JSON.parse(targetRoleSel.value);
            await Engine.adminForwardMessage({
              targetSectorKey: target.sectorKey,
              targetLevel: target.level,
              targetRoleTitle: target.rawTitle,
              subject: subjIn.value,
              body: bodyIn.value
            });
            showToast(`Message forwarded exclusively to ${target.rawTitle} (Level ${target.level}).`);
            render();
          }
        }, [
          el("h2", { class: "form-section-title" }, "Forward Role-Isolated Message"),
          el("p", { style: { fontSize: "13px", color: "#4A554C", marginTop: 0 } }, "Messages forwarded here are strictly isolated: only officers holding the exact chosen role can read them."),
          el("div", { style: { marginBottom: "12px" } }, [el("label", { class: "portal-label" }, "Target Authority Role"), targetRoleSel]),
          el("div", { style: { marginBottom: "12px" } }, [el("label", { class: "portal-label" }, "Subject"), subjIn]),
          el("div", { style: { marginBottom: "14px" } }, [el("label", { class: "portal-label" }, "Message"), bodyIn]),
          el("button", { type: "submit", class: "primary-btn" }, "Forward to Selected Role")
        ]),
        el("h3", { style: { color: "#2E4D36" } }, "Forwarded Message Log"),
        el("div", { class: "data-table-wrap" },
          el("table", { class: "data-table" }, [
            el("thead", {}, el("tr", {}, [
              el("th", {}, "ID"),
              el("th", {}, "Exclusive Target Role"),
              el("th", {}, "Subject"),
              el("th", {}, "Sent")
            ])),
            el("tbody", {}, state.roleMessages.map(m =>
              el("tr", {}, [
                el("td", {}, m.id),
                el("td", {}, `L${m.targetLevel}: ${m.targetRoleTitle}`),
                el("td", {}, m.subject),
                el("td", {}, m.sentAt.slice(0, 10))
              ])
            ))
          ])
        )
      ]);
    } else {
      tabBody = el("div", {}, [
        el("div", { class: "form-section-box", style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" } }, [
          el("div", {}, [
            el("strong", {}, `Simulated Clock Offset: +${state.simulatedOffsetDays || 0} Day(s)`),
            el("div", { style: { fontSize: "12.5px", color: "#4A554C" } }, "Test Case Holding Limit auto-escalation and 21-day Highest-Level Auto-Pause rules.")
          ]),
          el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, [
            el("button", {
              type: "button",
              class: "secondary-btn",
              onClick: async () => {
                try {
                  const res = await Engine.advanceSimulatedDays(3);
                  showToast(`Advanced +3 days. ${res.escalatedCount} case(s) auto-escalated/paused.`);
                } catch (err) {
                  showToast(`Time escalation failed: ${err.message || "Unknown error"}`);
                }
                render();
              }
            }, "+3 Days (Holding Limit)"),
            el("button", {
              type: "button",
              class: "secondary-btn",
              onClick: async () => {
                try {
                  const res = await Engine.advanceSimulatedDays(22);
                  showToast(`Advanced +22 days. ${res.escalatedCount} case(s) auto-escalated/paused.`);
                } catch (err) {
                  showToast(`Time escalation failed: ${err.message || "Unknown error"}`);
                }
                render();
              }
            }, "+22 Days (21-Day Pause)")
          ])
        ]),
        el("div", { class: "data-table-wrap" },
          el("table", { class: "data-table" }, [
            el("thead", {}, el("tr", {}, [
              el("th", {}, "Case ID"),
              el("th", {}, "Sector / Category"),
              el("th", {}, "Area"),
              el("th", {}, "Level & Role"),
              el("th", {}, "Checked"),
              el("th", {}, "Status"),
              el("th", {}, "Actions")
            ])),
            el("tbody", {}, state.reports.map(r => {
              const nextLvl = Engine.getNextEscalationLevel(r);
              return el("tr", {}, [
                el("td", {}, el("strong", {}, r.id)),
                el("td", {}, `${r.sector} — ${r.category}`),
                el("td", {}, r.district || "-"),
                el("td", {}, `L${r.currentLevel}: ${r.assignedRoleTitle}`),
                el("td", {}, r.checked ? "Yes" : "No"),
                el("td", {}, el("span", { class: `status-badge ${r.status === "Solved" ? "status-solved" : r.status === "Paused" ? "status-paused" : r.escalated ? "status-escalated" : ""}` }, r.status)),
                el("td", {}, el("div", { style: { display: "flex", gap: "6px" } }, [
                  el("button", {
                    type: "button",
                    class: "secondary-btn",
                    style: { padding: "4px 10px", fontSize: "12px" },
                    onClick: () => { uiState.modal = { type: "case-detail", data: r.id }; render(); }
                  }, "Inspect"),
                  el("button", {
                    type: "button",
                    class: "primary-btn",
                    style: { padding: "4px 10px", fontSize: "12px", opacity: nextLvl ? "1" : "0.55" },
                    disabled: !nextLvl,
                    title: nextLvl ? `Escalate to Level ${nextLvl.level}: ${nextLvl.title}` : "Already at highest authority level",
                    onClick: async (e) => {
                      const btn = e.currentTarget;
                      btn.disabled = true;
                      try {
                        const updated = await Engine.forwardReportToNextLevel(r.id, "Admin dynamic forward");
                        showToast(`Escalated ${r.id} to Level ${updated.currentLevel}: ${updated.assignedRoleTitle}.`);
                      } catch (err) {
                        showToast(`Escalation failed: ${err.message || "Unknown error"}`);
                      } finally {
                        render();
                      }
                    }
                  }, nextLvl ? "Escalate" : "Max Level")
                ]))
              ]);
            }))
          ])
        )
      ]);
    }

    return el("main", { class: "form-page-bg" }, [
      el("div", { class: "form-sheet-card", style: { maxWidth: "1140px" } }, [
        el("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px", marginBottom: "18px" } }, [
          el("h1", { class: "form-sheet-title", style: { margin: 0, textAlign: "left", fontSize: "28px" } }, "Central Admin Control Dashboard"),
          el("div", { style: { display: "flex", gap: "10px", alignItems: "center" } }, [
            el("button", {
              type: "button",
              class: "secondary-btn",
              onClick: async () => {
                await Engine.syncFromSupabase();
                showToast("Synced latest user requests from Supabase.");
                render();
              }
            }, "Refresh Requests"),
            el("button", {
              type: "button",
              class: "danger-btn",
              onClick: async () => { await Engine.logoutAdmin(); showToast("Admin session closed."); navigate("home"); }
            }, "Logout Admin")
          ])
        ]),
        el("div", { style: { display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "22px" } }, [
          tabBtn("applications", `Applications & Roles (${state.users.length})`),
          tabBtn("edits", `Profile Edits (${state.profileEdits.filter(e => e.status === "Pending").length})`),
          tabBtn("messages", "Forward Role Message"),
          tabBtn("reports", `Reports & Escalation (${state.reports.length})`)
        ]),
        tabBody
      ]),
      el("div", { class: "skyline-wrap" }, [el("img", { src: "./dhaka-skyline.png", alt: "Dhaka Skyline", class: "skyline-img" })])
    ]);
  }

  // MODALS
  function buildModal() {
    if (!uiState.modal) return null;
    const { type, data } = uiState.modal;
    const close = () => { uiState.modal = null; render(); };

    let title = "";
    let body = null;

    if (type === "admin-login") {
      title = "Administrative Control Authentication";
      const emailIn = el("input", { type: "email", class: "pill-input", placeholder: "Enter administrative email", required: true });
      const passIn = el("input", { type: "password", class: "pill-input", placeholder: "Enter administrative password", required: true });
      body = el("form", {
        onSubmit: async (e) => {
          e.preventDefault();
          const res = await Engine.verifyAdminLogin(emailIn.value, passIn.value);
          if (!res.ok) {
            showToast(res.error);
            return;
          }
          uiState.modal = null;
          showToast("Admin authenticated securely.");
          navigate("admin");
        }
      }, [
        el("div", { style: { marginBottom: "14px" } }, [el("label", { class: "portal-label" }, "Administrative Email"), emailIn]),
        el("div", { style: { marginBottom: "18px" } }, [el("label", { class: "portal-label" }, "Password"), passIn]),
        el("div", { style: { display: "flex", justifyContent: "flex-end", alignItems: "center", gap: "10px", flexWrap: "wrap" } }, [
          el("button", { type: "submit", class: "primary-btn" }, "Unlock Admin Dashboard")
        ])
      ]);
    } else if (type === "tutorial") {
      title = "Tutorial Video — Learn How Obogoti Works";
      body = el("div", { class: "tutorial-video-box", style: { marginTop: "0" } }, [
        el("iframe", {
          src: TUTORIAL_VIDEO_URL,
          title: "We are bringing Obogoti (অবগতি)",
          allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
          referrerpolicy: "strict-origin-when-cross-origin",
          allowfullscreen: ""
        })
      ]);
    } else if (type === "report-success") {
      const r = data;
      title = "Complaint Registered & Auto-Routed";
      body = el("div", {}, [
        el("p", {}, [el("strong", {}, "Tracking ID: "), r.id]),
        el("p", {}, [el("strong", {}, "Sector / Category: "), `${r.sector} — ${r.category}`]),
        el("p", {}, [el("strong", {}, "Assigned Authority: "), `Level ${r.currentLevel}: ${r.assignedRoleTitle} (${r.district})`]),
        el("p", {}, [el("strong", {}, "Escalated on Intake: "), r.escalated ? "Yes (Auto-routed based on category limit / Level 1 check threshold)" : "No (Assigned to Level 1)"]),
        el("div", { class: "form-section-box", style: { marginTop: "12px" } }, [
          el("strong", {}, "Routing Log:"),
          ...(r.history || []).map(h => el("div", { style: { fontSize: "12.5px", marginTop: "4px" } }, `• ${h.action}: ${h.detail}`))
        ]),
        el("div", { style: { display: "flex", gap: "10px", justifyContent: "flex-end" } }, [
          el("button", { type: "button", class: "secondary-btn", onClick: () => Pdf.downloadCaseProfilePdf(r) }, "Download Case PDF"),
          el("button", { type: "button", class: "primary-btn", onClick: () => { uiState.modal = null; navigate("dashboard"); } }, "Go to Dashboard")
        ])
      ]);
    } else if (type === "case-detail") {
      const state = Engine.getState();
      const r = state.reports.find(item => item.id === data);
      const user = Engine.getCurrentUser();
      const sess = Engine.getSession();
      const canAct = sess.isAdmin || (user && user.accountType === "Special User");
      if (!r) { close(); return null; }

      title = `Case Profile — ${r.id}`;
      const noteIn = el("input", { type: "text", class: "pill-input", placeholder: "Officer review note..." });

      const nextLvl = Engine.getNextEscalationLevel(r);
      const runCaseAction = async (actionFn, successMsg) => {
        try {
          await actionFn();
          showToast(typeof successMsg === "function" ? successMsg() : successMsg);
        } catch (err) {
          showToast(`Action failed: ${err.message || "Unknown error"}`);
        } finally {
          render();
        }
      };

      body = el("div", {}, [
        el("div", { class: "grid-2", style: { marginBottom: "12px" } }, [
          el("div", {}, [el("strong", {}, "Category: "), r.category]),
          el("div", {}, [el("strong", {}, "Status: "), r.status]),
          el("div", {}, [el("strong", {}, "Area: "), `${r.district || "-"}, ${r.upazila || "-"}`]),
          el("div", {}, [el("strong", {}, "Assigned To: "), `Level ${r.currentLevel}: ${r.assignedRoleTitle}`]),
          el("div", {}, [el("strong", {}, "Reporter: "), r.confidential ? "CONFIDENTIAL" : r.reporterName]),
          el("div", {}, [el("strong", {}, "Checked: "), r.checked ? "Yes" : "No"])
        ]),
        el("div", { class: "form-section-box" }, [
          el("strong", {}, "Incident Description:"),
          el("p", { style: { margin: "6px 0 0" } }, r.description || r.subject),
          r.location ? el("div", { style: { fontSize: "13px", marginTop: "6px", color: "#4A554C" } }, `Location: ${r.location}`) : null
        ]),
        el("div", { class: "form-section-box" }, [
          el("strong", {}, "Audit & Escalation Timeline:"),
          ...(r.history || []).map(h => el("div", { style: { fontSize: "12.5px", marginTop: "5px" } }, `[${String(h.at).slice(0, 10)}] ${h.action} — ${h.detail}`))
        ]),
        canAct
          ? el("div", { class: "form-section-box" }, [
              el("strong", {}, "Officer / Admin Case Actions:"),
              el("div", { style: { margin: "10px 0" } }, noteIn),
              el("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap" } }, [
                el("button", {
                  type: "button",
                  class: "secondary-btn",
                  onClick: () => runCaseAction(
                    () => Engine.updateReportStatus(r.id, { checked: true, note: noteIn.value || "Marked Checked", officerName: user?.name || "Admin" }),
                    "Marked Checked."
                  )
                }, "Mark Checked"),
                el("button", {
                  type: "button",
                  class: "secondary-btn",
                  onClick: () => runCaseAction(
                    () => Engine.updateReportStatus(r.id, { status: "In Process", note: noteIn.value || "Investigation started", officerName: user?.name || "Admin" }),
                    "Set In Process."
                  )
                }, "In Process"),
                el("button", {
                  type: "button",
                  class: "primary-btn",
                  onClick: () => runCaseAction(
                    () => Engine.updateReportStatus(r.id, { status: "Solved", note: noteIn.value || "Issue resolved", officerName: user?.name || "Admin" }),
                    "Marked Solved."
                  )
                }, "Mark Solved"),
                el("button", {
                  type: "button",
                  class: "danger-btn",
                  onClick: () => runCaseAction(
                    () => Engine.updateReportStatus(r.id, { status: "Declined", note: noteIn.value || "Declined", officerName: user?.name || "Admin" }),
                    "Marked Declined."
                  )
                }, "Decline"),
                el("button", {
                  type: "button",
                  class: "secondary-btn",
                  disabled: !nextLvl,
                  style: { opacity: nextLvl ? "1" : "0.55" },
                  title: nextLvl ? `Escalate to Level ${nextLvl.level}: ${nextLvl.title}` : "Already at highest authority level",
                  onClick: async (e) => {
                    const btn = e.currentTarget;
                    btn.disabled = true;
                    try {
                      const updated = await Engine.forwardReportToNextLevel(r.id, noteIn.value || "Forwarded to higher level");
                      showToast(`Escalated ${r.id} to Level ${updated.currentLevel}: ${updated.assignedRoleTitle}.`);
                    } catch (err) {
                      showToast(`Escalation failed: ${err.message || "Unknown error"}`);
                    } finally {
                      render();
                    }
                  }
                }, nextLvl ? "Forward / Escalate" : "At Max Level")
              ])
            ])
          : null,
        el("div", { style: { display: "flex", justifyContent: "flex-end", gap: "10px" } }, [
          el("button", { type: "button", class: "primary-btn", onClick: () => Pdf.downloadCaseProfilePdf(r) }, "Download Case PDF")
        ])
      ]);
    } else if (type === "links") {
      title = "Official Links & Portals";
      body = el("div", { style: { display: "flex", flexDirection: "column", gap: "10px" } }, [
        el("button", { type: "button", class: "secondary-btn", onClick: () => { close(); navigate("crime-form"); } }, "Crime Report Portal"),
        el("button", { type: "button", class: "secondary-btn", onClick: () => { close(); navigate("social-form"); } }, "Social Service Issue Portal"),
        el("button", { type: "button", class: "secondary-btn", onClick: () => { close(); navigate("utility-form"); } }, "Utility Service Issue Portal"),
        el("button", { type: "button", class: "primary-btn", onClick: () => { uiState.modal = { type: "admin-login" }; render(); } }, "Central Admin Control Portal")
      ]);
    } else if (type === "contact") {
      title = "Contact OBOGOTI & Team SKICON";
      body = el("div", {}, [
        el("p", {}, "OBOGOTI — নাগরিক ও সেবার সংযোগ (Civic & Service Bridge)"),
        el("p", {}, "Developed by Team SKICON. For emergency response, call 999 (National Emergency), 109 (Violence Prevention), 1098 (Child Helpline), or 1090 (Disaster Warning).")
      ]);
    } else if (type === "settings") {
      title = "System & Cache Settings";
      body = el("div", { style: { display: "flex", flexDirection: "column", gap: "12px" } }, [
        el("p", { style: { margin: 0, fontSize: "13.5px", color: "#4A554C" } },
          "Static public assets are cached securely via Service Worker for faster loading. Authenticated sessions and report data remain strictly isolated from HTTP caches."
        ),
        el("button", {
          type: "button",
          class: "secondary-btn",
          onClick: () => { uiState.modal = { type: "admin-login" }; render(); }
        }, "Open Admin Login Modal"),
        el("button", {
          type: "button",
          class: "danger-btn",
          onClick: async () => {
            await Engine.clearLocalCacheAndSignOut();
            close();
            showToast("Signed out and local cache cleared.");
            navigate("home");
          }
        }, "Sign Out & Clear Local Cache")
      ]);
    }

    return el("div", {
      class: "modal-backdrop",
      onClick: (e) => { if (e.target.classList.contains("modal-backdrop")) close(); }
    },
      el("div", { class: "modal-card", role: "dialog", "aria-modal": "true" }, [
        el("div", { class: "modal-header" }, [
          el("h2", { style: { margin: 0, fontSize: "20px", color: "#2E4D36", fontFamily: "Lora, Georgia, serif" } }, title),
          el("button", { type: "button", class: "modal-close-btn", "aria-label": "Close modal", onClick: close }, "×")
        ]),
        body
      ])
    );
  }

  // MASTER RENDER
  function render() {
    const user = Engine.getCurrentUser();
    const sess = Engine.getSession();
    let mainView;

    switch (uiState.route) {
      case "signin":
        mainView = renderSignInPage();
        break;
      case "uqeel":
        mainView = renderUqeelPage();
        break;
      case "dashboard":
        if (!user) mainView = renderSignInPage();
        else if (user.accountType === "Special User") mainView = renderOfficerDashboard(user);
        else mainView = renderCitizenDashboard(user);
        break;
      case "history":
        mainView = user && user.accountType === "Special User" ? renderOfficerHistoryPage(user) : renderHomePage();
        break;
      case "account":
        mainView = user ? renderAccountPage(user) : renderSignInPage();
        break;
      case "crime-form":
        mainView = renderComplaintFormPage("crime");
        break;
      case "social-form":
        mainView = renderComplaintFormPage("social");
        break;
      case "utility-form":
        mainView = renderComplaintFormPage("utility");
        break;
      case "admin":
        mainView = sess.isAdmin ? renderAdminDashboard() : renderHomePage();
        break;
      case "home":
      default:
        mainView = renderHomePage();
        break;
    }

    appRoot.replaceChildren(
      buildHeader(),
      mainView,
      buildFooter(),
      buildModal()
    );
  }

  // Close dropdown on outside click
  document.addEventListener("click", (e) => {
    if (uiState.menuOpen && !e.target.closest(".header-right")) {
      uiState.menuOpen = false;
      render();
    }
  });

  // Register safe static-only Service Worker
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  }

  render();
  Engine.syncFromSupabase().then(() => render()).catch(() => {});
})(window);
