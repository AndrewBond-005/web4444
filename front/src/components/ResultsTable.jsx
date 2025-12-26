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
                value={rowData.hit ? 'Попадает' : 'Не попадает'}
                severity={rowData.hit ? 'success' : 'danger'}
                icon={rowData.hit ? 'pi pi-check' : 'pi pi-times'}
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
            title="Результаты"
            className="h-full"
            header={
                <div className="flex justify-content-between align-items-center">
                    {points.length > 0 && (
                        <Button
                            label="Очистить историю"
                            icon="pi pi-trash"
                            severity="danger"
                            size="small"
                            outlined
                            onClick={onClearHistory}
                        />
                    )}
                </div>
            }
        >
            <DataTable
                value={points}
                className="p-datatable-sm"
            >
                <Column field="x" header="X"  style={{ width: '15%' }} />
                <Column field="y" header="Y"  style={{ width: '15%' }} />
                <Column field="r" header="R"  style={{ width: '15%' }} />
                <Column field="hit" header="Результат" body={hitBodyTemplate}  style={{ width: '25%' }} />
                <Column field="time" header="Дата" body={(rowData) =>
                    `${rowData.time}`}  style={{ width: '15%' }} />
                <Column field="checkTime" header="Время выполнения (мкс)" body={(rowData) =>
                    `${rowData.checkTime}`}  style={{ width: '15%' }} />
            </DataTable>
        </Card>
    );
}
export default ResultsTable;