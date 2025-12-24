import React from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';

function ResultsTable({ points, loading, onClear }) {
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
        return new Date(rowData.timestamp).toLocaleDateString();
    };

    return (
        <Card
            title="История проверок"
            className="h-full"
            header={
                <div className="flex justify-content-between align-items-center">
                    <span>Всего точек: {points.length}</span>
                    {points.length > 0 && (
                        <Button
                            label="Очистить"
                            icon="pi pi-trash"
                            severity="danger"
                            onClick={onClear}
                            size="small"
                            outlined
                        />
                    )}
                </div>
            }
        >
            <DataTable
                value={points}
                paginator
                rows={5}
                rowsPerPageOptions={[5, 10, 20]}
                emptyMessage="Нет данных о проверках"
                className="p-datatable-sm"
            >
                <Column field="x" header="X" sortable style={{ width: '15%' }} />
                <Column field="y" header="Y" sortable style={{ width: '15%' }} />
                <Column field="r" header="R" sortable style={{ width: '15%' }} />
                <Column field="hit" header="Результат" body={hitBodyTemplate} sortable style={{ width: '25%' }} />
                <Column field="timestamp" header="Дата" body={dateBodyTemplate} sortable style={{ width: '15%' }} />
                <Column field="timestamp" header="Время" body={timeBodyTemplate} sortable style={{ width: '15%' }} />
            </DataTable>
        </Card>
    );
}

export default ResultsTable;