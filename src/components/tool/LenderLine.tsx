import { Avatar, Badge, Group, Text } from "@mantine/core";

// Who lends the tool, with the badge admins grant to reliable lenders.
export function LenderLine({ name, isTrusted }: { name: string; isTrusted: boolean }) {
  return (
    <Group gap={8} wrap="nowrap">
      <Avatar name={name} color="initials" size="sm" />
      <Text size="sm" truncate>
        {name}
      </Text>
      {isTrusted && (
        <Badge size="sm" variant="light" color="teal">
          Trusted
        </Badge>
      )}
    </Group>
  );
}
