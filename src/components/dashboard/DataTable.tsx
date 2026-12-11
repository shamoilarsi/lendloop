import { Table } from "@mantine/core";
import type { ReactNode } from "react";
import { QueryList } from "@/components/ui/QueryList";

const MIN_TABLE_WIDTH = 700;

type Props<Row> = {
  rows: Row[] | undefined; // undefined while the Convex query loads
  empty: string;
  headers: (string | false)[]; // `false` hides a column, "" leaves the header blank
  children: (row: Row) => ReactNode; // returns one <Table.Tr key=…>
};

export function DataTable<Row>({ rows, empty, headers, children }: Props<Row>) {
  return (
    <QueryList rows={rows} empty={empty}>
      {(loaded) => (
        <Table.ScrollContainer minWidth={MIN_TABLE_WIDTH}>
          <Table verticalSpacing="sm" bg="white" withTableBorder>
            <Table.Thead>
              <Table.Tr>
                {headers.map((header, i) => header !== false && <Table.Th key={i}>{header}</Table.Th>)}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>{loaded.map((row) => children(row))}</Table.Tbody>
          </Table>
        </Table.ScrollContainer>
      )}
    </QueryList>
  );
}
