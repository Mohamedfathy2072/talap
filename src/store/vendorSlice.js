import { createSlice } from "@reduxjs/toolkit";

/**
 * Vendor management state.
 *
 * Pagination and filtering are now server-side — the API receives page/size/name/cityId
 * as query params and returns only the current page's data.  The slice stores the
 * current filter/page values; useGetVendors reads them and includes them in the
 * TanStack Query key so a param change automatically triggers a refetch.
 */
const vendorSlice = createSlice({
    name: "vendor",
    initialState: {
        vendors: [], // current page's results from the API
        count: 0, // total matching vendors (from API)
        pages: 1, // total pages (from API)
        currentPage: 1,
        size: 10,
        nameFilter: "",
        cityFilter: "",
    },
    reducers: {
        /**
         * Called by useGetVendors after a successful fetch.
         * @param {{ results: object[], count: number, pages: number }} payload
         */
        setVendors(state, action) {
            const { results, count, pages } = action.payload;
            state.vendors = results;
            state.count = count;
            state.pages = pages;
            // Clamp current page in case filters reduced the total
            if (state.currentPage > pages) {
                state.currentPage = pages || 1;
            }
        },

        setPage(state, action) {
            state.currentPage = action.payload;
        },

        filterDateByName(state, action) {
            state.nameFilter = action.payload;
            state.currentPage = 1; // reset to first page on new search
        },

        filterDateByCity(state, action) {
            state.cityFilter = action.payload;
            state.currentPage = 1;
        },
    },
});

export const { setPage, setVendors, filterDateByName, filterDateByCity } = vendorSlice.actions;

export default vendorSlice;
