import { Loader, Text } from "@mantine/core";
import type { ReactNode } from "react";

type Props<Row> = {
  rows: Row[] | undefined; // undefined while the Convex query loads
  empty: string;
  children: (rows: Row[]) => ReactNode;
};

// Every list has the same three states: loading, empty, and the rows themselves.
export function QueryList<Row>({ rows, empty, children }: Props<Row>) {
  if (rows === undefined) return <Loader size="sm" />;
  if (rows.length === 0) return <Text c="dimmed">{empty}</Text>;
  return children(rows);
}
