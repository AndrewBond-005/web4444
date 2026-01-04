import React from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';

function ResultsTable({ points, onClearHistory }) {
    const hitBodyTemplate = (rowData) => {
        return (
            <Tag
                value={rowData.hit ? 'попал' : 'не попал'}
                severity={rowData.hit ? 'success' : 'danger'}
            />
        );
    };

    const timeBodyTemplate = (rowData) => {
        return new Date(rowData.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
    };

    const dateBodyTemplate = (rowData) => {
        return rowData
    };

    return (
        <Card
            className=""
            header={
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '15px'
                }}>
                    {points.length > 0 && (
                        <Button
                            label="Очистить историю"
                            onClick={onClearHistory}
                            style={{
                                background: '#ff6666',
                                color: 'white',
                                border: 'none',
                                padding: '8px 16px',
                                borderRadius: '4px',
                                cursor: 'pointer'
                            }}
                        />
                    )}
                </div>
            }
        >
            <DataTable
                value={points}
                className="table"
            >
                <Column field="x" header="X"   className="table-cell" />
                <Column field="y" header="Y"   className="table-cell" />
                <Column field="r" header="R"  s className="table-cell" />
                <Column field="hit" header="Результат" body={hitBodyTemplate}   className="table-cell" />
                <Column field="time" header="Дата" body={(rowData) =>
                    `${rowData.time}`}   className="table-cell" />
                <Column field="checkTime" header="Время выполнения (мкс)" body={(rowData) =>
                    `${rowData.checkTime}`}   className="table-cell" />
            </DataTable>
        </Card>
    );
}
export default ResultsTable;