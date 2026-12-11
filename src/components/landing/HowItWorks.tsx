import { Group, Paper, Stack, Text, ThemeIcon } from "@mantine/core";

const STEPS = [
  { title: "Find a tool", body: "See what's free on the dates you need." },
  { title: "Send a request", body: "The lender approves it and you agree a pickup." },
  // Reminders go out once a loan is past its end date (convex/automation.ts), not before.
  { title: "Bring it back", body: "We'll email you a reminder if it runs late." },
];

export function HowItWorks() {
  return (
    <Stack gap="sm">
      <Text size="sm" fw={600} c="dimmed" tt="uppercase">
        How it works
      </Text>
      {STEPS.map((step, i) => (
        <Paper key={step.title} bg="gray.0" p="md">
          <Group gap="md" wrap="nowrap" align="flex-start">
            <ThemeIcon radius="xl" size="lg" fw={700}>
              {i + 1}
            </ThemeIcon>
            <div>
              <Text fw={600}>{step.title}</Text>
              <Text size="sm" c="dimmed">
                {step.body}
              </Text>
            </div>
          </Group>
        </Paper>
      ))}
    </Stack>
  );
}
