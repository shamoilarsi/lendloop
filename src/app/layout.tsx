import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { ColorSchemeScript, MantineProvider, mantineHtmlProps } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { theme } from "@/lib/theme";
import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";

export const metadata: Metadata = {
  title: { default: "LendLoop", template: "%s · LendLoop" },
  description: "Borrow what you need. Lend what you don't.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript />
      </head>
      <body>
        <ClerkProvider>
          <ConvexClientProvider>
            <MantineProvider theme={theme}>
              <Notifications />
              {children}
            </MantineProvider>
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
