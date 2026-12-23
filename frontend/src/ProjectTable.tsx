import { useMemo } from "react";
import { AgGridReact } from "ag-grid-react";
import {
  ClientSideRowModelModule,
  ModuleRegistry,
  RowAutoHeightModule,
  TextFilterModule,
  themeQuartz,
  type ColDef,
} from "ag-grid-community";
import type { Project } from "./types";

ModuleRegistry.registerModules([
  ClientSideRowModelModule,
  RowAutoHeightModule,
  TextFilterModule,
]);

const defaultColumn: ColDef<Project> = {
  sortable: true,
  filter: true,
  resizable: true,
};

function ProjectTable({
  projects,
  onSelect,
}: {
  projects: Project[];
  onSelect: (project: Project) => void;
}) {
  const columns = useMemo<ColDef<Project>[]>(() => [
    { headerName: "Project", field: "title", minWidth: 180, flex: 1 },
    { headerName: "Description", field: "description", minWidth: 240, flex: 2, wrapText: true, autoHeight: true },
    {
      headerName: "Category",
      field: "visual",
      minWidth: 125,
      maxWidth: 150,
      valueFormatter: ({ value }) => value === "pwa" ? "Progressive web app" : value === "table" ? "Data table" : "Angular",
    },
    {
      headerName: "",
      colId: "details",
      width: 110,
      sortable: false,
      filter: false,
      resizable: false,
      cellRenderer: ({ data }: { data?: Project }) => data && (
        <button className="grid-details-button" type="button" onClick={() => onSelect(data)}>
          Details
        </button>
      ),
    },
  ], [onSelect]);

  return (
    <div className="project-table">
      <AgGridReact<Project>
        theme={themeQuartz}
        rowData={projects}
        columnDefs={columns}
        defaultColDef={defaultColumn}
        getRowId={({ data }) => data.id}
        domLayout="autoHeight"
        rowHeight={72}
      />
    </div>
  );
}

export default ProjectTable;
