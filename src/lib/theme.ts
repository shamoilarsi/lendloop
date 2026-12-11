import { createTheme } from "@mantine/core";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

// Every color, radius and font in the app comes from here, so a restyle is one file.
export const theme = createTheme({
  primaryColor: "blue",
  defaultRadius: "md",
  fontFamily: inter.style.fontFamily,
  headings: { fontFamily: inter.style.fontFamily },
});

// Page background behind white cards: landing sections and the dashboard's main area.
export const PAGE_BG = "gray.0";
