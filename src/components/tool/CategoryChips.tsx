import { Chip, Group } from "@mantine/core";
import { CATEGORIES, type Category } from "@convex/shared";

const ALL = "All";

// Single-select category filter; `null` means every category.
export function CategoryChips({ value, onChange }: { value: Category | null; onChange: (value: Category | null) => void }) {
  return (
    <Chip.Group value={value ?? ALL} onChange={(next) => onChange(next === ALL ? null : (next as Category))}>
      <Group gap="xs">
        {[ALL, ...CATEGORIES].map((label) => (
          <Chip key={label} value={label} size="sm">
            {label}
          </Chip>
        ))}
      </Group>
    </Chip.Group>
  );
}
