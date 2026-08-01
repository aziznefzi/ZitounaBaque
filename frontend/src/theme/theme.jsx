import { createTheme } from "@mui/material/styles";

export const getTheme = (mode) =>
  createTheme({
    palette: {
      mode,

      ...(mode === "dark"
        ? {
            background: {
              default: "#080f07", // Main Background (خلفية الصفحة)
              paper: "#0d1a0c",   // Cards (خلفية البطاقات)
              secondary: "#142010", // Section Background 2
              input: "#0d1a0c",     // حقول الإدخال
              sidebar: "rgba(13, 26, 12, 0.9)", // Navbar / Sidebar
              muted: "#111c0f",    // Muted Background
            },

            text: {
              primary: "#dff0d8",   // النص الرئيسي / Card Text
              secondary: "#72a85e", // نص ثانوي / Labels / Captions
              disabled: "#72a85e",
              card: "#dff0d8",
            },

            border: {
              default: "#1e3318",   // Divider / Border
              strong: "#1e3318",
              glass: "rgba(30, 51, 24, 0.5)",
              focus: "#5a9040",     // Focus Ring / Stats Bar
            },

            button: {
              primary: "#5a9040",   // الأزرار الرئيسية
              text: "#ffffff",      // نص الأزرار
            },

            badge: {
              success: "rgba(52, 211, 153, 0.12)",
              error: "rgba(251, 113, 133, 0.12)",
              pending: "rgba(90, 144, 64, 0.15)",
            },

            input: {
              placeholder: "rgba(114, 168, 94, 0.5)",
            },

            accent: {
              main: "#7dbc60",      // Accent / Highlight
              sidebarActive: "#7dbc60", // Sidebar Active Tab
              statsBar: "#5a9040",
              blue: "#3B82F6",
              purple: "#8B5CF6",
              cyan: "#06B6D4",
              emerald: "#10B981",
              amber: "#F59E0B",
              pink: "#EC4899",
              red: "#EF4444",
            },
          }
        : {
            background: {
              default: "#f6fff2", // Main Background (خلفية الصفحة)
              paper: "#ffffff",   // Cards (خلفية البطاقات)
              secondary: "#e4f5de", // Section Background 2
              input: "#ffffff",     // حقول الإدخال
              sidebar: "rgba(255, 255, 255, 0.9)", // Navbar / Sidebar
              muted: "#edf7e8",    // Muted Background
            },

            text: {
              primary: "#0d1a0b",   // النص الرئيسي / Card Text
              secondary: "#4a7a38", // نص ثانوي / Labels / Captions
              disabled: "#4a7a38",
              card: "#0d1a0b",
            },

            border: {
              default: "#c2daba",   // Divider / Border
              strong: "#c2daba",
              glass: "rgba(194, 218, 186, 0.5)",
              focus: "#2a6e1a",     // Focus Ring / Stats Bar
            },

            button: {
              primary: "#2a6e1a",   // الأزرار الرئيسية
              text: "#ffffff",      // نص الأزرار
            },

            badge: {
              success: "rgba(52, 211, 153, 0.12)",
              error: "rgba(251, 113, 133, 0.12)",
              pending: "rgba(42, 110, 26, 0.15)",
            },

            input: {
              placeholder: "rgba(74, 122, 56, 0.5)",
            },

            accent: {
              main: "#3d8a28",      // Accent / Highlight
              sidebarActive: "#5a9040", // Sidebar Active Tab
              statsBar: "#2a6e1a",
              blue: "#3B82F6",
              purple: "#8B5CF6",
              cyan: "#06B6D4",
              emerald: "#10B981",
              amber: "#F59E0B",
              pink: "#EC4899",
              red: "#EF4444",
            },
          }),

      primary: {
        main: mode === "dark" ? "#5a9040" : "#2a6e1a",
        contrastText: "#ffffff",
      },
    },

    typography: {
      fontFamily: '"Inter", sans-serif',
      h1: {
        fontFamily: '"Playfair Display", serif',
        fontWeight: 700,
      },
      h2: {
        fontFamily: '"Playfair Display", serif',
        fontWeight: 700,
      },
      h3: {
        fontFamily: '"Playfair Display", serif',
        fontWeight: 600,
      },
      h4: {
        fontFamily: '"Playfair Display", serif',
        fontWeight: 600,
      },
      h5: {
        fontFamily: '"Playfair Display", serif',
        fontWeight: 600,
      },
      h6: {
        fontFamily: '"Playfair Display", serif',
        fontWeight: 600,
      },
    },
  });

export const tokens = (mode) => getTheme(mode).palette;