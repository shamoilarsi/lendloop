import { Group, Paper, Text } from "@mantine/core";
import { routes } from "@/lib/routes";
import { ButtonLink } from "@/components/ui/ButtonLink";

// Signed-out visitors are sent to sign in first by src/proxy.ts, then land on My listings.
export function LendCallout() {
  return (
    <Paper bg="blue.7" c="white" p="xl" radius="lg">
      <Group justify="space-between" gap="lg">
        <div>
          <Text size="xl" fw={700}>
            Got something gathering dust?
          </Text>
          <Text>List it in a minute. You approve every request.</Text>
        </div>
        <ButtonLink href={routes.listings} variant="white" size="md">
          Lend a tool
        </ButtonLink>
      </Group>
    </Paper>
  );
}
