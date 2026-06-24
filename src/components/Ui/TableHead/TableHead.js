/**
 * Default `<thead>` for a configurable table.
 * For columns whose header needs custom content (e.g. a select-all checkbox),
 * pass `headerRenderers` keyed by column id.
 */
const TableHead = ({ visibleColumns, headerRenderers }) => (
    <thead>
        <tr>
            {visibleColumns.map((col) => {
                const render = headerRenderers?.[col.id];
                return (
                    <th key={col.id} style={{ width: col.width }}>
                        {render ? render() : col.label}
                    </th>
                );
            })}
        </tr>
    </thead>
);

export default TableHead;
