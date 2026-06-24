import { Fragment } from "react";

/**
 * Renders one `<td>` per visible column by looking up `renderers[col.id]`.
 * Use inside a `<tr>` after defining a renderers map keyed by column id.
 */
const TableBodyCells = ({ visibleColumns, renderers }) =>
    visibleColumns.map((col) => {
        const render = renderers[col.id];
        return render ? <Fragment key={col.id}>{render()}</Fragment> : null;
    });

export default TableBodyCells;
