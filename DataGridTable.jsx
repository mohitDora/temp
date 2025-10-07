import React, { useState, useCallback, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { Download, Eye, EyeOff, Menu } from 'lucide-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-quartz.css';

// Reusable DataGrid Component
const DataGrid = ({
  columnDefs,
  rowData = [],
  pagination = true,
  paginationPageSize = 10,
  paginationPageSizeSelector = [10, 20, 50, 100],
  onFilterChanged,
  onSortChanged,
  onPaginationChanged,
  loading = false,
  rowSelection = 'multiple',
  onSelectionChanged,
  defaultColDef,
  theme = 'ag-theme-quartz',
  height = '600px',
  serverSide = false,
  totalRows,
  showToolbar = true,
  exportFileName = 'export',
  ...gridOptions
}) => {
  const gridRef = useRef();
  const [columnVisibility, setColumnVisibility] = useState({});
  const [showColumnMenu, setShowColumnMenu] = useState(false);

  const onGridReady = useCallback((params) => {
    gridRef.current = params.api;
    
    // Initialize column visibility state
    const visibilityMap = {};
    params.api.getAllDisplayedColumns().forEach(col => {
      visibilityMap[col.getColId()] = true;
    });
    setColumnVisibility(visibilityMap);
  }, []);

  const defaultColDefMemo = useMemo(() => ({
    sortable: true,
    filter: true,
    resizable: true,
    flex: 1,
    minWidth: 100,
    ...defaultColDef
  }), [defaultColDef]);

  const handleFilterChanged = useCallback(() => {
    if (onFilterChanged && gridRef.current) {
      const filterModel = gridRef.current.getFilterModel();
      onFilterChanged(filterModel);
    }
  }, [onFilterChanged]);

  const handleSortChanged = useCallback(() => {
    if (onSortChanged && gridRef.current) {
      const sortModel = gridRef.current.getColumnState()
        .filter(col => col.sort != null)
        .map(col => ({ colId: col.colId, sort: col.sort }));
      onSortChanged(sortModel);
    }
  }, [onSortChanged]);

  const handlePaginationChanged = useCallback(() => {
    if (onPaginationChanged && gridRef.current) {
      const currentPage = gridRef.current.paginationGetCurrentPage();
      const pageSize = gridRef.current.paginationGetPageSize();
      onPaginationChanged({ page: currentPage, pageSize });
    }
  }, [onPaginationChanged]);

  const handleSelectionChanged = useCallback(() => {
    if (onSelectionChanged && gridRef.current) {
      const selectedRows = gridRef.current.getSelectedRows();
      onSelectionChanged(selectedRows);
    }
  }, [onSelectionChanged]);

  const toggleColumnVisibility = useCallback((colId) => {
    if (!gridRef.current) return;
    
    const newVisibility = !columnVisibility[colId];
    gridRef.current.setColumnsVisible([colId], newVisibility);
    setColumnVisibility(prev => ({
      ...prev,
      [colId]: newVisibility
    }));
  }, [columnVisibility]);

  const exportToCSV = useCallback((selectedOnly = false) => {
    if (!gridRef.current) return;
    
    const params = {
      fileName: `${exportFileName}.csv`,
      onlySelected: selectedOnly,
    };
    
    gridRef.current.exportDataAsCsv(params);
  }, [exportFileName]);

  const exportToExcel = useCallback((selectedOnly = false) => {
    if (!gridRef.current) return;
    
    // For Excel export, we'll use CSV format as AG Grid Community doesn't include Excel export
    // In production, you can use AG Grid Enterprise for true Excel export
    const params = {
      fileName: `${exportFileName}.csv`,
      onlySelected: selectedOnly,
    };
    
    gridRef.current.exportDataAsCsv(params);
  }, [exportFileName]);

  const allColumns = useMemo(() => {
    return columnDefs.map(col => ({
      id: col.field || col.colId,
      name: col.headerName || col.field
    }));
  }, [columnDefs]);

  return (
    <div className="w-full">
      {showToolbar && (
        <div className="bg-white border border-gray-200 rounded-t-lg p-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <button
                onClick={() => setShowColumnMenu(!showColumnMenu)}
                className="flex items-center gap-2 px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded text-sm font-medium text-gray-700 transition-colors"
              >
                <Eye size={16} />
                Column Visibility
              </button>
              
              {showColumnMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setShowColumnMenu(false)}
                  />
                  <div className="absolute top-full left-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-20 min-w-[200px] max-h-[300px] overflow-y-auto">
                    {allColumns.map(col => (
                      <label
                        key={col.id}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-gray-50 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={columnVisibility[col.id] !== false}
                          onChange={() => toggleColumnVisibility(col.id)}
                          className="rounded"
                        />
                        <span className="text-sm text-gray-700">{col.name}</span>
                      </label>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => exportToCSV(false)}
              className="flex items-center gap-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm font-medium transition-colors"
            >
              <Download size={16} />
              Export All
            </button>
            <button
              onClick={() => exportToCSV(true)}
              className="flex items-center gap-2 px-3 py-2 bg-green-500 hover:bg-green-600 text-white rounded text-sm font-medium transition-colors"
            >
              <Download size={16} />
              Export Selected
            </button>
          </div>
        </div>
      )}
      
      <div className={theme} style={{ height, width: '100%' }}>
        <AgGridReact
          ref={gridRef}
          columnDefs={columnDefs}
          rowData={rowData}
          defaultColDef={defaultColDefMemo}
          pagination={pagination}
          paginationPageSize={paginationPageSize}
          paginationPageSizeSelector={paginationPageSizeSelector}
          rowSelection={rowSelection}
          onGridReady={onGridReady}
          onFilterChanged={handleFilterChanged}
          onSortChanged={handleSortChanged}
          onPaginationChanged={handlePaginationChanged}
          onSelectionChanged={handleSelectionChanged}
          loading={loading}
          suppressPaginationPanel={serverSide}
          {...gridOptions}
        />
      </div>
    </div>
  );
};

// Mock data generator
const generateMockData = (count = 100) => {
  const names = ['John Doe', 'Jane Smith', 'Bob Johnson', 'Alice Williams', 'Charlie Brown', 'David Lee', 'Emma Wilson', 'Frank Miller'];
  const departments = ['Engineering', 'Sales', 'Marketing', 'HR', 'Finance'];
  const statuses = ['Active', 'Inactive', 'Pending'];
  
  return Array.from({ length: count }, (_, i) => ({
    id: i + 1,
    name: names[Math.floor(Math.random() * names.length)],
    email: `user${i + 1}@example.com`,
    department: departments[Math.floor(Math.random() * departments.length)],
    salary: Math.floor(Math.random() * 100000) + 40000,
    hireDate: new Date(2020 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), Math.floor(Math.random() * 28)).toISOString().split('T')[0],
    status: statuses[Math.floor(Math.random() * statuses.length)],
    age: Math.floor(Math.random() * 40) + 22,
    performance: Math.floor(Math.random() * 5) + 1
  }));
};

/* BACKEND INTEGRATION - Complete Example
// Replace the Demo App with this pattern when backend is ready

export default function App() {
  const [rowData, setRowData] = useState([]);
  const [totalRows, setTotalRows] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  
  // Store current state for API calls
  const [currentFilters, setCurrentFilters] = useState({});
  const [currentSort, setCurrentSort] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const [currentPageSize, setCurrentPageSize] = useState(20);

  // Centralized data fetching function
  const fetchData = useCallback(async (filters, sort, page, pageSize) => {
    setLoading(true);
    try {
      const response = await fetch('/api/data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filters,
          sort,
          page,
          pageSize
        })
      });
      
      if (!response.ok) throw new Error('Failed to fetch data');
      
      const data = await response.json();
      setRowData(data.rows); // Array of row objects
      setTotalRows(data.totalCount); // Total number of records
      
    } catch (error) {
      console.error('Error fetching data:', error);
      // Handle error (show toast notification, etc.)
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial data load
  useEffect(() => {
    fetchData(currentFilters, currentSort, currentPage, currentPageSize);
  }, []);

  const handleFilterChanged = useCallback((filterModel) => {
    setCurrentFilters(filterModel);
    setCurrentPage(0); // Reset to first page
    fetchData(filterModel, currentSort, 0, currentPageSize);
  }, [currentSort, currentPageSize, fetchData]);

  const handleSortChanged = useCallback((sortModel) => {
    setCurrentSort(sortModel);
    setCurrentPage(0); // Reset to first page
    fetchData(currentFilters, sortModel, 0, currentPageSize);
  }, [currentFilters, currentPageSize, fetchData]);

  const handlePaginationChanged = useCallback((paginationState) => {
    setCurrentPage(paginationState.page);
    setCurrentPageSize(paginationState.pageSize);
    fetchData(currentFilters, currentSort, paginationState.page, paginationState.pageSize);
  }, [currentFilters, currentSort, fetchData]);

  // ... rest of the component
}

// Expected Backend API Response Format:
// {
//   "rows": [...],           // Array of data objects
//   "totalCount": 1000,      // Total number of records (for pagination)
//   "page": 0,               // Current page number
//   "pageSize": 20           // Records per page
// }

// Expected Backend API Request Format:
// {
//   "filters": {
//     "name": { "filterType": "text", "type": "contains", "filter": "john" },
//     "age": { "filterType": "number", "type": "greaterThan", "filter": 25 }
//   },
//   "sort": [
//     { "colId": "name", "sort": "asc" },
//     { "colId": "salary", "sort": "desc" }
//   ],
//   "page": 0,
//   "pageSize": 20
// }
*/

// Demo App (using mock data)
export default function App() {
  const [mockData] = useState(() => generateMockData(100));
  const [selectedRows, setSelectedRows] = useState([]);

  const columnDefs = useMemo(() => [
    { 
      field: 'id', 
      headerName: 'ID', 
      width: 80,
      filter: 'agNumberColumnFilter',
      checkboxSelection: true,
      headerCheckboxSelection: true
    },
    { field: 'name', headerName: 'Name', filter: 'agTextColumnFilter' },
    { field: 'email', headerName: 'Email', filter: 'agTextColumnFilter' },
    { field: 'department', headerName: 'Department', filter: 'agSetColumnFilter' },
    { 
      field: 'salary', 
      headerName: 'Salary', 
      filter: 'agNumberColumnFilter',
      valueFormatter: params => `$${params.value.toLocaleString()}`
    },
    { field: 'hireDate', headerName: 'Hire Date', filter: 'agDateColumnFilter' },
    { field: 'status', headerName: 'Status', filter: 'agSetColumnFilter' },
    { field: 'age', headerName: 'Age', filter: 'agNumberColumnFilter', width: 90 },
    { 
      field: 'performance', 
      headerName: 'Performance', 
      filter: 'agNumberColumnFilter',
      width: 120,
      cellRenderer: params => '⭐'.repeat(params.value)
    }
  ], []);

  const handleFilterChanged = useCallback((filterModel) => {
    console.log('Filter changed:', filterModel);
    
    /* BACKEND INTEGRATION - Filter Changed
    // When backend is ready, send filterModel to API
    const fetchFilteredData = async () => {
      try {
        const response = await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filters: filterModel,
            page: 0, // Reset to first page on filter change
            pageSize: 20,
            sort: [] // Include current sort state
          })
        });
        const data = await response.json();
        // Update rowData state with data.rows
        // Update totalRows if using server-side pagination
      } catch (error) {
        console.error('Error fetching filtered data:', error);
      }
    };
    fetchFilteredData();
    */
  }, []);

  const handleSortChanged = useCallback((sortModel) => {
    console.log('Sort changed:', sortModel);
    
    /* BACKEND INTEGRATION - Sort Changed
    // When backend is ready, send sortModel to API
    const fetchSortedData = async () => {
      try {
        const response = await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filters: {}, // Include current filter state
            page: 0, // Reset to first page on sort change
            pageSize: 20,
            sort: sortModel // Example: [{ colId: 'name', sort: 'asc' }]
          })
        });
        const data = await response.json();
        // Update rowData state with data.rows
        // Update totalRows if needed
      } catch (error) {
        console.error('Error fetching sorted data:', error);
      }
    };
    fetchSortedData();
    */
  }, []);

  const handlePaginationChanged = useCallback((paginationState) => {
    console.log('Pagination changed:', paginationState);
    
    /* BACKEND INTEGRATION - Pagination Changed
    // When backend is ready, fetch new page from API
    const fetchPageData = async () => {
      try {
        const response = await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            filters: {}, // Include current filter state
            page: paginationState.page, // Current page number
            pageSize: paginationState.pageSize, // Rows per page
            sort: [] // Include current sort state
          })
        });
        const data = await response.json();
        // Update rowData state with data.rows
        // Update totalRows: data.totalCount
      } catch (error) {
        console.error('Error fetching page data:', error);
      }
    };
    fetchPageData();
    */
  }, []);

  const handleSelectionChanged = useCallback((rows) => {
    setSelectedRows(rows);
    console.log('Selected rows:', rows);
  }, []);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            Reusable AG Grid Data Table
          </h1>
          <p className="text-gray-600 mb-6">
            Server-side ready with column visibility, export, filtering, sorting, and pagination
          </p>

          <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded">
            <p className="text-sm text-blue-800">
              <strong>Selected Rows:</strong> {selectedRows.length} row(s) selected
            </p>
            {selectedRows.length > 0 && (
              <p className="text-xs text-blue-600 mt-1">
                IDs: {selectedRows.map(r => r.id).join(', ')}
              </p>
            )}
          </div>

          <DataGrid
            columnDefs={columnDefs}
            rowData={mockData}
            pagination={true}
            paginationPageSize={20}
            paginationPageSizeSelector={[10, 20, 50, 100]}
            onFilterChanged={handleFilterChanged}
            onSortChanged={handleSortChanged}
            onPaginationChanged={handlePaginationChanged}
            onSelectionChanged={handleSelectionChanged}
            rowSelection="multiple"
            height="600px"
            theme="ag-theme-quartz"
            showToolbar={true}
            exportFileName="employee-data"
          />

          <div className="mt-6 p-4 bg-gray-50 rounded border border-gray-200">
            <h3 className="font-semibold text-gray-800 mb-2">Features:</h3>
            <ul className="text-sm text-gray-600 space-y-1">
              <li>✓ Column sorting (click headers)</li>
              <li>✓ Column filtering (click filter icon in headers)</li>
              <li>✓ Pagination with customizable page sizes</li>
              <li>✓ Multi-row selection with checkboxes</li>
              <li>✓ Column resizing (drag column edges)</li>
              <li>✓ Column visibility toggle</li>
              <li>✓ Export all data to CSV</li>
              <li>✓ Export selected rows to CSV</li>
              <li>✓ Ready for server-side implementation</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
