import { useTheme } from "@mui/material/styles";

export const useTokens = () => {
  const theme = useTheme();
  return {
    background: {
      page: theme.palette?.background?.default,
      card: theme.palette?.background?.paper,
      secondary: theme.palette?.background?.secondary,
      input: theme.palette?.background?.input,
      sidebar: theme.palette?.background?.sidebar,
      muted: theme.palette?.background?.muted,
    },

    text: {
      primary: theme.palette?.text?.primary,
      secondary: theme.palette?.text?.secondary,
      muted: theme.palette?.text?.disabled,
      card: theme.palette?.text?.card,
    },

    border: {
      default: theme.palette?.border?.default,
      strong: theme.palette?.border?.strong,
      glass: theme.palette?.border?.glass,
      focus: theme.palette?.border?.focus,
    },

    button: {
      primary: theme.palette?.button?.primary,
      text: theme.palette?.button?.text,
    },

    badge: {
      success: theme.palette?.badge?.success,
      error: theme.palette?.badge?.error,
      pending: theme.palette?.badge?.pending,
    },

    accent: {
      main: theme.palette?.accent?.main,
      sidebarActive: theme.palette?.accent?.sidebarActive,
      statsBar: theme.palette?.accent?.statsBar,
      blue: theme.palette?.accent?.blue,
      purple: theme.palette?.accent?.purple,
      cyan: theme.palette?.accent?.cyan,
      emerald: theme.palette?.accent?.emerald,
      amber: theme.palette?.accent?.amber,
      pink: theme.palette?.accent?.pink,
      red: theme.palette?.accent?.red,
    },
  };
};

export const useThemeToken = useTokens;
export const themeToken = useTokens;
export default useTokens;
