"use client";

import { Button, Modal, Select, Stack, TextInput, Textarea } from "@mantine/core";
import { useMutation } from "convex/react";
import { useState } from "react";
import { api } from "@convex/_generated/api";
import type { Doc } from "@convex/_generated/dataModel";
import { CATEGORIES, CONDITIONS, MAX_LENGTH, type Category, type Condition } from "@convex/shared";
import { withToast } from "@/lib/toast";

// Creates a tool, or edits `tool` when given. Remount with a new `key` to reset the form.
export function ToolFormModal({ onClose, tool }: { onClose: () => void; tool?: Doc<"tools"> }) {
  const createTool = useMutation(api.tools.create);
  const updateTool = useMutation(api.tools.update);
  const [name, setName] = useState(tool?.name ?? "");
  const [category, setCategory] = useState<Category>(tool?.category ?? CATEGORIES[0]);
  const [condition, setCondition] = useState<Condition>(tool?.condition ?? CONDITIONS[1]);
  const [description, setDescription] = useState(tool?.description ?? "");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const fields = { name, category, condition, description };
    const ok = await withToast(
      () => (tool ? updateTool({ toolId: tool._id, fields }) : createTool(fields)),
      tool ? "Listing updated" : "Tool listed",
    );
    if (ok) onClose();
  }

  return (
    <Modal opened onClose={onClose} title={tool ? "Edit listing" : "List a tool"}>
      <form onSubmit={submit}>
        <Stack>
          <TextInput label="Name" required maxLength={MAX_LENGTH.name} value={name} onChange={(e) => setName(e.currentTarget.value)} />
          <Select label="Category" data={CATEGORIES} allowDeselect={false} value={category} onChange={(v) => v && setCategory(v as Category)} />
          <Select label="Condition" data={CONDITIONS} allowDeselect={false} value={condition} onChange={(v) => v && setCondition(v as Condition)} />
          <Textarea
            label="Short description"
            autosize
            minRows={2}
            maxLength={MAX_LENGTH.description}
            value={description}
            onChange={(e) => setDescription(e.currentTarget.value)}
          />
          <Button type="submit">{tool ? "Save" : "List tool"}</Button>
        </Stack>
      </form>
    </Modal>
  );
}
