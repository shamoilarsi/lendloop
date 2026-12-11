import { Badge, Box, Button, Container, Group, Loader, SimpleGrid, Stack, Text, Title } from "@mantine/core";
import { preloadQuery } from "convex/nextjs";
import { io } from "next/cache";
import { Suspense } from "react";
import { api } from "@convex/_generated/api";
import { routes } from "@/lib/routes";
import { PAGE_BG } from "@/lib/theme";
import { AuthButton } from "@/components/AuthButton";
import { PublicTools } from "@/components/PublicTools";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { LendCallout } from "@/components/landing/LendCallout";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { Logo } from "@/components/ui/Logo";

const AVAILABLE_ID = "available";

async function AvailableTools() {
  await io(); // live data: fetch per request, never bake it into the static shell
  return <PublicTools preloaded={await preloadQuery(api.tools.listPublic)} />;
}

export default function Home() {
  return (
    <Box bg={PAGE_BG} mih="100vh">
      <Box bg="white" style={{ borderBottom: "1px solid var(--mantine-color-default-border)" }}>
        <Container size="lg" py="sm">
          <Group justify="space-between">
            <Logo />
            <AuthButton />
          </Group>
        </Container>
      </Box>

      <Box bg="white">
        <Container size="lg" py={64}>
          <SimpleGrid cols={{ base: 1, md: 2 }} spacing={48}>
            <Stack gap="lg" justify="center">
              <Badge variant="light" size="lg" tt="none">
                Your neighborhood tool shed
              </Badge>
              <Title order={1} fz={{ base: 36, sm: 52 }} lh={1.1}>
                Borrow what you need. Lend what you don&apos;t.
              </Title>
              <Text size="lg" c="dimmed">
                Skip the hardware store. Borrow a drill, a tent or a stand mixer from someone a few streets away, and give it
                back when you&apos;re done.
              </Text>
              <Group>
                <Button component="a" href={`#${AVAILABLE_ID}`} size="md">
                  See what&apos;s available
                </Button>
                <ButtonLink href={routes.listings} size="md" variant="default">
                  Lend a tool
                </ButtonLink>
              </Group>
            </Stack>
            <HowItWorks />
          </SimpleGrid>
        </Container>
      </Box>

      <Container size="lg" py={48} id={AVAILABLE_ID}>
        <Stack gap={48}>
          {/* The page shell is static; only the tool list waits on Convex. */}
          <Suspense fallback={<Loader size="sm" />}>
            <AvailableTools />
          </Suspense>
          <LendCallout />
        </Stack>
      </Container>
    </Box>
  );
}
