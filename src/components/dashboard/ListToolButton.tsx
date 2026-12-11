"use client";

import { Button } from "@mantine/core";
import { useState } from "react";
import { ToolFormModal } from "./ToolFormModal";

// The "List a tool" button and its form, usable anywhere in the dashboard.
export function ListToolButton() {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <Button onClick={() => setOpened(true)}>List a tool</Button>
      {opened && <ToolFormModal onClose={() => setOpened(false)} />}
    </>
  );
}
