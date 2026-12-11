import { TextInput } from "@mantine/core";

export function ToolSearch({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <TextInput
      type="search"
      aria-label="Search tools"
      placeholder="Search tools"
      value={value}
      onChange={(e) => onChange(e.currentTarget.value)}
      w={{ base: "100%", xs: 240 }}
    />
  );
}
